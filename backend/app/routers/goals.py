from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import get_current_user
from app.schemas import GoalCreate, GoalUpdate, GoalResponse
from app.services import goal_service

router = APIRouter(prefix="/goals", tags=["goals"])


@router.get(
    "/",
    response_model=GoalResponse,
    status_code=status.HTTP_200_OK,
)
async def get_current_goal(
    user_id: str = Depends(get_current_user),
) -> GoalResponse:
    doc = await goal_service.get_current_goal(user_id=user_id)
    if doc is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No goal found for the current user",
        )
    return GoalResponse(
        id=str(doc.id),
        user_id=doc.user_id,
        goal_type=doc.goal_type,
        target_value=doc.target_value,
        current_value=doc.current_value,
        unit=doc.unit,
        deadline=doc.deadline,
        status=doc.status,
        created_at=doc.created_at,
        updated_at=doc.updated_at,
    )


@router.post(
    "/",
    response_model=GoalResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_goal(
    body: GoalCreate,
    user_id: str = Depends(get_current_user),
) -> GoalResponse:
    doc = await goal_service.create_goal(user_id=user_id, data=body)
    return GoalResponse(
        id=str(doc.id),
        user_id=doc.user_id,
        goal_type=doc.goal_type,
        target_value=doc.target_value,
        current_value=doc.current_value,
        unit=doc.unit,
        deadline=doc.deadline,
        status=doc.status,
        created_at=doc.created_at,
        updated_at=doc.updated_at,
    )


@router.put(
    "/{goal_id}",
    response_model=GoalResponse,
    status_code=status.HTTP_200_OK,
)
async def update_goal(
    goal_id: str,
    body: GoalUpdate,
    user_id: str = Depends(get_current_user),
) -> GoalResponse:
    doc = await goal_service.update_goal(
        user_id=user_id,
        goal_id=goal_id,
        data=body,
    )
    if doc is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Goal not found",
        )
    return GoalResponse(
        id=str(doc.id),
        user_id=doc.user_id,
        goal_type=doc.goal_type,
        target_value=doc.target_value,
        current_value=doc.current_value,
        unit=doc.unit,
        deadline=doc.deadline,
        status=doc.status,
        created_at=doc.created_at,
        updated_at=doc.updated_at,
    )
