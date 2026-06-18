from datetime import datetime

from beanie import Document
from pydantic import Field
from pymongo import IndexModel


class Food(Document):
    name: str
    kcal: float
    protein: float
    carbs: float
    fat: float
    serving: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "foods"
        indexes = [
            IndexModel([("name", "text")]),
        ]
