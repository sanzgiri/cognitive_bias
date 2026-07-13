"""Backward-compatible entry point for article generation.

Prefer running ``uv run scripts/generate_content.py`` directly.
"""

from scripts.generate_content import main


if __name__ == "__main__":
    main()
