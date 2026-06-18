from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.security import get_current_user
from app.schemas import MealLogCreate, MealLogResponse
from app.services import meal_log_service

router = APIRouter(prefix="/meals", tags=["meals"])


@router.get(
    "/",
    response_model=list[MealLogResponse],
    status_code=status.HTTP_200_OK,
)
async def list_meal_logs(
    user_id: str = Depends(get_current_user),
    date_from: Optional[str] = Query(None, description="Start date filter (ISO 8601)"),
    date_to: Optional[str] = Query(None, description="End date filter (ISO 8601)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Max records to return"),
) -> list[MealLogResponse]:
    try:
        meal_logs = await meal_log_service.list_meal_logs(
            user_id=user_id,
            date_from=date_from,
            date_to=date_to,
            skip=skip,
            limit=limit,
        )
        return meal_logs
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve meal logs.",
        ) from exc


@router.post(
    "/",
    response_model=MealLogResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_meal_log(
    data: MealLogCreate,
    user_id: str = Depends(get_current_user),
) -> MealLogResponse:
    try:
        meal_log = await meal_log_service.create_meal_log(data, user_id)
        return meal_log
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create meal log.",
        ) from exc


@router.get(
    "/{meal_id}",
    response_model=MealLogResponse,
    status_code=status.HTTP_200_OK,
)
async def get_meal_log(
    meal_id: str,
    user_id: str = Depends(get_current_user),
) -> MealLogResponse:
    try:
        meal_log = await meal_log_service.get_meal_log(meal_id, user_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve meal log.",
        ) from exc
    if meal_log is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Meal log {meal_id} not found.",
        )
    return meal_log
