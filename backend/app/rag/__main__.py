"""Print the chunks produced for a recipe PDF.

Usage (from backend/):  python -m app.rag path/to/recipes.pdf [--recipe-name NAME]
"""

import argparse
import json
import sys

from .chunker import chunk_recipe_pdf

sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
ap.add_argument("pdf")
ap.add_argument("--recipe-name")
ap.add_argument("--chunk-size", type=int, default=1000)
ap.add_argument("--chunk-overlap", type=int, default=150)
args = ap.parse_args()

for d in chunk_recipe_pdf(
    args.pdf, recipe_name=args.recipe_name, chunk_size=args.chunk_size, chunk_overlap=args.chunk_overlap
):
    meta = {k: v for k, v in d.metadata.items() if k != "text"}
    print("=" * 70 + "\n" + json.dumps(meta) + "\n" + "-" * 70 + "\n" + d.page_content)
