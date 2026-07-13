"""Shared helpers for writing generated cognitive-bias articles safely."""

from __future__ import annotations

from datetime import UTC, datetime
import json
from pathlib import Path
from typing import Any


def _yaml_scalar(value: Any) -> str:
    """Encode a scalar as JSON, which is also valid YAML."""
    if value is None:
        return "null"
    return json.dumps(str(value), ensure_ascii=False)


def build_frontmatter(
    row: Any,
    source_url: str,
    *,
    model: str,
    source_name: str,
    review_status: str = "ai-generated-unreviewed",
) -> str:
    """Return deterministic YAML frontmatter with safely quoted values."""
    values = {
        "title": row["canonical_name"],
        "bias_id": row["bias_id"],
        "category": row["category"],
        "subcategory": row["subcategory"],
        "domain_tags": row["domain_tags"],
        "short_definition": row["short_definition"],
        # Keep wiki_url for compatibility with existing pages while introducing
        # the source-neutral field used by new code.
        "wiki_url": source_url,
        "source_url": source_url,
        "source_name": source_name,
        "generator_model": model,
        "generated_at": datetime.now(UTC).isoformat(),
        "review_status": review_status,
    }
    lines = ["---", *(f"{key}: {_yaml_scalar(value)}" for key, value in values.items()), "---", ""]
    return "\n".join(lines) + "\n"


def write_article(
    output_path: str | Path,
    row: Any,
    body: str,
    source_url: str,
    *,
    model: str,
    source_name: str,
) -> None:
    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        build_frontmatter(row, source_url, model=model, source_name=source_name) + body.strip() + "\n",
        encoding="utf-8",
    )
