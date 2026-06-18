from pydantic import BaseModel


class AdherenceResponse(BaseModel):
    client_id: str
    workout_completion_rate: float
    nutrition_logging_rate: float
    streak: int
