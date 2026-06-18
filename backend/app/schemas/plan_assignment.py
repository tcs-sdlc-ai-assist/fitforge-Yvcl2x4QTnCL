from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AssignPlanRequest(BaseModel):
    client_id: str
    plan_id: str


class AssignPlanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    coach_id: str
    client_id: str
    plan_id: str
    status: str
    assigned_at: datetime
