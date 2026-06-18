from typing import List, Optional

from beanie import PydanticObjectId

from app.exceptions import ForbiddenException, NotFoundException
from app.models.exercise import Exercise
from app.repositories import exercise_repo
from app.schemas.exercise import ExerciseCreate, ExerciseUpdate


async def list_exercises(
    muscle_group: Optional[str] = None,
    equipment: Optional[str] = None,
    owner_id: Optional[str] = None,
    is_custom: Optional[bool] = None,
    skip: int = 0,
    limit: int = 20,
) -> List[Exercise]:
    """List exercises with optional filters and pagination."""
    return await exercise_repo.list_exercises(
        muscle_group=muscle_group,
        equipment=equipment,
        owner_id=owner_id,
        is_custom=is_custom,
        skip=skip,
        limit=limit,
    )


async def get_exercise(exercise_id: str) -> Exercise:
    """Fetch a single exercise by its ID."""
    return await exercise_repo.get_by_id(PydanticObjectId(exercise_id))


async def create_exercise(user_id: str, data: ExerciseCreate) -> Exercise:
    """Create a new custom exercise owned by the given user."""
    exercise_data = data.model_dump()
    exercise_data["owner_id"] = user_id
    exercise_data["is_custom"] = True
    return await exercise_repo.create(exercise_data)


async def update_exercise(
    user_id: str,
    exercise_id: str,
    data: ExerciseUpdate,
) -> Exercise:
    """Update a custom exercise after verifying ownership."""
    oid = PydanticObjectId(exercise_id)
    exercise = await exercise_repo.get_by_id(oid)

    if not exercise.is_custom or exercise.owner_id != user_id:
        raise ForbiddenException(detail="You can only edit your own custom exercises")

    update_data = data.model_dump(exclude_unset=True)
    if not update_data:
        return exercise

    return await exercise_repo.update(oid, update_data)


async def delete_exercise(user_id: str, exercise_id: str) -> None:
    """Delete a custom exercise after verifying ownership."""
    oid = PydanticObjectId(exercise_id)
    exercise = await exercise_repo.get_by_id(oid)

    if not exercise.is_custom or exercise.owner_id != user_id:
        raise ForbiddenException(detail="You can only delete your own custom exercises")

    await exercise_repo.delete(oid)
