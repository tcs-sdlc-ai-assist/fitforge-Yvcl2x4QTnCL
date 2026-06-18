from datetime import datetime
from collections import defaultdict

from app.repositories import session_repo, meal_log_repo, food_repo, body_metrics_repo


async def get_strength_trend(
    user_id: str, exercise_id: str, date_from: datetime, date_to: datetime
) -> dict:
    """Estimated 1RM and volume trend for a specific exercise over a date range."""

    sessions = await session_repo.get_by_user_and_date_range(user_id, date_from, date_to)

    one_rm_by_date: dict[str, float] = defaultdict(float)
    volume_by_date: dict[str, float] = defaultdict(float)

    for session in sessions:
        d = session.date.date().isoformat() if isinstance(session.date, datetime) else str(session.date)
        for s_log in session.set_logs:
            if str(s_log.exercise_id) != str(exercise_id):
                continue
            weight = s_log.weight or 0
            reps = s_log.reps or 0
            # Epley formula: weight * (1 + reps / 30.0)
            estimated_1rm = weight * (1 + reps / 30.0)
            if estimated_1rm > one_rm_by_date[d]:
                one_rm_by_date[d] = estimated_1rm
            volume_by_date[d] += weight * reps

    all_dates = sorted(one_rm_by_date.keys())
    data = [
        {
            "date": d,
            "one_rm": round(one_rm_by_date[d], 2),
            "volume": round(volume_by_date[d], 2),
        }
        for d in all_dates
    ]

    return {"exercise_id": exercise_id, "data": data}


async def get_volume_trend(
    user_id: str, date_from: datetime, date_to: datetime
) -> dict:
    """Total training volume per session date over a date range."""

    sessions = await session_repo.get_by_user_and_date_range(user_id, date_from, date_to)

    volume_by_date: dict[str, float] = defaultdict(float)

    for session in sessions:
        d = session.date.date().isoformat() if isinstance(session.date, datetime) else str(session.date)
        for s_log in session.set_logs:
            weight = s_log.weight or 0
            reps = s_log.reps or 0
            volume_by_date[d] += weight * reps

    data = [
        {"date": d, "total_volume": round(volume_by_date[d], 2)}
        for d in sorted(volume_by_date.keys())
    ]

    return {"data": data}


async def get_macros_trend(
    user_id: str, date_from: datetime, date_to: datetime
) -> dict:
    """Daily macro totals over a date range."""

    meal_logs = await meal_log_repo.get_by_user_and_date_range(user_id, date_from, date_to)

    # Group meal items by date
    items_by_date: dict[str, list] = defaultdict(list)
    for ml in meal_logs:
        d = ml.date.date().isoformat() if isinstance(ml.date, datetime) else str(ml.date)
        items_by_date[d].extend(ml.items)

    # Collect all unique food ids across all items
    all_food_ids: list[str] = []
    for items in items_by_date.values():
        for item in items:
            all_food_ids.append(str(item.food_id))

    # Fetch foods in one batch and build a lookup
    food_lookup: dict[str, object] = {}
    if all_food_ids:
        unique_ids = list(set(all_food_ids))
        foods = await food_repo.get_by_ids(unique_ids)
        for food in foods:
            food_lookup[str(food.id)] = food

    data = []
    for d in sorted(items_by_date.keys()):
        calories = 0.0
        protein = 0.0
        carbs = 0.0
        fat = 0.0
        for item in items_by_date[d]:
            food = food_lookup.get(str(item.food_id))
            if food is None:
                continue
            qty = item.qty or 0
            calories += (food.kcal or 0) * qty
            protein += (food.protein or 0) * qty
            carbs += (food.carbs or 0) * qty
            fat += (food.fat or 0) * qty
        data.append({
            "date": d,
            "calories": round(calories, 2),
            "protein": round(protein, 2),
            "carbs": round(carbs, 2),
            "fat": round(fat, 2),
        })

    return {"data": data}


async def get_body_trend(
    user_id: str, date_from: datetime, date_to: datetime
) -> dict:
    """Body weight trend over a date range."""

    metrics = await body_metrics_repo.get_by_user_and_date_range(
        user_id, date_from, date_to
    )

    data = []
    for m in metrics:
        if m.weight is None:
            continue
        d = m.date.date().isoformat() if isinstance(m.date, datetime) else str(m.date)
        data.append({"date": d, "weight": round(m.weight, 2)})

    # Sort by date
    data.sort(key=lambda x: x["date"])

    return {"data": data}
