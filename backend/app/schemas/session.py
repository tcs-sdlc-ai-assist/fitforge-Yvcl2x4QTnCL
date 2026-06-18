from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class SetLogInput(BaseModel):
    exercise_id: str
    weight: float
    reps: int
    rpe: Optional[float] = None


class SessionCreate(BaseModel):
    plan_day_ref: Optional[str] = None
    date: datetime
    set_logs: List[SetLogInput] = Field(default_factory=list)
    notes: Optional[str] = None


class SetLogResponse(BaseModel):
    exercise_id: str
    weight: float
    reps: int
    rpe: Optional[float] = None


class SessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    plan_day_ref: Optional[str] = None
    date: datetime
    set_logs: List[SetLogResponse] = Field(default_factory=list)
    notes: Optional[str] = None
    created_at: datetime
