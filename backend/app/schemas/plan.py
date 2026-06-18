from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class PlanExerciseInput(BaseModel):
    exercise_id: str
    sets: int
    reps: int
    target_weight: Optional[float] = None


class PlanDayInput(BaseModel):
    name: str
    exercises: List[PlanExerciseInput] = Field(default_factory=list)


class PlanCreate(BaseModel):
    name: str
    description: Optional[str] = None
    days: List[PlanDayInput] = Field(default_factory=list)


class PlanUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    days: Optional[List[PlanDayInput]] = None


class PlanExerciseResponse(BaseModel):
    exercise_id: str
    sets: int
    reps: int
    target_weight: Optional[float] = None


class PlanDayResponse(BaseModel):
    name: str
    exercises: List[PlanExerciseResponse] = Field(default_factory=list)


class PlanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_id: str
    name: str
    description: Optional[str] = None
    days: List[PlanDayResponse] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime
