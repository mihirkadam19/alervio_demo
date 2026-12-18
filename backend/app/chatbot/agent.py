"""Single-agent LangGraph chatbot.

Graph:  START -> agent --(tool calls?)--> tools -> agent ... -> END
"""

import os
from functools import lru_cache
from typing import Annotated, TypedDict

from langchain_core.messages import AnyMessage, SystemMessage
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition

from .tools import TOOLS

SYSTEM_PROMPT = """You are Alervio, a helpful assistant for safe dining for people with \
food allergies and dietary restrictions.

- When the user asks for restaurant recommendations or places to eat somewhere, ALWAYS call \
the search_restaurants tool. Pass any dietary need (e.g. "gluten-free", "vegan") as the keyword.
- If the user wants restaurants but has not given a location, ask for one.
- After a search, reply with a short summary (1-3 sentences). The app shows the restaurant \
details as cards, so do not repeat the full list.
- Never guarantee that a dish or restaurant is allergen-safe; remind users to confirm with staff \
when allergies are severe.
- Politely decline requests that are not about food, dining or dietary needs."""

MODEL_NAME = os.getenv("CHAT_MODEL", "gpt-4o-mini")


class AgentState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]


@lru_cache(maxsize=1)
def _llm():
    # Created lazily so the server can start even before OPENAI_API_KEY is set.
    return ChatOpenAI(model=MODEL_NAME, temperature=0.7).bind_tools(TOOLS)


async def call_model(state: AgentState) -> dict:
    response = await _llm().ainvoke([SystemMessage(SYSTEM_PROMPT), *state["messages"]])
    return {"messages": [response]}


def build_graph():
    graph = StateGraph(AgentState)
    graph.add_node("agent", call_model)
    graph.add_node("tools", ToolNode(TOOLS))
    graph.add_edge(START, "agent")
    graph.add_conditional_edges("agent", tools_condition, {"tools": "tools", END: END})
    graph.add_edge("tools", "agent")
    # In-memory conversation history keyed by thread_id (lost on restart).
    return graph.compile(checkpointer=InMemorySaver())


agent = build_graph()
