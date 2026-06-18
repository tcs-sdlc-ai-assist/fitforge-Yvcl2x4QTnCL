from beanie import PydanticObjectId

from app.models import (
    Session,
    MealLog,
    BodyMetrics,
    ProgressPhoto,
    Goal,
    Plan,
    Exercise,
    User,
    CoachClient,
    PlanAssignment,
)


async def delete_user_data(user_id: str) -> None:
    """Permanently delete all data belonging to a user across every collection."""

    # Training data
    await Session.find(Session.user_id == user_id).delete()
    await MealLog.find(MealLog.user_id == user_id).delete()
    await BodyMetrics.find(BodyMetrics.user_id == user_id).delete()
    await ProgressPhoto.find(ProgressPhoto.user_id == user_id).delete()

    # Goals and plans
    await Goal.find(Goal.user_id == user_id).delete()
    await Plan.find(Plan.owner_id == user_id).delete()

    # Custom exercises only
    await Exercise.find(
        Exercise.owner_id == user_id, Exercise.is_custom == True  # noqa: E712
    ).delete()

    # Coaching relationships (both sides)
    await CoachClient.find(
        (CoachClient.coach_id == user_id) | (CoachClient.client_id == user_id)
    ).delete()

    # Plan assignments (both sides)
    await PlanAssignment.find(
        (PlanAssignment.coach_id == user_id) | (PlanAssignment.client_id == user_id)
    ).delete()

    # Finally, remove the user document itself
    obj_id = PydanticObjectId(user_id)
    await User.find(User.id == obj_id).delete()
