"""Recipe RAG: PDF ingestion and recipe-aware chunking."""

from .chunker import chunk_recipe_pdf

__all__ = ["chunk_recipe_pdf"]
