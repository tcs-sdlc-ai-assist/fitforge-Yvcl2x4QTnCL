from datetime import datetime
from typing import Annotated, Optional

from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
from app.schemas import (
    BodyTrendResponse,
    MacrosTrendResponse,
    StrengthTrendResponse,
    VolumeTrendResponse,
)
from app.services import progress_service

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get(
    "/strength",
    response_model=StrengthTrendResponse,
    status_code=200,
)
async def get_strength_trend(
    user_id: Annotated[str, Depends(get_current_user)],
    exercise_id: Optional[str] = Query(default=None),
    date_from: Optional[datetime] = Query(default=None),
    date_to: Optional[datetime] = Query(default=None),
) -> StrengthTrendResponse:
    result = await progress_service.get_strength_trend(
        user_id=user_id,
        exercise_id=exercise_id,
        date_from=date_from,
        date_to=date_to,
    )
    return result


@router.get(
    "/volume",
    response_model=VolumeTrendResponse,
    status_code=200,
)
async def get_volume_trend(
    user_id: Annotated[str, Depends(get_current_user)],
    date_from: Optional[datetime] = Query(default=None),
    date_to: Optional[datetime] = Query(default=None),
) -> VolumeTrendResponse:
    result = await progress_service.get_volume_trend(
        user_id=user_id,
        date_from=date_from,
        date_to=date_to,
    )
    return result


@router.get(
    "/macros",
    response_model=MacrosTrendResponse,
    status_code=200,
)
async def get_macros_trend(
    user_id: Annotated[str, Depends(get_current_user)],
    date_from: Optional[datetime] = Query(default=None),
    date_to: Optional[datetime] = Query(default=None),
) -> MacrosTrendResponse:
    result = await progress_service.get_macros_trend(
        user_id=user_id,
        date_from=date_from,
        date_to=date_to,
    )
    return result


@router.get(
    "/body",
    response_model=BodyTrendResponse,
    status_code=200,
)
async def get_body_trend(
    user_id: Annotated[str, Depends(get_current_user)],
    date_from: Optional[datetime] = Query(default=None),
    date_to: Optional[datetime] = Query(default=None),
) -> BodyTrendResponse:
    result = await progress_service.get_body_trend(
        user_id=user_id,
        date_from=date_from,
        date_to=date_to,
    )
    return result
