"""Regenerate selected articles from explicit, reviewed source mappings."""

from __future__ import annotations

import argparse
import csv
import html
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

from bs4 import BeautifulSoup
import requests
import wikipediaapi

try:
    from .content_utils import write_article
except ImportError:
    from content_utils import write_article

CSV_PATH = Path("Master_Cognitive_Biases_Complete_Full.csv")
MAPPINGS_PATH = Path("mappings.json")
OLLAMA_API_URL = os.environ.get("OLLAMA_API_URL", "http://localhost:11434/api/generate")
DEFAULT_MODEL = os.environ.get("OLLAMA_MODEL", "qwen3.6:27b")
USER_AGENT = "CognitiveBiasProject/1.0 (https://github.com/sanzgiri/cognitive_bias)"


def fetch_source(source_type: str, target: str) -> tuple[str, str]:
    if source_type == "Crossref":
        doi = target.removeprefix("https://doi.org/")
        response = requests.get(
            f"https://api.crossref.org/works/{doi}",
            headers={"User-Agent": USER_AGENT},
            timeout=60,
        )
        response.raise_for_status()
        record = response.json()["message"]
        abstract = html.unescape(re.sub(r"<[^>]+>", " ", record.get("abstract", "")))
        metadata = {
            "title": record.get("title", []),
            "authors": [
                " ".join(filter(None, [author.get("given"), author.get("family")]))
                for author in record.get("author", [])
            ],
            "published": record.get("published"),
            "container": record.get("container-title", []),
            "abstract": re.sub(r"\s+", " ", abstract).strip(),
        }
        return json.dumps(metadata, ensure_ascii=False), f"https://doi.org/{doi}"

    if source_type == "Wikipedia":
        wiki = wikipediaapi.Wikipedia(USER_AGENT, "en")
        page = wiki.page(target)
        if not page.exists():
            raise ValueError(f"Wikipedia page does not exist: {target}")
        return page.text, page.fullurl

    response = requests.get(target, headers={"User-Agent": USER_AGENT}, timeout=60)
    response.raise_for_status()
    if source_type == "PDF":
        with tempfile.TemporaryDirectory() as directory:
            pdf = Path(directory) / "source.pdf"
            text = Path(directory) / "source.txt"
            pdf.write_bytes(response.content)
            subprocess.run(["pdftotext", str(pdf), str(text)], check=True)
            return text.read_text(encoding="utf-8", errors="replace"), target

    soup = BeautifulSoup(response.content, "html.parser")
    for element in soup(["script", "style", "nav", "footer"]):
        element.decompose()
    article = soup.find("article") or soup.find("main") or soup.body
    if not article:
        raise ValueError(f"No readable article found at {target}")
    return article.get_text("\n", strip=True), target


def generate_article(
    row: dict[str, str],
    source_text: str,
    references: list[tuple[str, str]],
    model: str,
) -> str:
    reference_markdown = "\n".join(
        f"- [Source {index}: {source_type}]({url})"
        for index, (source_type, url) in enumerate(references, start=1)
    )
    prompt = f"""You are editing a reference article about the cognitive concept {row['canonical_name']!r}.
Write a careful 700-1,000 word Markdown article grounded only in the supplied research material.
Write directly for encyclopedia readers: never mention a prompt, supplied/provided source text,
starting definition, or source-material limitations as an editing process. Discuss evidence limitations
naturally. Do not invent evolutionary explanations, historical anecdotes, study results, quotations,
or citations. If evidence is limited or the label is informal, say so explicitly. Distinguish documented
findings from practical illustrations. Do not repeat the title as a heading.

Use these sections:
## Definition
## How it works
## Evidence and limitations
## Examples
## How to reduce its influence
## References

Use this definition as a starting point, correcting it when the source contradicts it:
{row['short_definition']}

End References with exactly these source links:
{reference_markdown}

SOURCE TEXT:
{source_text[:30000]}
"""
    response = requests.post(
        OLLAMA_API_URL,
        json={
            "model": model,
            "prompt": prompt,
            "stream": False,
            "think": False,
            "options": {"temperature": 0.1, "num_predict": 1800},
        },
        timeout=900,
    )
    response.raise_for_status()
    payload = response.json()
    body = (payload.get("response") or "").strip()
    if len(body.split()) < 400:
        raise ValueError(f"Generated article is too short ({len(body.split())} words)")
    return body


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--ids", nargs="+", required=True)
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--continue-on-error", action="store_true")
    args = parser.parse_args()

    with CSV_PATH.open(newline="", encoding="utf-8") as handle:
        rows = {row["bias_id"]: row for row in csv.DictReader(handle)}
    mappings = json.loads(MAPPINGS_PATH.read_text(encoding="utf-8"))

    output_dir = Path("tmp/regenerated-biases")
    output_dir.mkdir(parents=True, exist_ok=True)
    failures: list[dict[str, str]] = []
    for position, bias_id in enumerate(args.ids, start=1):
        try:
            row = rows.get(bias_id)
            if not row:
                raise ValueError(f"Unknown bias ID: {bias_id}")
            mapping = mappings.get(row["canonical_name"])
            if not mapping:
                raise ValueError(f"No explicit mapping for {row['canonical_name']}")

            source_specs = mapping.get("sources", [mapping])
            fetched_sources: list[tuple[str, str, str]] = []
            source_errors: list[str] = []
            for source_spec in source_specs:
                source_type = source_spec["source"]
                target = source_spec["target"]
                print(f"[{position}/{len(args.ids)}] Fetching {row['canonical_name']} from {source_type}...", flush=True)
                try:
                    text, url = fetch_source(source_type, target)
                    fetched_sources.append((source_type, text, url))
                except Exception as error:  # Continue when another configured source succeeds.
                    source_errors.append(f"{source_type}: {error}")
            if not fetched_sources:
                raise ValueError("; ".join(source_errors) or "No readable sources")

            source_text = "\n\n".join(
                f"=== SOURCE {index}: {source_type} ===\n{text}"
                for index, (source_type, text, _url) in enumerate(fetched_sources, start=1)
            )
            references = [(source_type, url) for source_type, _text, url in fetched_sources]
            print(f"[{position}/{len(args.ids)}] Generating with {args.model} from {len(source_text)} source characters...", flush=True)
            body = generate_article(row, source_text, references, args.model)
            destination = Path("content/biases") / f"{bias_id}.md" if args.apply else output_dir / f"{bias_id}.md"
            write_article(
                destination,
                row,
                body,
                references[0][1],
                model=args.model,
                source_name=" + ".join(dict.fromkeys(source_type for source_type, _url in references)),
            )
            print(f"Wrote {destination}", flush=True)
        except Exception as error:
            failures.append({"bias_id": bias_id, "error": str(error)})
            print(f"FAILED {bias_id}: {error}", flush=True)
            if not args.continue_on_error:
                raise

    if failures:
        failure_path = Path("reports/regeneration-failures.json")
        failure_path.parent.mkdir(parents=True, exist_ok=True)
        failure_path.write_text(json.dumps(failures, indent=2) + "\n", encoding="utf-8")
        raise SystemExit(f"{len(failures)} article(s) failed; see {failure_path}")


if __name__ == "__main__":
    main()
