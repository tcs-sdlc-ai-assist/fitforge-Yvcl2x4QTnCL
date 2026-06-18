"""Standalone seed script for FitForge.

Populates the database with common exercises and foods so the app is
immediately usable after a fresh deployment.

Usage:
    python -m app.seed
"""

import asyncio
import logging
from typing import List

from app.database import close_db, init_db
from app.models.exercise import Exercise
from app.models.food import Food

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Seed data
# ---------------------------------------------------------------------------

EXERCISES: List[dict] = [
    {"name": "Bench Press", "muscle_group": "Chest", "equipment": "Barbell"},
    {"name": "Squat", "muscle_group": "Quadriceps", "equipment": "Barbell"},
    {"name": "Deadlift", "muscle_group": "Back", "equipment": "Barbell"},
    {"name": "Overhead Press", "muscle_group": "Shoulders", "equipment": "Barbell"},
    {"name": "Barbell Row", "muscle_group": "Back", "equipment": "Barbell"},
    {"name": "Pull-Up", "muscle_group": "Back", "equipment": "Bodyweight"},
    {"name": "Dumbbell Curl", "muscle_group": "Biceps", "equipment": "Dumbbell"},
    {"name": "Tricep Pushdown", "muscle_group": "Triceps", "equipment": "Cable"},
    {"name": "Leg Press", "muscle_group": "Quadriceps", "equipment": "Machine"},
    {"name": "Lunges", "muscle_group": "Quadriceps", "equipment": "Bodyweight"},
    {"name": "Lat Pulldown", "muscle_group": "Back", "equipment": "Cable"},
    {"name": "Cable Fly", "muscle_group": "Chest", "equipment": "Cable"},
    {"name": "Face Pull", "muscle_group": "Shoulders", "equipment": "Cable"},
    {"name": "Plank", "muscle_group": "Core", "equipment": "Bodyweight"},
    {"name": "Crunches", "muscle_group": "Core", "equipment": "Bodyweight"},
    {"name": "Leg Raise", "muscle_group": "Core", "equipment": "Bodyweight"},
    {"name": "Calf Raise", "muscle_group": "Calves", "equipment": "Machine"},
    {"name": "Hip Thrust", "muscle_group": "Glutes", "equipment": "Barbell"},
    {"name": "Dumbbell Shoulder Press", "muscle_group": "Shoulders", "equipment": "Dumbbell"},
    {"name": "Hammer Curl", "muscle_group": "Biceps", "equipment": "Dumbbell"},
]

FOODS: List[dict] = [
    {"name": "Chicken Breast", "kcal": 165.0, "protein": 31.0, "carbs": 0.0, "fat": 3.6, "serving": "100g"},
    {"name": "Brown Rice", "kcal": 216.0, "protein": 5.0, "carbs": 45.0, "fat": 1.8, "serving": "1 cup cooked"},
    {"name": "Broccoli", "kcal": 55.0, "protein": 3.7, "carbs": 11.0, "fat": 0.6, "serving": "1 cup"},
    {"name": "Salmon", "kcal": 208.0, "protein": 20.0, "carbs": 0.0, "fat": 13.0, "serving": "100g"},
    {"name": "Sweet Potato", "kcal": 103.0, "protein": 2.0, "carbs": 24.0, "fat": 0.1, "serving": "1 medium"},
    {"name": "Eggs", "kcal": 155.0, "protein": 13.0, "carbs": 1.1, "fat": 11.0, "serving": "2 large"},
    {"name": "Oats", "kcal": 154.0, "protein": 5.0, "carbs": 27.0, "fat": 2.6, "serving": "1/2 cup dry"},
    {"name": "Banana", "kcal": 105.0, "protein": 1.3, "carbs": 27.0, "fat": 0.4, "serving": "1 medium"},
    {"name": "Almonds", "kcal": 164.0, "protein": 6.0, "carbs": 6.0, "fat": 14.0, "serving": "1 oz (28g)"},
    {"name": "Greek Yogurt", "kcal": 100.0, "protein": 17.0, "carbs": 6.0, "fat": 0.7, "serving": "170g"},
    {"name": "Avocado", "kcal": 240.0, "protein": 3.0, "carbs": 13.0, "fat": 22.0, "serving": "1 medium"},
    {"name": "Whole Wheat Bread", "kcal": 69.0, "protein": 3.6, "carbs": 12.0, "fat": 1.1, "serving": "1 slice"},
    {"name": "Olive Oil", "kcal": 119.0, "protein": 0.0, "carbs": 0.0, "fat": 14.0, "serving": "1 tbsp"},
    {"name": "Milk", "kcal": 149.0, "protein": 8.0, "carbs": 12.0, "fat": 8.0, "serving": "1 cup"},
    {"name": "Whey Protein", "kcal": 120.0, "protein": 24.0, "carbs": 3.0, "fat": 1.5, "serving": "1 scoop (30g)"},
]


async def seed() -> None:
    """Seed the database with default exercises and foods.

    The function is idempotent: it only inserts data when the respective
    collection is empty.
    """
    await init_db()

    try:
        # ---- Exercises ----
        existing_exercises = await Exercise.count()
        if existing_exercises == 0:
            exercise_docs = [Exercise(**data) for data in EXERCISES]
            await Exercise.insert_many(exercise_docs)
            logger.info("Seeded %d exercises.", len(exercise_docs))
        else:
            logger.info(
                "Exercises collection already has %d document(s) — skipping.",
                existing_exercises,
            )

        # ---- Foods ----
        existing_foods = await Food.count()
        if existing_foods == 0:
            food_docs = [Food(**data) for data in FOODS]
            await Food.insert_many(food_docs)
            logger.info("Seeded %d foods.", len(food_docs))
        else:
            logger.info(
                "Foods collection already has %d document(s) — skipping.",
                existing_foods,
            )

    finally:
        await close_db()

    logger.info("Seed complete.")


if __name__ == "__main__":
    asyncio.run(seed())
