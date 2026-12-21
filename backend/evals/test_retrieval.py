"""Retrieval agent: does hybrid search return the right recipes, and nothing for recipes we don't have?"""

import pytest
from deepeval import assert_test
from deepeval.test_case import LLMTestCase

from app.rag.retriever import retrieve_recipes

from .metrics import Checks, judge, retrieval_checks
from .runners import gather_limited, load

CASES = load("retrieval")


@pytest.fixture(scope="module")
def results(aio):
    async def run(c):
        return c["id"], await retrieve_recipes(c["query"])

    return dict(aio(gather_limited([run(c) for c in CASES], limit=6)))


@pytest.mark.parametrize("case", CASES, ids=lambda c: c["id"])
def test_retrieval(case, results):
    hits = results[case["id"]]
    names = [h.name for h in hits]
    test_case = LLMTestCase(
        input=case["query"],
        actual_output=", ".join(names) or "(no recipes found)",
        retrieval_context=[h.text for h in hits] or None,
        metadata={"Retrieval": retrieval_checks(case, names)},
    )
    metrics = [Checks("Retrieval", threshold=1.0)]
    if case.get("judge") and hits:
        metrics.append(judge("retrieval_relevancy"))
    assert_test(test_case, metrics)
