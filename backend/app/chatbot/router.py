import logging
import time
import uuid
from typing import Any, Optional

from fastapi import APIRouter, HTTPException
from langchain_core.messages import AIMessage, HumanMessage, ToolMessage

from .agent import agent
from .logging_utils import thread_tag
from .schemas import ChatRequest, ChatResponse

router = APIRouter(tags=["chat"])
log = logging.getLogger(__name__)

# Safety cap on graph steps (agent <-> tool round trips) per request.
RECURSION_LIMIT = 10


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

    update: dict[str, Any] = {"messages": [HumanMessage(req.input.strip())]}
    if req.profile is not None:
        # Stored in graph state, so later turns on this thread can omit it.
        update["profile"] = req.profile.model_dump()

    tag = thread_tag(config)
    log.info(
        "[%s] request: %d chars, new thread=%s, profile sent=%s",
        tag, len(req.input), req.thread_id is None, req.profile is not None,
    )
    started = time.perf_counter()
    try:
        result = await agent.ainvoke(update, config=config)
    except Exception as e:  # surface LLM/graph failures as a clean 500
        log.exception("[%s] request failed after %.2fs", tag, time.perf_counter() - started)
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

    log.info(
        "[%s] response: %.2fs, %d chars, %d restaurant card(s)",
        tag, time.perf_counter() - started, len(text), len(restaurants or []),
    )
    return ChatResponse(text=text, restaurants=restaurants, thread_id=thread_id)
