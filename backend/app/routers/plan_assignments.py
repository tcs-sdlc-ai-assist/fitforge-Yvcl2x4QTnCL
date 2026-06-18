from typing import Optional

from fastapi import APIRouter, Depends, Query, status

from app.core.security import get_current_user
from app.schemas import AssignPlanRequest, AssignPlanResponse
from app.services import plan_assignment_service

router = APIRouter(prefix="/plan-assignments", tags=["plan-assignments"])


@router.get(
    "/",
    response_model=list[AssignPlanResponse],
    status_code=status.HTTP_200_OK,
)
async def list_assignments(
    client_id: Optional[str] = Query(None, description="Filter by client ID"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(50, ge=1, le=100, description="Max records to return"),
    user_id: str = Depends(get_current_user),
) -> list[AssignPlanResponse]:
    docs = await plan_assignment_service.list_assignments(
        user_id=user_id,
        client_id=client_id,
        skip=skip,
        limit=limit,
    )
    return [
        AssignPlanResponse(
            id=str(doc.id),
            coach_id=doc.coach_id,
            client_id=doc.client_id,
            plan_id=doc.plan_id,
            plan_type=doc.plan_type,
            status=doc.status,
            assigned_at=doc.assigned_at,
            created_at=doc.created_at,
            updated_at=doc.updated_at,
        )
        for doc in docs
    ]


@router.post(
    "/",
    response_model=AssignPlanResponse,
    status_code=status.HTTP_201_CREATED,
)
async def assign_plan(
    body: AssignPlanRequest,
    user_id: str = Depends(get_current_user),
) -> AssignPlanResponse:
    doc = await plan_assignment_service.assign_plan(
        coach_id=user_id,
        data=body,
    )
    return AssignPlanResponse(
        id=str(doc.id),
        coach_id=doc.coach_id,
        client_id=doc.client_id,
        plan_id=doc.plan_id,
        plan_type=doc.plan_type,
        status=doc.status,
        assigned_at=doc.assigned_at,
        created_at=doc.created_at,
        updated_at=doc.updated_at,
    )
