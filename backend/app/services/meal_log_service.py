from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId

from app.exceptions import BadRequestException, NotFoundException
from app.models.meal_log import MealItem, MealLog
from app.repositories import food_repo, meal_log_repo
from app.schemas.meal_log import MealLogCreate


async def list_meal_logs(
    user_id: str,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    skip: int = 0,
    limit: int = 20,
) -> List[MealLog]:
    """List meal logs for a user with optional date range."""
    return await meal_log_repo.list_by_user(
        user_id=user_id,
        date_from=date_from,
        date_to=date_to,
        skip=skip,
        limit=limit,
    )


async def get_meal_log(meal_id: str) -> MealLog:
    """Fetch a single meal log by its ID."""
    return await meal_log_repo.get_by_id(PydanticObjectId(meal_id))


async def create_meal_log(user_id: str, data: MealLogCreate) -> MealLog:
    """Create a new meal log, looking up foods and computing macro totals."""
    if not data.items:
        raise BadRequestException(detail="Meal log must contain at least one item")

    food_ids = [PydanticObjectId(item.food_id) for item in data.items]
    foods = await food_repo.get_by_ids(food_ids)

    food_map = {str(f.id): f for f in foods}

    for item in data.items:
        if item.food_id not in food_map:
            raise NotFoundException(detail=f"Food {item.food_id} not found")

    total_kcal = 0.0
    total_protein = 0.0
    total_carbs = 0.0
    total_fat = 0.0

    for item in data.items:
        food = food_map[item.food_id]
        total_kcal += food.kcal * item.qty
        total_protein += food.protein * item.qty
        total_carbs += food.carbs * item.qty
        total_fat += food.fat * item.qty

    items = [
        MealItem(food_id=item.food_id, qty=item.qty)
        for item in data.items
    ]

    meal_log_data = {
        "user_id": user_id,
        "date": data.date,
        "items": [m.model_dump() for m in items],
    }

    meal_log = await meal_log_repo.create(meal_log_data)
    return meal_log
