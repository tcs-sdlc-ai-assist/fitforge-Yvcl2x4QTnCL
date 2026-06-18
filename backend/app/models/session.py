from datetime import datetime
from typing import List, Optional

from beanie import Document
from pydantic import BaseModel, Field
from pymongo import IndexModel


class SetLog(BaseModel):
    exercise_id: str
    weight: float
    reps: int
    rpe: Optional[float] = None


class Session(Document):
    user_id: str
    plan_day_ref: Optional[str] = None
    date: datetime
    set_logs: List[SetLog] = Field(default_factory=list)
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "sessions"
        indexes = [
            IndexModel([("user_id", 1), ("date", 1)]),
            IndexModel([("plan_day_ref", 1)]),
        ]
