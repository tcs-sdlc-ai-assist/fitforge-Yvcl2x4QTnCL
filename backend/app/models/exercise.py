from datetime import datetime
from typing import Optional

from beanie import Document, Indexed
from pydantic import Field
from pymongo import IndexModel


class Exercise(Document):
    name: Indexed(str)
    muscle_group: Indexed(str)
    equipment: Optional[str] = None
    is_custom: bool = False
    owner_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "exercises"
        indexes = [
            IndexModel([("owner_id", 1), ("is_custom", 1)]),
        ]
