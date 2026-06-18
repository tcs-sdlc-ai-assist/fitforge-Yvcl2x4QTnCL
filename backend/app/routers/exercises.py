from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.security import get_current_user
from app.schemas import ExerciseCreate, ExerciseResponse, ExerciseUpdate
from app.services import exercise_service

router = APIRouter(prefix="/exercises", tags=["exercises"])


@router.get(
    "/",
    response_model=list[ExerciseResponse],
    status_code=status.HTTP_200_OK,
)
async def list_exercises(
    muscle_group: Optional[str] = Query(None, description="Filter by muscle group"),
    equipment: Optional[str] = Query(None, description="Filter by equipment type"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Max records to return"),
) -> list[ExerciseResponse]:
    try:
        exercises = await exercise_service.list_exercises(
            muscle_group=muscle_group,
            equipment=equipment,
            skip=skip,
            limit=limit,
        )
        return exercises
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve exercises.",
        ) from exc


@router.post(
    "/",
    response_model=ExerciseResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_exercise(
    data: ExerciseCreate,
    user_id: str = Depends(get_current_user),
) -> ExerciseResponse:
    try:
        exercise = await exercise_service.create_exercise(data, user_id)
        return exercise
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create exercise.",
        ) from exc


@router.get(
    "/{exercise_id}",
    response_model=ExerciseResponse,
    status_code=status.HTTP_200_OK,
)
async def get_exercise(exercise_id: str) -> ExerciseResponse:
    try:
        exercise = await exercise_service.get_exercise(exercise_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve exercise.",
        ) from exc
    if exercise is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Exercise {exercise_id} not found.",
        )
    return exercise


@router.put(
    "/{exercise_id}",
    response_model=ExerciseResponse,
    status_code=status.HTTP_200_OK,
)
async def update_exercise(
    exercise_id: str,
    data: ExerciseUpdate,
    user_id: str = Depends(get_current_user),
) -> ExerciseResponse:
    try:
        exercise = await exercise_service.update_exercise(exercise_id, data, user_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update exercise.",
        ) from exc
    if exercise is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Exercise {exercise_id} not found.",
        )
    return exercise


@router.delete(
    "/{exercise_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_exercise(
    exercise_id: str,
    user_id: str = Depends(get_current_user),
) -> None:
    try:
        deleted = await exercise_service.delete_exercise(exercise_id, user_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete exercise.",
        ) from exc
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Exercise {exercise_id} not found.",
        )
