from typing import List, Type

from beanie import Document

from app.models.body_metrics import BodyMetrics
from app.models.coach_client import CoachClient
from app.models.exercise import Exercise
from app.models.food import Food
from app.models.goal import Goal
from app.models.meal_log import MealItem, MealLog
from app.models.plan import Plan, PlanDay, PlanExercise
from app.models.plan_assignment import PlanAssignment
from app.models.progress_photo import ProgressPhoto
from app.models.session import Session, SetLog
from app.models.user import User

__all__ = [
    "BodyMetrics",
    "CoachClient",
    "Exercise",
    "Food",
    "Goal",
    "MealItem",
    "MealLog",
    "Plan",
    "PlanAssignment",
    "PlanDay",
    "PlanExercise",
    "ProgressPhoto",
    "Session",
    "SetLog",
    "User",
    "get_all_models",
]


def get_all_models() -> List[Type[Document]]:
    """Return all Beanie Document classes for database initialisation."""
    return [
        BodyMetrics,
        CoachClient,
        Exercise,
        Food,
        Goal,
        MealLog,
        Plan,
        PlanAssignment,
        ProgressPhoto,
        Session,
        User,
    ]
