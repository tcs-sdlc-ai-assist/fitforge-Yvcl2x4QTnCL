from datetime import datetime
from typing import Optional

from beanie import Document
from pydantic import Field
from pymongo import IndexModel


class ProgressPhoto(Document):
    user_id: str
    date: datetime
    photo_url: str
    storage_ref: str
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "progress_photos"
        indexes = [
            IndexModel([("user_id", 1), ("date", 1)]),
        ]
