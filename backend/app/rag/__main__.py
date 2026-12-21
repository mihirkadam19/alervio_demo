"""Inspect chunks for a recipe PDF, or sync the recipe index.

Usage (from backend/):
    python -m app.rag path/to/recipes.pdf [--recipe-name NAME]   print the chunks
    python -m app.rag --index [--force]                            sync backend/data/recipes into Postgres
"""

import argparse
import json
import sys

from .chunker import chunk_recipe_pdf

sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(description="Inspect recipe chunks or rebuild the recipe index.")
ap.add_argument("pdf", nargs="?")
ap.add_argument("--index", action="store_true", help="sync the recipe PDFs into the Postgres index")
ap.add_argument("--force", action="store_true", help="with --index: re-embed every PDF")
ap.add_argument("--recipe-name")
ap.add_argument("--chunk-size", type=int, default=1000)
ap.add_argument("--chunk-overlap", type=int, default=150)
args = ap.parse_args()

if args.index:
    from pathlib import Path

    from dotenv import load_dotenv

    load_dotenv(Path(__file__).resolve().parents[3] / ".env")
    from .retriever import RECIPES_DIR, build_index

    print(f"{build_index(force=args.force)} chunks in the index (PDFs from {RECIPES_DIR})")
elif args.pdf:
    for d in chunk_recipe_pdf(
        args.pdf, recipe_name=args.recipe_name, chunk_size=args.chunk_size, chunk_overlap=args.chunk_overlap
    ):
        meta = {k: v for k, v in d.metadata.items() if k != "text"}
        print("=" * 70 + "\n" + json.dumps(meta) + "\n" + "-" * 70 + "\n" + d.page_content)
else:
    ap.print_help()
