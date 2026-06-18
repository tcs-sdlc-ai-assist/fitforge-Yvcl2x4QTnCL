from datetime import datetime
from typing import Optional

from beanie import Document, Indexed
from pydantic import EmailStr, Field


class User(Document):
    email: Indexed(str, unique=True)
    hashed_password: str
    name: str
    role: str = Field(default="user", pattern="^(user|coach)$")
    goal: Optional[dict] = None
    targets: Optional[dict] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"
