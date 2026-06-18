from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.security import get_current_user
from app.schemas import PlanCreate, PlanResponse, PlanUpdate
from app.services import plan_service

router = APIRouter(prefix="/plans", tags=["plans"])


@router.get(
    "/",
    response_model=list[PlanResponse],
    status_code=status.HTTP_200_OK,
)
async def list_plans(
    user_id: str = Depends(get_current_user),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Max records to return"),
) -> list[PlanResponse]:
    try:
        plans = await plan_service.list_plans(user_id=user_id, skip=skip, limit=limit)
        return plans
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve plans.",
        ) from exc


@router.post(
    "/",
    response_model=PlanResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_plan(
    data: PlanCreate,
    user_id: str = Depends(get_current_user),
) -> PlanResponse:
    try:
        plan = await plan_service.create_plan(data, user_id)
        return plan
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create plan.",
        ) from exc


@router.get(
    "/{plan_id}",
    response_model=PlanResponse,
    status_code=status.HTTP_200_OK,
)
async def get_plan(plan_id: str) -> PlanResponse:
    try:
        plan = await plan_service.get_plan(plan_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve plan.",
        ) from exc
    if plan is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Plan {plan_id} not found.",
        )
    return plan


@router.put(
    "/{plan_id}",
    response_model=PlanResponse,
    status_code=status.HTTP_200_OK,
)
async def update_plan(
    plan_id: str,
    data: PlanUpdate,
    user_id: str = Depends(get_current_user),
) -> PlanResponse:
    try:
        plan = await plan_service.update_plan(plan_id, data, user_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update plan.",
        ) from exc
    if plan is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Plan {plan_id} not found.",
        )
    return plan


@router.delete(
    "/{plan_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_plan(
    plan_id: str,
    user_id: str = Depends(get_current_user),
) -> None:
    try:
        deleted = await plan_service.delete_plan(plan_id, user_id)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete plan.",
        ) from exc
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Plan {plan_id} not found.",
        )
