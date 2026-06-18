from datetime import datetime
from typing import List

from pydantic import BaseModel, ConfigDict, Field


class MealItemInput(BaseModel):
    food_id: str
    qty: float


class MealLogCreate(BaseModel):
    date: datetime
    items: List[MealItemInput] = Field(default_factory=list)


class MealItemResponse(BaseModel):
    food_id: str
    qty: float


class MealLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    date: datetime
    items: List[MealItemResponse] = Field(default_factory=list)
    created_at: datetime
