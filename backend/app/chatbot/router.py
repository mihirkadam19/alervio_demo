import uuid
from typing import Any, Optional

from fastapi import APIRouter, HTTPException
from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
from pydantic import BaseModel, Field

from .agent import agent

router = APIRouter(tags=["chat"])

# Safety cap on graph steps (agent <-> tool round trips) per request.
RECURSION_LIMIT = 10


class ChatRequest(BaseModel):
    input: str = Field(..., min_length=1, max_length=4000)
    thread_id: Optional[str] = Field(
        None, description="Conversation id. Omit to start a new conversation."
    )


class ChatResponse(BaseModel):
    text: str
    restaurants: Optional[list[dict[str, Any]]] = None
    thread_id: str


def _text_of(msg: AIMessage) -> str:
    if isinstance(msg.content, str):
        return msg.content
    return "".join(
        c if isinstance(c, str) else c.get("text", "") for c in msg.content
    )


@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest) -> ChatResponse:
    thread_id = req.thread_id or str(uuid.uuid4())
    config = {"configurable": {"thread_id": thread_id}, "recursion_limit": RECURSION_LIMIT}

    try:
        result = await agent.ainvoke(
            {"messages": [HumanMessage(req.input.strip())]}, config=config
        )
    except Exception as e:  # surface LLM/graph failures as a clean 500
        raise HTTPException(status_code=500, detail=f"Chat agent failed: {e}") from e

    # Only look at messages produced in this turn (after the latest human message).
    messages = result["messages"]
    last_human = max(i for i, m in enumerate(messages) if isinstance(m, HumanMessage))
    turn = messages[last_human + 1 :]

    restaurants: Optional[list[dict[str, Any]]] = None
    for m in turn:
        if isinstance(m, ToolMessage) and isinstance(m.artifact, dict):
            restaurants = m.artifact.get("restaurants") or restaurants

    final = next((m for m in reversed(turn) if isinstance(m, AIMessage)), None)
    text = (_text_of(final) if final else "").strip() or "I could not generate a response."

    return ChatResponse(text=text, restaurants=restaurants, thread_id=thread_id)
