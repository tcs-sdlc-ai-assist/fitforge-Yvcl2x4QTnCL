from typing import List

from beanie import PydanticObjectId

from app.models.food import Food
from app.repositories import food_repo


async def search_foods(
    query: str,
    skip: int = 0,
    limit: int = 20,
) -> List[Food]:
    """Search foods by name with pagination."""
    return await food_repo.search(query=query, skip=skip, limit=limit)


async def get_food(food_id: str) -> Food:
    """Fetch a single food by its ID."""
    return await food_repo.get_by_id(PydanticObjectId(food_id))
