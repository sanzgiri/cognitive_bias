# Cognitive Bias Encyclopedia

A searchable, statically generated encyclopedia of cognitive biases. The repository combines a curated CSV taxonomy, Markdown articles, a Python/Ollama content pipeline, and a Next.js website.

- Live site: <https://cognitivebias.netlify.app/>
- Source: <https://github.com/sanzgiri/cognitive_bias>

> Articles may contain AI-generated material. Treat them as educational overviews and verify consequential claims against primary sources.

## Features

- 230+ bias and related-concept articles organized by category and subcategory
- Static Next.js pages with per-article metadata
- Searchable and filterable index
- Sitemap, robots policy, canonical URLs, and structured data
- Repeatable content validation and quality reports
- Optional local batch generation through an Ollama-compatible endpoint

## Requirements

- Python 3.12+
- [`uv`](https://docs.astral.sh/uv/)
- Node.js 20.9+
- An Ollama-compatible server only when generating content

## Setup

```bash
uv sync
cd site
npm install
```

## Run the website

```bash
cd site
npm run dev
```

Open <http://localhost:3000>.

## Quality checks

From `site/`:

```bash
npm run lint
npm run validate:content
npm run build
# Or run all three:
npm run check
```

The content validator writes `reports/content-audit.json`. Schema and coverage problems fail the command; legacy quality concerns are reported as warnings so they can be improved incrementally.

## Generate content

The canonical generator is `scripts/generate_content.py`. By default it targets a local Ollama server and the configured reasoning model; override either with environment variables.

```bash
# Generate only missing articles
uv run scripts/generate_content.py

# Try a small batch
uv run scripts/generate_content.py --limit 3

# Regenerate existing articles explicitly
uv run scripts/generate_content.py --overwrite --limit 3

# Override endpoint/model
OLLAMA_API_URL=http://localhost:11434/api/generate \
OLLAMA_MODEL=qwen3.6:35b-a3b \
uv run scripts/generate_content.py --limit 3
```

`process_biases.py` remains as a backward-compatible wrapper. Failed source lookups can be retried with:

```bash
uv run scripts/process_failures.py
```

To combine split CSV exports:

```bash
uv run scripts/combine_csv_parts.py
```

## Content model

- `Master_Cognitive_Biases_Complete_Full.csv` — canonical taxonomy and source hints
- `content/biases/<bias_id>.md` — published article and frontmatter
- `mappings.json` — explicit source mappings for difficult records
- `reports/content-audit.json` — generated quality inventory

Newly generated articles record their source, model, generation timestamp, and review status. Generation does not imply factual review.

## Deployment

Netlify configuration is in `netlify.toml`. The app base is `site/`, and the Next.js runtime is handled by `@netlify/plugin-nextjs`.

Set `NEXT_PUBLIC_SITE_URL` if deploying under a different canonical origin.

## License

MIT. See [LICENSE](LICENSE).
