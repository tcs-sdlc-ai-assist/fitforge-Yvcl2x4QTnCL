from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class GoalCreate(BaseModel):
    target_weight: Optional[float] = None
    calorie_target: Optional[int] = None
    macro_targets: Optional[dict] = None


class GoalUpdate(BaseModel):
    target_weight: Optional[float] = None
    calorie_target: Optional[int] = None
    macro_targets: Optional[dict] = None


class GoalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    target_weight: Optional[float] = None
    calorie_target: Optional[int] = None
    macro_targets: Optional[dict] = None
    created_at: datetime
    updated_at: datetime
