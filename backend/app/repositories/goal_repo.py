from datetime import datetime
from typing import Optional

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import ConflictException, NotFoundException
from app.models.goal import Goal


async def get_by_user(user_id: str) -> Optional[Goal]:
    """Fetch the goal document for a user. Returns None if not found."""
    return await Goal.find_one(Goal.user_id == user_id)


async def create(data: dict) -> Goal:
    """Insert a new goal document."""
    goal = Goal(**data)
    try:
        await goal.insert()
    except DuplicateKeyError:
        raise ConflictException(detail="Goal already exists for this user")
    return goal


async def update(goal_id: PydanticObjectId, data: dict) -> Goal:
    """Partially update a goal document by ID."""
    goal = await Goal.get(goal_id)
    if goal is None:
        raise NotFoundException(detail=f"Goal {goal_id} not found")
    data["updated_at"] = datetime.utcnow()
    await goal.set(data)
    return goal
