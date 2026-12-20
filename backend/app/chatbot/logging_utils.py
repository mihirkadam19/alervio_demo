"""Logging for the chatbot workflow: one start/done line per agent, tagged with the thread id.

Logs never include message text, recipe text or the user's allergen/health details, only
counts, names of nodes and routing decisions.
"""

import logging
import os
import time
from typing import Any, Awaitable, Callable, Optional

from langchain_core.runnables import RunnableConfig

log = logging.getLogger("app.workflow")


def setup_logging() -> None:
    """Send `app.*` logs to stderr. Level from LOG_LEVEL (default INFO). Safe to call twice."""
    app_logger = logging.getLogger("app")
    if app_logger.handlers:
        return
    handler = logging.StreamHandler()
    handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)-7s %(name)s: %(message)s"))
    app_logger.addHandler(handler)
    app_logger.setLevel(os.getenv("LOG_LEVEL", "INFO").upper())
    app_logger.propagate = False


def thread_tag(config: Optional[RunnableConfig]) -> str:
    tid = ((config or {}).get("configurable") or {}).get("thread_id") or "-"
    return str(tid)[:8]


def logged(
    agent: str,
    before: Callable[[dict], str] = lambda state: "",
    after: Callable[[dict], str] = lambda update: "",
):
    """Wrap a graph node: log when it starts, how long it took, and a summary of its result."""

    def decorator(fn: Callable[[dict], Awaitable[dict]]):
        async def node(state: dict, config: RunnableConfig) -> Any:
            tag = thread_tag(config)
            log.info("[%s] %s: start %s", tag, agent, before(state))
            started = time.perf_counter()
            try:
                update = await fn(state)
            except Exception:
                log.exception("[%s] %s: FAILED after %.2fs", tag, agent, time.perf_counter() - started)
                raise
            log.info("[%s] %s: done in %.2fs %s", tag, agent, time.perf_counter() - started, after(update))
            return update

        node.__name__ = fn.__name__
        return node

    return decorator
