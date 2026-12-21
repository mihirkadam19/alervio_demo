import asyncio
import os
from pathlib import Path

# Before deepeval is imported: no telemetry, and the project .env supplies OPENAI_API_KEY.
os.environ.setdefault("DEEPEVAL_TELEMETRY_OPT_OUT", "YES")

import pytest
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")


@pytest.fixture(scope="session")
def aio():
    """Run coroutines on ONE event loop for the whole session (the agents cache async clients)."""
    loop = asyncio.new_event_loop()
    yield loop.run_until_complete
    loop.close()


@pytest.fixture(scope="session", autouse=True)
def recipe_database():
    """The agents under test read recipes from Postgres; stop early with a clear message if it is down."""
    from app.rag.retriever import build_index

    try:
        n = build_index()
    except Exception as e:
        pytest.exit(f"Recipe database unavailable ({type(e).__name__}). Run: docker compose up -d db", returncode=2)
    if n == 0:
        pytest.exit("The recipe index is empty. Run: python -m app.rag --index", returncode=2)
