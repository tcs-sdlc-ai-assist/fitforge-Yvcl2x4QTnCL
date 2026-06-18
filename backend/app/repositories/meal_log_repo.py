from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import ConflictException, NotFoundException
from app.models.meal_log import MealLog


async def list_by_user(
    user_id: str,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    skip: int = 0,
    limit: int = 20,
) -> List[MealLog]:
    """List meal logs for a user with optional date range and pagination."""
    query: dict = {"user_id": user_id}
    if date_from is not None or date_to is not None:
        date_filter: dict = {}
        if date_from is not None:
            date_filter["$gte"] = date_from
        if date_to is not None:
            date_filter["$lte"] = date_to
        query["date"] = date_filter
    return await MealLog.find(query).skip(skip).limit(limit).to_list()


async def get_by_id(meal_id: PydanticObjectId) -> MealLog:
    """Fetch a single meal log by document ID."""
    meal_log = await MealLog.get(meal_id)
    if meal_log is None:
        raise NotFoundException(detail=f"MealLog {meal_id} not found")
    return meal_log


async def create(data: dict) -> MealLog:
    """Insert a new meal log document."""
    meal_log = MealLog(**data)
    try:
        await meal_log.insert()
    except DuplicateKeyError:
        raise ConflictException(detail="Meal log already exists")
    return meal_log


async def get_by_user_and_date_range(
    user_id: str,
    date_from: datetime,
    date_to: datetime,
) -> List[MealLog]:
    """Fetch all meal logs for a user within a date range (for progress aggregation)."""
    return await MealLog.find(
        MealLog.user_id == user_id,
        MealLog.date >= date_from,
        MealLog.date <= date_to,
    ).to_list()
