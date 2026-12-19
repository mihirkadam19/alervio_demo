from typing import Annotated, NotRequired, Optional, TypedDict

from langchain_core.messages import AnyMessage
from langgraph.graph.message import add_messages


class AgentState(TypedDict):
    # Session chat history (appended to, never overwritten).
    messages: Annotated[list[AnyMessage], add_messages]
    # User's allergens and diets (UserProfile.model_dump()), latest value sent for the thread.
    profile: NotRequired[Optional[dict]]
    # Recipe routing: set by the chatbot, cleared by the retrieval agent.
    needs_recipes: NotRequired[bool]
    recipe_query: NotRequired[Optional[str]]
