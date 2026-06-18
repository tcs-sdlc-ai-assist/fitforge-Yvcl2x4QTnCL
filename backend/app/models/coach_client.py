from datetime import datetime
from typing import Optional

from beanie import Document, Indexed
from pydantic import Field
from pymongo import IndexModel


class CoachClient(Document):
    coach_id: str
    client_id: Optional[str] = None
    client_email: str
    status: Indexed(str, default="pending")
    consent_timestamp: Optional[datetime] = None
    revoked_timestamp: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "coach_clients"
        indexes = [
            IndexModel(
                [("coach_id", 1), ("client_id", 1)],
                unique=True,
            ),
        ]
