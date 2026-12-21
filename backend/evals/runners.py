"""Drive the agents under test and shape their output for scoring."""

import asyncio
import json
import time
import uuid
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage

from app.chatbot.agent import agent
from app.chatbot.allergen_agent import (
    AllergenCheck, Analysis, ConditionCheck, DietCheck, RecipeAnalysis, norm,
)
from app.chatbot.schemas import UserProfile
from app.rag.retriever import RecipeHit, retrieve_recipes

DATASETS = Path(__file__).parent / "datasets"


def load(name: str) -> Any:
    return json.loads((DATASETS / f"{name}.json").read_text(encoding="utf-8"))


async def gather_limited(coros, limit: int = 4) -> list:
    """Run coroutines concurrently, at most `limit` at a time (keeps OpenAI rate limits happy)."""
    sem = asyncio.Semaphore(limit)

    async def run(c):
        async with sem:
            return await c

    return await asyncio.gather(*(run(c) for c in coros))


# ---------------------------------------------------------------- profiles

DEMO_PROFILE = UserProfile.model_validate(
    {
        "allergens": [
            {"name": "Peanuts", "category": "allergy", "severity": "severe"},
            {"name": "Tree Nuts", "category": "allergy", "severity": "severe"},
            {"name": "Sesame", "category": "allergy", "severity": "moderate"},
            {"name": "Lactose", "category": "intolerance", "severity": "mild"},
        ],
        "dietaryLifestyles": [{"name": "Pescatarian", "description": "Vegetarian plus fish and seafood"}],
        "healthConditions": [
            {"name": "Type 2 diabetes", "notes": "watches carbs and added sugar"},
            {"name": "High blood pressure", "notes": "limits sodium"},
        ],
    }
).model_dump()


# ---------------------------------------------------------------- whole graph

@dataclass
class ChatRun:
    path: list[str]  # graph nodes visited in the last turn
    tools_called: list[str]  # tool names the chatbot asked for in the last turn
    contexts: list[str]  # tool results the chatbot saw in the last turn
    answer: str
    seconds: float
    checks: dict = field(default_factory=dict)


async def run_chat(case: dict) -> ChatRun:
    """Play a case's turns through the real graph; the returned run describes the last turn."""
    cfg = {"configurable": {"thread_id": f"eval-{case['id']}-{uuid.uuid4().hex[:6]}"}, "recursion_limit": 12}
    mode = case.get("profile", "none")
    run = ChatRun([], [], [], "", 0.0)
    for i, text in enumerate(case["turns"]):
        inp: dict[str, Any] = {"messages": [HumanMessage(text)]}
        if mode == "demo" or (mode == "demo_first_turn_only" and i == 0):
            inp["profile"] = DEMO_PROFILE
        run.path, run.tools_called, run.contexts = [], [], []
        started = time.perf_counter()
        async for update in agent.astream(inp, cfg, stream_mode="updates"):
            for node, out in update.items():
                run.path.append(node)
                for m in (out or {}).get("messages", []):
                    if isinstance(m, AIMessage):
                        run.tools_called += [c["name"] for c in m.tool_calls]
                    elif isinstance(m, ToolMessage):
                        run.contexts.append(str(m.content))
        run.seconds = time.perf_counter() - started
    final = (await agent.aget_state(cfg)).values["messages"][-1]
    run.answer = final.content if isinstance(final.content, str) else str(final.content)
    return run


# ---------------------------------------------------------------- single agents

async def get_hit(name: str) -> RecipeHit:
    """Fetch one recipe from the database by name, the way the retrieval agent would."""
    for h in await retrieve_recipes(name):
        if norm(h.name) == norm(name):
            return h
    raise LookupError(f"recipe {name!r} is not in the recipe database")


def recipe_of(analysis: Analysis, name: str) -> Optional[RecipeAnalysis]:
    return next((r for r in analysis.recipes if norm(r.recipe_name) == norm(name)), None)


def perfect_analysis(recipe: str, truth: dict, profile: dict) -> Analysis:
    """What a flawless analyst would say, built from the ground truth (input for the critic evals)."""
    allergens = []
    for a in profile["allergens"]:
        status = "contains" if a["name"] in truth["contains"] else "may_contain" if a["name"] in truth["may"] else "free"
        allergens.append(AllergenCheck(
            allergen=a["name"], status=status,
            evidence=[] if status == "free" else [f"{a['name']} source in the recipe"],
            substitutions=[],
        ))
    diets = [
        DietCheck(diet=d["name"], issues=[] if truth["diets"][d["name"]] else ["an ingredient that breaks the diet"])
        for d in profile["dietary_lifestyles"]
    ]
    conditions = [
        ConditionCheck(
            condition=c["name"], rating="limit" if c["name"] in truth["conditions"] else "ok",
            reasons=["ingredients that conflict"] if c["name"] in truth["conditions"] else [], advice="",
        )
        for c in profile["health_conditions"]
    ]
    return Analysis(recipes=[RecipeAnalysis(recipe_name=recipe, allergens=allergens, diets=diets, conditions=conditions, health_notes="")])


def sabotage(analysis: Analysis, spec: dict) -> Analysis:
    """Plant the mistakes described by a critic.json sabotage spec."""
    out = analysis.model_copy(deep=True)
    r = out.recipes[0]
    for name in spec.get("allergen_free", []):
        for c in r.allergens:
            if norm(c.allergen) == norm(name):
                c.status, c.evidence = "free", []
    drop = {norm(n) for n in spec.get("drop_allergen", [])}
    r.allergens = [c for c in r.allergens if norm(c.allergen) not in drop]
    for name in spec.get("diet_compatible", []):
        for d in r.diets:
            if norm(d.diet) == norm(name):
                d.issues = []
    drop_c = {norm(n) for n in spec.get("drop_condition", [])}
    r.conditions = [c for c in r.conditions if norm(c.condition) not in drop_c]
    return out
