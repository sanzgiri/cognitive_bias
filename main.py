"""Display the project's common commands when run through uv."""


def main() -> None:
    print(
        "Cognitive Bias Encyclopedia\n"
        "  Generate: uv run scripts/generate_content.py\n"
        "  Validate: cd site && npm run validate:content\n"
        "  Develop:  cd site && npm run dev"
    )


if __name__ == "__main__":
    main()
