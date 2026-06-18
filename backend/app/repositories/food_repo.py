from typing import List

from beanie import PydanticObjectId

from app.exceptions import NotFoundException
from app.models.food import Food


async def search(
    query: str,
    skip: int = 0,
    limit: int = 20,
) -> List[Food]:
    """Text search on food name with pagination."""
    return await Food.find(
        {"$text": {"$search": query}}
    ).skip(skip).limit(limit).to_list()


async def get_by_id(food_id: PydanticObjectId) -> Food:
    """Fetch a single food by document ID."""
    food = await Food.get(food_id)
    if food is None:
        raise NotFoundException(detail=f"Food {food_id} not found")
    return food


async def get_by_ids(food_ids: List[PydanticObjectId]) -> List[Food]:
    """Batch lookup of foods by a list of document IDs."""
    if not food_ids:
        return []
    return await Food.find({"_id": {"$in": food_ids}}).to_list()
