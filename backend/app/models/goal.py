from datetime import datetime
from typing import Optional

from beanie import Document, Indexed
from pydantic import Field


class Goal(Document):
    user_id: Indexed(str)
    target_weight: Optional[float] = None
    calorie_target: Optional[int] = None
    macro_targets: Optional[dict] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "goals"
