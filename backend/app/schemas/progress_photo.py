from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class ProgressPhotoCreate(BaseModel):
    date: datetime
    notes: Optional[str] = None


class ProgressPhotoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    date: datetime
    photo_url: str
    storage_ref: str
    notes: Optional[str] = None
    created_at: datetime


class UploadUrlResponse(BaseModel):
    upload_url: str
    storage_ref: str
