from datetime import datetime
from typing import List, Optional

from beanie import Document, Indexed
from pydantic import BaseModel, Field


class PlanExercise(BaseModel):
    exercise_id: str
    sets: int
    reps: int
    target_weight: Optional[float] = None


class PlanDay(BaseModel):
    name: str
    exercises: List[PlanExercise] = Field(default_factory=list)


class Plan(Document):
    owner_id: Indexed(str)
    name: str
    description: Optional[str] = ""
    days: List[PlanDay] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "plans"
