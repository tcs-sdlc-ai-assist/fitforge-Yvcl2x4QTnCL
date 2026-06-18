from typing import Optional

from beanie import PydanticObjectId

from app.exceptions import ForbiddenException, NotFoundException
from app.models.goal import Goal
from app.repositories import goal_repo
from app.schemas.goal import GoalCreate, GoalUpdate


async def get_goal(user_id: str) -> Optional[Goal]:
    """Retrieve the goal for a user. Returns None if no goal exists."""
    return await goal_repo.get_by_user(user_id)


async def create_goal(user_id: str, data: GoalCreate) -> Goal:
    """Create a new goal for a user."""
    goal_data = data.model_dump()
    goal_data["user_id"] = user_id
    return await goal_repo.create(goal_data)


async def update_goal(user_id: str, goal_id: str, data: GoalUpdate) -> Goal:
    """Update an existing goal, verifying ownership first."""
    goal = await goal_repo.get_by_user(user_id)
    if goal is None:
        raise NotFoundException(detail=f"Goal {goal_id} not found")

    if str(goal.id) != goal_id:
        raise ForbiddenException(detail="You do not own this goal")

    update_data = data.model_dump(exclude_unset=True)
    if not update_data:
        return goal

    return await goal_repo.update(PydanticObjectId(goal_id), update_data)
