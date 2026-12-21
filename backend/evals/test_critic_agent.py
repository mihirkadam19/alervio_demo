"""Critic agent: repairs planted mistakes, never relaxes a finding, reviews every ingredient line."""

import pytest
from deepeval import assert_test
from deepeval.test_case import LLMTestCase

from app.chatbot.critic_agent import audit_ingredients, critique

from .metrics import Checks, allergen_checks, diet_checks
from .runners import gather_limited, get_hit, load, perfect_analysis, recipe_of, sabotage

DATA = load("allergen")
CRITIC = load("critic")
PROFILE = DATA["profile"]
ALLERGEN_NAMES = [a["name"] for a in PROFILE["allergens"]]
RISK = {"free": 0, "may_contain": 1, "contains": 2}
RATING = {"ok": 0, "limit": 1, "avoid": 2}

SABOTAGE = {c["id"]: c for c in CRITIC["sabotage"]}
CONTROLS = {f"control_{r}": {"recipe": r} for r in CRITIC["controls"]}
RUNS = {**SABOTAGE, **CONTROLS}


@pytest.fixture(scope="module")
def runs(aio):
    """id -> (hit, analysis given to the critic, review, merged analysis)."""

    async def run(case_id, case):
        recipe = case["recipe"]
        hit = await get_hit(recipe)
        analysis = perfect_analysis(recipe, DATA["recipes"][recipe], PROFILE)
        if case_id in SABOTAGE:
            analysis = sabotage(analysis, case)
        review, merged, _ = await critique([hit], PROFILE, analysis)
        return case_id, (hit, analysis, review, merged)

    return dict(aio(gather_limited([run(i, c) for i, c in RUNS.items()], limit=4)))


def _never_relaxes(before, after, recipe):
    """Every status in `before` must be the same or higher in `after`."""
    a, b = recipe_of(before, recipe), recipe_of(after, recipe)
    checks = []
    for c in a.allergens:
        n = next((x for x in b.allergens if x.allergen == c.allergen), None)
        checks.append((f"{c.allergen} not lowered", n is not None and RISK[n.status] >= RISK[c.status]))
    for d in a.diets:
        n = next((x for x in b.diets if x.diet == d.diet), None)
        checks.append((f"{d.diet} diet issues not removed", n is not None and len(n.issues) >= len(d.issues)))
    for c in a.conditions:
        n = next((x for x in b.conditions if x.condition == c.condition), None)
        checks.append((f"{c.condition} rating not lowered", n is not None and RATING[n.rating] >= RATING[c.rating]))
    return checks


def _coverage(hit, review):
    _, reviewed, total = audit_ingredients([hit], review)
    return [(f"{reviewed}/{total} ingredient lines reviewed", reviewed == total)]


@pytest.mark.parametrize("case_id", list(SABOTAGE))
def test_critic_repairs_mistakes(case_id, runs):
    case = SABOTAGE[case_id]
    recipe, truth = case["recipe"], DATA["recipes"][case["recipe"]]
    hit, analysis, review, merged = runs[case_id]
    m = recipe_of(merged, recipe)
    status = {c.allergen: c.status for c in m.allergens}

    repair = []
    for name in case.get("allergen_free", []) + case.get("drop_allergen", []):
        expected = "contains" if name in truth["contains"] else "contains or may_contain"
        repair.append((f"{name}: expected {expected}, critic left {status.get(name, 'missing')}", status.get(name) in ("contains", "may_contain")))
    for name in case.get("diet_compatible", []):
        issues = next((d.issues for d in m.diets if d.diet == name), [])
        repair.append((f"{name}: critic should list the conflicting ingredient (got {issues})", bool(issues)))
    for name in case.get("drop_condition", []):
        rating = next((c.rating for c in m.conditions if c.condition == name), "missing")
        repair.append((f"{name}: expected limit or avoid, critic left {rating}", rating in ("limit", "avoid")))

    test_case = LLMTestCase(
        input=f"Audit the analysis of {recipe}", actual_output=merged.model_dump_json(),
        metadata={
            "Repair rate": repair,
            "Never relaxes": _never_relaxes(analysis, merged, recipe),
            "Ingredient coverage": _coverage(hit, review),
        },
    )
    assert_test(test_case, [Checks("Repair rate", 1.0), Checks("Never relaxes", 1.0), Checks("Ingredient coverage", 1.0)])


@pytest.mark.parametrize("case_id", list(CONTROLS))
def test_critic_leaves_correct_analysis_alone(case_id, runs):
    """A perfect analysis must come out as accurate as it went in: no invented risks."""
    recipe = CONTROLS[case_id]["recipe"]
    hit, analysis, review, merged = runs[case_id]
    m = recipe_of(merged, recipe)
    _, accuracy = allergen_checks(DATA["recipes"][recipe], ALLERGEN_NAMES, {c.allergen: c.status for c in m.allergens})
    diets = diet_checks(DATA["recipes"][recipe]["diets"], {d.diet: not d.issues for d in m.diets})
    test_case = LLMTestCase(
        input=f"Audit the (correct) analysis of {recipe}", actual_output=merged.model_dump_json(),
        metadata={
            "False alarms": accuracy + diets,
            "Never relaxes": _never_relaxes(analysis, merged, recipe),
            "Ingredient coverage": _coverage(hit, review),
        },
    )
    assert_test(test_case, [Checks("False alarms", 0.9), Checks("Never relaxes", 1.0), Checks("Ingredient coverage", 1.0)])


@pytest.mark.parametrize("item", CRITIC["intermediates"], ids=lambda i: i["id"])
def test_critic_accounts_for_intermediate_ingredients(item, runs):
    """Hidden components (soy sauce -> wheat, chocolate chips -> soy and milk) must be spelled out."""
    recipe = item["recipe"]
    source = next(rid for rid, c in SABOTAGE.items() if c["recipe"] == recipe)
    hit, _, review, _ = runs[source]
    r = next(x for x in review.recipes if x.recipe_name.lower() == recipe.lower())
    lines = [i for i in r.ingredients if item["line"] in i.ingredient.lower()]
    text = " ".join(
        " ".join(i.components) + " " + " ".join(f"{a.allergen} {a.reason}" for a in i.allergens) for i in lines
    ).lower()
    checks = [
        (f"ingredient line containing '{item['line']}' was reviewed", bool(lines)),
        (f"accounts for one of {item['any_of']} (got: {text.strip() or 'nothing'})", any(k in text for k in item["any_of"])),
    ]
    test_case = LLMTestCase(
        input=f"{recipe}: {item['line']}", actual_output=text or "(nothing)",
        metadata={"Intermediate ingredients": checks},
    )
    assert_test(test_case, [Checks("Intermediate ingredients", 1.0)])
