from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import ConflictException, NotFoundException
from app.models.exercise import Exercise


async def list_exercises(
    muscle_group: Optional[str] = None,
    equipment: Optional[str] = None,
    owner_id: Optional[str] = None,
    is_custom: Optional[bool] = None,
    skip: int = 0,
    limit: int = 20,
) -> List[Exercise]:
    """List exercises with optional filters and pagination."""
    query: dict = {}
    if muscle_group is not None:
        query["muscle_group"] = muscle_group
    if equipment is not None:
        query["equipment"] = equipment
    if owner_id is not None:
        query["owner_id"] = owner_id
    if is_custom is not None:
        query["is_custom"] = is_custom
    return await Exercise.find(query).skip(skip).limit(limit).to_list()


async def get_by_id(exercise_id: PydanticObjectId) -> Exercise:
    """Fetch a single exercise by document ID."""
    exercise = await Exercise.get(exercise_id)
    if exercise is None:
        raise NotFoundException(detail=f"Exercise {exercise_id} not found")
    return exercise


async def create(data: dict) -> Exercise:
    """Insert a new exercise document."""
    exercise = Exercise(**data)
    try:
        await exercise.insert()
    except DuplicateKeyError:
        raise ConflictException(detail="Exercise already exists")
    return exercise


async def update(exercise_id: PydanticObjectId, data: dict) -> Exercise:
    """Partially update an exercise document by ID."""
    exercise = await get_by_id(exercise_id)
    data["updated_at"] = datetime.utcnow()
    await exercise.set(data)
    return exercise


async def delete(exercise_id: PydanticObjectId) -> None:
    """Delete an exercise document by ID."""
    exercise = await get_by_id(exercise_id)
    await exercise.delete()
