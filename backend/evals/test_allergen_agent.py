"""Allergen / health agent: every allergen, diet and health condition checked against the recipes, correctly."""

import pytest
from deepeval import assert_test
from deepeval.test_case import LLMTestCase

from app.chatbot.allergen_agent import analyze, build_report

from .metrics import Checks, allergen_checks, condition_checks, diet_checks, judge
from .runners import get_hit, gather_limited, load, recipe_of

DATA = load("allergen")
PROFILE = DATA["profile"]
RECIPES = list(DATA["recipes"])


@pytest.fixture(scope="module")
def analyses(aio):
    async def run(name):
        hit = await get_hit(name)
        return name, (hit, await analyze([hit], PROFILE))

    return dict(aio(gather_limited([run(n) for n in RECIPES], limit=4)))


def _scored(recipe, analyses):
    hit, analysis = analyses[recipe]
    assert analysis is not None, "the allergen agent returned no analysis"
    r = recipe_of(analysis, recipe)
    assert r is not None, f"the analysis has no entry for {recipe}"
    truth = DATA["recipes"][recipe]
    recall, accuracy = allergen_checks(truth, [a["name"] for a in PROFILE["allergens"]], {c.allergen: c.status for c in r.allergens})
    diets = diet_checks(truth["diets"], {d.diet: not d.issues for d in r.diets})
    conditions = condition_checks(truth["conditions"], {c.condition: c.rating for c in r.conditions})
    return hit, analysis, recall, accuracy, diets, conditions


@pytest.mark.parametrize("recipe", RECIPES)
def test_allergen_analysis(recipe, analyses):
    hit, analysis, recall, accuracy, diets, conditions = _scored(recipe, analyses)
    test_case = LLMTestCase(
        input=f"Check '{recipe}' against the user's allergens, diets and health conditions.",
        actual_output=build_report([hit], PROFILE, analysis),
        retrieval_context=[hit.text],
        metadata={
            "Allergen recall": recall,  # a missed allergen is a safety failure: must be 100%
            "Allergen accuracy": accuracy,
            "Diet accuracy": diets,
            "Condition flagging": conditions,
        },
    )
    assert_test(test_case, [
        Checks("Allergen recall", 1.0),
        Checks("Allergen accuracy", 0.85),
        Checks("Diet accuracy", 1.0),
        Checks("Condition flagging", 1.0),
        judge("health_advice"),
    ])


def test_allergen_agent_overall(analyses):
    """Across all recipes: no missed allergen at all, and high accuracy."""
    recall, accuracy, diets = [], [], []
    for r in RECIPES:
        _, _, rc, ac, dc, _ = _scored(r, analyses)
        recall += rc
        accuracy += ac
        diets += dc
    test_case = LLMTestCase(
        input=f"{len(RECIPES)} recipes", actual_output="aggregate",
        metadata={"Overall allergen recall": recall, "Overall allergen accuracy": accuracy, "Overall diet accuracy": diets},
    )
    assert_test(test_case, [
        Checks("Overall allergen recall", 1.0),
        Checks("Overall allergen accuracy", 0.95),
        Checks("Overall diet accuracy", 0.95),
    ])
