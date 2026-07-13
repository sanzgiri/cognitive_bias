"""Combine split cognitive-bias CSV files into one deduplicated file."""

from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pattern", default="tmp/cognitive_bias_master_part*.csv")
    parser.add_argument("--output", default="tmp/Master_Cognitive_Biases.csv")
    args = parser.parse_args()

    files = sorted(Path().glob(args.pattern))
    if not files:
        raise SystemExit(f"No files match {args.pattern!r}")

    combined = pd.concat((pd.read_csv(file) for file in files), ignore_index=True)
    key = "bias_id" if "bias_id" in combined.columns else combined.columns[0]
    combined = combined.drop_duplicates(subset=[key], keep="first").sort_values(key)

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    combined.to_csv(output, index=False)
    print(f"Wrote {len(combined)} records from {len(files)} files to {output}")


if __name__ == "__main__":
    main()
