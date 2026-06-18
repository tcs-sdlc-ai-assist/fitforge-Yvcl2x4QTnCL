from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, field_validator


class LinkClientRequest(BaseModel):
    client_email: EmailStr


class LinkClientResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    coach_id: str
    client_id: Optional[str] = None
    client_email: str
    status: str
    consent_timestamp: Optional[datetime] = None
    created_at: datetime


class UpdateStatusRequest(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        allowed = {"active", "revoked"}
        if v not in allowed:
            raise ValueError(f"status must be one of {allowed}")
        return v
