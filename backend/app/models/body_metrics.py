from datetime import datetime
from typing import Optional

from beanie import Document
from pydantic import Field
from pymongo import IndexModel


class BodyMetrics(Document):
    user_id: str
    date: datetime
    weight: Optional[float] = None
    measurements: Optional[dict] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "body_metrics"
        indexes = [
            IndexModel([("user_id", 1), ("date", 1)]),
        ]
