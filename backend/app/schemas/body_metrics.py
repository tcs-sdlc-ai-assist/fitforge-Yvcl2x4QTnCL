from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class BodyMetricsCreate(BaseModel):
    date: datetime
    weight: Optional[float] = None
    measurements: Optional[dict] = None


class BodyMetricsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    date: datetime
    weight: Optional[float] = None
    measurements: Optional[dict] = None
    created_at: datetime
