from app.models import (
    Session,
    MealLog,
    BodyMetrics,
    ProgressPhoto,
    Goal,
    Plan,
    Exercise,
)


async def export_user_data(user_id: str) -> dict:
    """Collect and return all data belonging to a user for data-portability export."""

    sessions = await Session.find(Session.user_id == user_id).to_list()
    meal_logs = await MealLog.find(MealLog.user_id == user_id).to_list()
    body_metrics = await BodyMetrics.find(BodyMetrics.user_id == user_id).to_list()
    progress_photos = await ProgressPhoto.find(ProgressPhoto.user_id == user_id).to_list()
    goals = await Goal.find(Goal.user_id == user_id).to_list()
    plans = await Plan.find(Plan.owner_id == user_id).to_list()
    exercises = await Exercise.find(Exercise.owner_id == user_id).to_list()

    return {
        "user_id": user_id,
        "sessions": [doc.model_dump(mode="json") for doc in sessions],
        "meal_logs": [doc.model_dump(mode="json") for doc in meal_logs],
        "body_metrics": [doc.model_dump(mode="json") for doc in body_metrics],
        "progress_photos": [doc.model_dump(mode="json") for doc in progress_photos],
        "goals": [doc.model_dump(mode="json") for doc in goals],
        "plans": [doc.model_dump(mode="json") for doc in plans],
        "exercises": [doc.model_dump(mode="json") for doc in exercises],
    }
