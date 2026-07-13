import pandas as pd
import requests
import os
import time
import argparse
import wikipediaapi

try:
    from .content_utils import write_article
except ImportError:  # Direct script execution: uv run scripts/generate_content.py
    from content_utils import write_article

# Configuration. Environment variables make local/LAN and hosted Ollama
# endpoints interchangeable without editing source code.
OLLAMA_API_URL = os.environ.get("OLLAMA_API_URL", "http://localhost:11434/api/generate")
DEFAULT_MODEL = os.environ.get("OLLAMA_MODEL", "qwen3.6:35b-a3b")
CONTENT_DIR = "content/biases"
INPUT_FILE = "Master_Cognitive_Biases_Complete_Full.csv"

def get_wikipedia_content(name, aliases):
    """
    Fetches Wikipedia content using the wikipedia-api library.
    Tries the canonical name first, then aliases.
    """
    wiki_wiki = wikipediaapi.Wikipedia('CognitiveBiasProject/1.0 (bot@example.com)', 'en')
    
    # Try canonical name
    page = wiki_wiki.page(name)
    if page.exists():
        return page.title, page.text, page.fullurl

    # Try aliases
    if pd.isna(aliases):
        return None, None, None

    alias_list = [a.strip() for a in aliases.split(';')]
    for alias in alias_list:
        page = wiki_wiki.page(alias)
        if page.exists():
            return page.title, page.text, page.fullurl
            
    return None, None, None

def generate_summary(row, wiki_content, model, wiki_url):
    """
    Generates a summary using Ollama.
    """
    name = row['canonical_name']
    definition = row['short_definition']
    
    prompt = f"""You are an expert behavioral scientist and writer. Your task is to write a comprehensive, engaging, and detailed entry for the cognitive bias "{name}".

    The entry should be approximately 1000-1500 words long.

    Structure the entry as follows:
    1.  **Definition**: A clear, concise definition (you can use this starting point: "{definition}").
    2.  **What it is**: Explain the core concept, mechanism, and psychology behind it in depth.
    3.  **Why it happens**: Discuss the evolutionary, cognitive, or social reasons for this bias.
    4.  **Examples**: Provide at least 3 concrete, real-world examples (business, daily life, history, etc.).
    5.  **How to avoid it**: Practical strategies and mental tools to mitigate this bias.
    6.  **References**: Provide the source link.

    Use the following Wikipedia content as a primary source, but synthesize it with your general knowledge to make it engaging and educational.

    Wikipedia Content:
    {wiki_content[:12000]}

    Output in Markdown format. Do NOT include the title as a header (it will be handled by the site).
    At the very end, add a "References" section with the following link:
    - [Wikipedia Entry]({wiki_url})
    """
    
    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload, timeout=180)
        response.raise_for_status()
        return response.json().get('response', '')
    except Exception as e:
        print(f"Error calling Ollama: {e}")
        return None

def main():
    parser = argparse.ArgumentParser(description='Generate cognitive bias content.')
    parser.add_argument('--model', type=str, default=DEFAULT_MODEL, help='Ollama model to use')
    parser.add_argument('--limit', type=int, default=None, help='Limit number of entries to process')
    parser.add_argument('--overwrite', action='store_true', help='Overwrite existing files')
    args = parser.parse_args()

    if not os.path.exists(CONTENT_DIR):
        os.makedirs(CONTENT_DIR)

    if not os.path.exists(INPUT_FILE):
        print(f"Error: {INPUT_FILE} not found.")
        return

    df = pd.read_csv(INPUT_FILE)
    
    if args.limit:
        df = df.head(args.limit)

    print(f"Processing {len(df)} entries using model '{args.model}'...")

    for index, row in df.iterrows():
        name = row['canonical_name']
        bias_id = row['bias_id']
        
        output_path = os.path.join(CONTENT_DIR, f"{bias_id}.md")
        
        if os.path.exists(output_path) and not args.overwrite:
            print(f"Skipping {name} (already exists)")
            continue
            
        print(f"[{index+1}/{len(df)}] Processing: {name}")
        
        # 1. Get Wiki Content
        wiki_title, wiki_content, wiki_url = get_wikipedia_content(name, row['aliases'])
        
        if not wiki_content:
            print(f"  - Failed to fetch Wikipedia content for {name}")
            with open('failures.txt', 'a') as f:
                f.write(f"{name},Fetch Error\n")
            continue
            
        # 2. Generate Summary
        summary = generate_summary(row, wiki_content, args.model, wiki_url)
        if not summary:
            print(f"  - Failed to generate summary for {name}")
            with open('failures.txt', 'a') as f:
                f.write(f"{name},Generation Error\n")
            continue
            
        # 3. Write safely encoded frontmatter and content.
        write_article(
            output_path,
            row,
            summary,
            wiki_url,
            model=args.model,
            source_name="Wikipedia",
        )

        print(f"  - Saved to {output_path}")
        
        # Sleep briefly
        time.sleep(0.5)

if __name__ == "__main__":
    main()
