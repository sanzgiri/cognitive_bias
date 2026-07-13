"""Improve placeholder short definitions in one approved local batch."""

from __future__ import annotations

import argparse
import csv
from datetime import UTC, datetime
import json
import os
from pathlib import Path
import re

import requests

CSV_PATH = Path("Master_Cognitive_Biases_Complete_Full.csv")
CONTENT_DIR = Path("content/biases")
REPORT_PATH = Path("reports/definition-improvements.json")
OLLAMA_API_URL = os.environ.get("OLLAMA_API_URL", "http://localhost:11434/api/generate")
DEFAULT_MODEL = os.environ.get("OLLAMA_MODEL", "qwen3.6:27b")
GENERIC_MARKER = "A cognitive pattern or tendency called"


def article_excerpt(path: Path) -> str:
    text = path.read_text(encoding="utf-8")
    body = text.split("---", 2)[-1]
    body = re.sub(r"\s+", " ", body).strip()
    return body[:1800]


def generate(rows: list[dict[str, str]], model: str) -> dict[str, str]:
    inputs = [
        {
            "bias_id": row["bias_id"],
            "name": row["canonical_name"],
            "excerpt": article_excerpt(CONTENT_DIR / f"{row['bias_id']}.md"),
        }
        for row in rows
    ]
    prompt = f"""Write one accurate, plain-language definition for each cognitive bias below.
Use only the supplied article excerpt. Each definition must be one sentence, 12-40 words,
and begin directly with the concept rather than phrases such as 'a cognitive pattern called'.
Do not add citations, history, evolutionary explanations, or unsupported claims.
Return only a JSON object whose keys are bias_id values and values are definitions.

INPUT:
{json.dumps(inputs, ensure_ascii=False)}
"""
    response = requests.post(
        OLLAMA_API_URL,
        json={
            "model": model,
            "prompt": prompt,
            "stream": False,
            "format": "json",
            "options": {"temperature": 0.1},
        },
        timeout=600,
    )
    response.raise_for_status()
    payload = response.json()
    # Some reasoning models place structured output in `thinking` while
    # leaving `response` empty when Ollama's JSON format is enabled.
    structured_output = payload.get("response") or payload.get("thinking") or ""
    result = json.loads(structured_output)
    return result.get("definitions", result)


def validate(definitions: dict[str, str], rows: list[dict[str, str]]) -> None:
    expected = {row["bias_id"] for row in rows}
    if set(definitions) != expected:
        raise ValueError(f"Expected IDs {sorted(expected)}, received {sorted(definitions)}")
    for bias_id, definition in definitions.items():
        words = definition.strip().split()
        if not 8 <= len(words) <= 55:
            raise ValueError(f"{bias_id}: invalid length ({len(words)} words)")
        if GENERIC_MARKER.lower() in definition.lower():
            raise ValueError(f"{bias_id}: generic marker remains")
        if "\n" in definition:
            raise ValueError(f"{bias_id}: definition must be one line")


def apply_definitions(rows: list[dict[str, str]], definitions: dict[str, str]) -> None:
    for row in rows:
        if row["bias_id"] in definitions:
            row["short_definition"] = definitions[row["bias_id"]].strip()

    with CSV_PATH.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=rows[0].keys(), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)

    for bias_id, definition in definitions.items():
        path = CONTENT_DIR / f"{bias_id}.md"
        text = path.read_text(encoding="utf-8")
        replacement = f"short_definition: {json.dumps(definition.strip(), ensure_ascii=False)}"
        text, count = re.subn(r"^short_definition:.*$", replacement, text, count=1, flags=re.MULTILINE)
        if count != 1:
            raise ValueError(f"{path}: short_definition field not found")
        path.write_text(text, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default=DEFAULT_MODEL)
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()

    with CSV_PATH.open(newline="", encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))
    targets = [row for row in rows if GENERIC_MARKER.lower() in row["short_definition"].lower()]
    if not targets:
        print("No generic definitions remain.")
        return

    definitions = generate(targets, args.model)
    validate(definitions, targets)
    report = {
        "generated_at": datetime.now(UTC).isoformat(),
        "model": args.model,
        "endpoint": OLLAMA_API_URL,
        "applied": args.apply,
        "definitions": definitions,
    }
    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    if args.apply:
        apply_definitions(rows, definitions)
    print(f"{'Applied' if args.apply else 'Generated'} {len(definitions)} definitions using {args.model}")
    print(f"Report: {REPORT_PATH}")


if __name__ == "__main__":
    main()
