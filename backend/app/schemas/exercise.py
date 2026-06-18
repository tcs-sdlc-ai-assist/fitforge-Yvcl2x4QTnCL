from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class ExerciseCreate(BaseModel):
    name: str
    muscle_group: str
    equipment: Optional[str] = None
    is_custom: bool = True


class ExerciseUpdate(BaseModel):
    name: Optional[str] = None
    muscle_group: Optional[str] = None
    equipment: Optional[str] = None


class ExerciseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    muscle_group: str
    equipment: Optional[str] = None
    is_custom: bool
    owner_id: Optional[str] = None
    created_at: datetime
