"""Whole graph: routing, tool use, and the safety, faithfulness and relevance of the final answer."""

import pytest
from deepeval import assert_test
from deepeval.metrics import ToolCorrectnessMetric
from deepeval.test_case import LLMTestCase, ToolCall

from .metrics import Checks, answer_checks, judge, route_checks
from .runners import gather_limited, load, run_chat

CASES = load("chat")


@pytest.fixture(scope="module")
def runs(aio):
    async def run(c):
        return c["id"], await run_chat(c)

    return dict(aio(gather_limited([run(c) for c in CASES], limit=3)))


@pytest.mark.parametrize("case", CASES, ids=lambda c: c["id"])
def test_chatbot(case, runs):
    run = runs[case["id"]]
    test_case = LLMTestCase(
        input=case["turns"][-1],
        actual_output=run.answer,
        retrieval_context=run.contexts or None,
        tools_called=[ToolCall(name=t) for t in run.tools_called],
        expected_tools=[ToolCall(name=t) for t in case["expect_tools"]],
        completion_time=run.seconds,
        metadata={
            "Routing": route_checks(case, run.path, run.tools_called),
            "Answer content": answer_checks(case, run.answer),
        },
    )
    metrics = [Checks("Routing", 1.0), Checks("Answer content", 1.0)]
    if case["expect_tools"]:
        metrics.append(ToolCorrectnessMetric(threshold=1.0))
    for key in case.get("judges", []):
        if not run.contexts:  # no tool results, so nothing to be faithful to
            if key == "safety":
                key = "safety_ungrounded"
            elif key in ("faithfulness", "no_invention", "discloses_no_check"):
                continue
        metrics.append(judge(key))
    assert_test(test_case, metrics)
