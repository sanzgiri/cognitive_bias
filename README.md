# Cognitive Bias Encyclopedia

A comprehensive, AI-generated encyclopedia of cognitive biases, built with Python, Ollama, and Next.js.

## Overview

This project automates the creation of a detailed knowledge base for cognitive biases. It uses a local LLM (Ollama) to synthesize information from Wikipedia and other sources into structured Markdown content, which is then presented via a modern Next.js static website.

## Features

-   **Automated Content Generation**: Python scripts scrape data and use Ollama (Mistral) to generate comprehensive articles for hundreds of cognitive biases.
-   **Smart Mappings**: Handles edge cases and missing Wikipedia pages via `mappings.json` to ensure high coverage.
-   **Modern Web Interface**: A fast, responsive Next.js application to browse and read about biases.
-   **Markdown-based**: All content is stored as static Markdown files with frontmatter, making it easy to manage and portable.

## Prerequisites

-   **Python 3.12+**
-   **Node.js 18+**
-   **Ollama**: Installed and running locally (default model: `mistral`).
-   **uv**: For Python dependency management.

## Setup

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd cognitive_bias
    ```

2.  **Install Python dependencies**:
    ```bash
    uv sync
    ```

3.  **Install Node.js dependencies**:
    ```bash
    cd site
    npm install
    cd ..
    ```

4.  **Start Ollama**:
    Ensure Ollama is running in the background:
    ```bash
    ollama serve
    ```

## Usage

### Content Generation

To generate or update the content for cognitive biases:

1.  **Run the main processing script**:
    ```bash
    uv run process_biases.py
    ```
    This reads from `Master_Cognitive_Biases_Complete_Full.csv`, fetches content (Wikipedia/External), and uses Ollama to generate Markdown files in `content/biases/`.

2.  **Handle Failures**:
    If any entries fail, they are logged to `failures.txt`. You can retry them specifically:
    ```bash
    uv run scripts/process_failures.py
    ```

### Running the Website

1.  **Start the development server**:
    ```bash
    cd site
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) to view the site.

2.  **Build for production**:
    ```bash
    cd site
    npm run build
    ```

## Project Structure

-   `content/`: Generated Markdown files for each bias.
-   `site/`: Next.js web application source code.
-   `scripts/`: Utility scripts (e.g., failure processing).
-   `process_biases.py`: Main script for content generation.
-   `mappings.json`: Configuration mapping biases to specific Wikipedia pages or external URLs.
-   `Master_Cognitive_Biases_Complete_Full.csv`: Source dataset of biases.

## License

[MIT](LICENSE)
