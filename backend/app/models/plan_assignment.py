from datetime import datetime
from typing import Optional

from beanie import Document, Indexed
from pydantic import Field
from pymongo import IndexModel


class PlanAssignment(Document):
    coach_id: str
    client_id: str
    plan_id: str
    status: str = Field(default="assigned", pattern="^(assigned|completed)$")
    assigned_at: Indexed(datetime)
    completed_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "plan_assignments"
        indexes = [
            IndexModel([("client_id", 1), ("status", 1)]),
        ]
