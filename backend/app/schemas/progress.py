from datetime import datetime
from typing import List

from pydantic import BaseModel


class StrengthTrendPoint(BaseModel):
    date: datetime
    one_rm: float
    volume: float


class StrengthTrendResponse(BaseModel):
    exercise_id: str
    data: List[StrengthTrendPoint]


class VolumeTrendPoint(BaseModel):
    date: datetime
    total_volume: float


class VolumeTrendResponse(BaseModel):
    data: List[VolumeTrendPoint]


class MacrosTrendPoint(BaseModel):
    date: datetime
    calories: float
    protein: float
    carbs: float
    fat: float


class MacrosTrendResponse(BaseModel):
    data: List[MacrosTrendPoint]


class BodyTrendPoint(BaseModel):
    date: datetime
    weight: float


class BodyTrendResponse(BaseModel):
    data: List[BodyTrendPoint]
