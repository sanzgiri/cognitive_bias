import pandas as pd
import requests
import os
import time
import argparse
import wikipediaapi
from bs4 import BeautifulSoup
import re

try:
    from .content_utils import write_article
except ImportError:  # Direct script execution: uv run scripts/process_failures.py
    from content_utils import write_article

# Configuration
OLLAMA_API_URL = os.environ.get("OLLAMA_API_URL", "http://localhost:11434/api/generate")
DEFAULT_MODEL = os.environ.get("OLLAMA_MODEL", "qwen3.6:35b-a3b")
CONTENT_DIR = "content/biases"
INPUT_FILE = "Master_Cognitive_Biases_Complete_Full.csv"
FAILURES_FILE = "failures.txt"

def get_wikipedia_content(name, aliases):
    """
    Fetches Wikipedia content using the wikipedia-api library.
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

def get_decision_lab_content(name):
    """
    Attempts to fetch content from The Decision Lab.
    Constructs a URL based on the name and scrapes the content.
    """
    # Slugify name: "Action Bias" -> "action-bias"
    slug = re.sub(r'[^a-zA-Z0-9\s]', '', name).lower().replace(' ', '-')
    url = f"https://thedecisionlab.com/biases/{slug}"
    
    try:
        headers = {'User-Agent': 'Mozilla/5.0 (compatible; CognitiveBiasBot/1.0)'}
        response = requests.get(url, headers=headers, timeout=10)
        
        if response.status_code == 200:
            soup = BeautifulSoup(response.content, 'html.parser')
            # Extract main content - this selector might need adjustment based on their site structure
            # Usually it's in an article tag or a specific class
            article = soup.find('article') or soup.find('div', class_='article-content') or soup.find('main')
            
            if article:
                # Get text, remove excessive whitespace
                text = article.get_text(separator='\n\n').strip()
                return "The Decision Lab: " + name, text, url
    except Exception as e:
        print(f"  - Error scraping Decision Lab: {e}")
        
    return None, None, None

def generate_summary(row, content, model, source_url):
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

    Use the following content as a primary source, but synthesize it with your general knowledge to make it engaging and educational.

    Source Content:
    {content[:12000]}

    Output in Markdown format. Do NOT include the title as a header.
    At the very end, add a "References" section with the following link:
    - [Source Entry]({source_url})
    """
    
    payload = {
        "model": model,
        "prompt": prompt,
        "stream": False
    }
    
    try:
        response = requests.post(OLLAMA_API_URL, json=payload, timeout=300)
        response.raise_for_status()
        return response.json().get('response', '')
    except Exception as e:
        print(f"Error calling Ollama: {e}")
        return None

def main():
    parser = argparse.ArgumentParser(description='Process failed cognitive bias entries.')
    parser.add_argument('--model', type=str, default=DEFAULT_MODEL, help='Ollama model to use')
    args = parser.parse_args()

    if not os.path.exists(FAILURES_FILE):
        print(f"No {FAILURES_FILE} found.")
        return

    # Read failures
    with open(FAILURES_FILE, 'r') as f:
        failures = [line.strip().split(',')[0] for line in f if line.strip()]
    
    # Deduplicate
    failures = list(set(failures))
    print(f"Found {len(failures)} failed entries to retry.")

    # Read master CSV to get details
    df = pd.read_csv(INPUT_FILE)
    
    # Filter for failed entries
    # We match on canonical_name (assuming failures.txt stores canonical_name)
    failed_df = df[df['canonical_name'].isin(failures)]
    
    print(f"Matched {len(failed_df)} entries in CSV.")
    
    new_failures = []

    # Load mappings
    mappings = {}
    if os.path.exists("mappings.json"):
        import json
        with open("mappings.json", 'r') as f:
            mappings = json.load(f)
        print(f"Loaded {len(mappings)} mappings.")

    for index, row in failed_df.iterrows():
        name = row['canonical_name']
        bias_id = row['bias_id']
        output_path = os.path.join(CONTENT_DIR, f"{bias_id}.md")
        
        if os.path.exists(output_path):
            print(f"Skipping {name} (already exists)")
            continue
            
        print(f"Processing: {name}")
        
        content = None
        url = None
        source = None
        
        # 0. Check Mappings
        if name in mappings:
            mapping = mappings[name]
            target = mapping['target']
            source_type = mapping['source']
            print(f"  - Using mapping: {source_type} -> {target}")
            
            if source_type == "Wikipedia":
                title, content, url = get_wikipedia_content(target, None)
                source = "Wikipedia (Mapped)"
            elif source_type == "External":
                # Generic scrape for external URL
                try:
                    headers = {'User-Agent': 'Mozilla/5.0 (compatible; CognitiveBiasBot/1.0)'}
                    response = requests.get(target, headers=headers, timeout=15)
                    if response.status_code == 200:
                        soup = BeautifulSoup(response.content, 'html.parser')
                        # Try to find main content
                        article = soup.find('article') or soup.find('main') or soup.find('div', class_='content') or soup.body
                        if article:
                            # Remove scripts and styles
                            for script in article(["script", "style"]):
                                script.decompose()
                            text = article.get_text(separator='\n\n').strip()
                            content = f"Source: {target}\n\n{text}"
                            url = target
                            source = "External URL"
                except Exception as e:
                    print(f"  - Error scraping external URL {target}: {e}")

        # 1. Try Wikipedia Again (if no content yet)
        if not content:
            title, content, url = get_wikipedia_content(name, row['aliases'])
            source = "Wikipedia"
        
        # 2. Fallback to Decision Lab (if no content yet)
        if not content:
            print(f"  - Wikipedia failed. Trying The Decision Lab...")
            title, content, url = get_decision_lab_content(name)
            source = "The Decision Lab"
            
        if not content:
            print(f"  - Failed to fetch content for {name} from all sources.")
            new_failures.append(name)
            continue
            
        print(f"  - Found content from {source}")

        # 3. Generate Summary
        summary = generate_summary(row, content, args.model, url)
        if not summary:
            print(f"  - Failed to generate summary for {name}")
            new_failures.append(name)
            continue
            
        # 4. Save with safely encoded frontmatter and provenance.
        write_article(
            output_path,
            row,
            summary,
            url,
            model=args.model,
            source_name=source or "Unknown",
        )

        print(f"  - Saved to {output_path}")
        time.sleep(0.5)

    # Update failures file
    if new_failures:
        print(f"Writing {len(new_failures)} remaining failures to {FAILURES_FILE}")
        with open(FAILURES_FILE, 'w') as f:
            for name in new_failures:
                f.write(f"{name},Retry Failed\n")
    else:
        print("All failures processed successfully!")
        if os.path.exists(FAILURES_FILE):
            os.remove(FAILURES_FILE)

if __name__ == "__main__":
    main()
