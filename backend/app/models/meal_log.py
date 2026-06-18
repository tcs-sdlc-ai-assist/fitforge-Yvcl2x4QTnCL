from datetime import datetime
from typing import List

from beanie import Document
from pydantic import BaseModel, Field
from pymongo import IndexModel


class MealItem(BaseModel):
    food_id: str
    qty: float


class MealLog(Document):
    user_id: str
    date: datetime
    items: List[MealItem] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "meal_logs"
        indexes = [
            IndexModel([("user_id", 1), ("date", 1)]),
        ]
