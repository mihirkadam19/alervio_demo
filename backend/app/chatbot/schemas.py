"""Request/response models for the chat endpoint.

Field names mirror the frontend types in src/types/index.ts (camelCase accepted).
"""

from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

class Allergen(BaseModel):
    id: Optional[str] = Field(None, max_length=80)
    name: str = Field(..., min_length=1, max_length=80)
    category: Literal["allergy", "intolerance", "lifestyle"] = "allergy"
    severity: Optional[Literal["mild", "moderate", "severe"]] = None


class DietaryLifestyle(BaseModel):
    id: Optional[str] = Field(None, max_length=80)
    name: str = Field(..., min_length=1, max_length=80)
    description: Optional[str] = Field(None, max_length=200)


class HealthCondition(BaseModel):
    id: Optional[str] = Field(None, max_length=80)
    name: str = Field(..., min_length=1, max_length=80)  # e.g. "Type 2 diabetes"
    notes: Optional[str] = Field(None, max_length=200)  # e.g. "limit carbs to 45g per meal"


class UserProfile(BaseModel):
    """The user's dietary profile. Extra frontend fields (userId, alervioId, dates) are ignored."""

    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    allergens: list[Allergen] = Field(default_factory=list, max_length=50)
    dietary_lifestyles: list[DietaryLifestyle] = Field(
        default_factory=list, max_length=20, alias="dietaryLifestyles"
    )
    health_conditions: list[HealthCondition] = Field(
        default_factory=list, max_length=20, alias="healthConditions"
    )


class ChatRequest(BaseModel):
    input: str = Field(..., min_length=1, max_length=4000)
    thread_id: Optional[str] = Field(
        None, description="Conversation id. Omit to start a new conversation."
    )
    profile: Optional[UserProfile] = Field(
        None,
        description="User's allergens and diets. Remembered for the thread; send again to update it.",
    )


class ChatResponse(BaseModel):
    text: str
    restaurants: Optional[list[dict[str, Any]]] = None
    thread_id: str
