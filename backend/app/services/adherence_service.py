from datetime import datetime, timedelta, timezone

from app.repositories import coach_client_repo, session_repo, meal_log_repo
from app.exceptions import ForbiddenException


async def get_adherence(coach_id: str, client_id: str) -> dict:
    """Compute 30-day adherence metrics for a coached client."""

    has_link = await coach_client_repo.check_active_link(coach_id, client_id)
    if not has_link:
        raise ForbiddenException("No active coaching relationship with this client")

    now = datetime.now(timezone.utc)
    date_to = now
    date_from = now - timedelta(days=30)

    sessions = await session_repo.get_by_user_and_date_range(
        client_id, date_from, date_to
    )
    meal_logs = await meal_log_repo.get_by_user_and_date_range(
        client_id, date_from, date_to
    )

    # Workout completion rate: unique session dates / 30, capped at 1.0
    session_dates = {s.date.date() if isinstance(s.date, datetime) else s.date for s in sessions}
    workout_completion_rate = min(len(session_dates) / 30, 1.0)

    # Nutrition logging rate: unique meal-log dates / 30, capped at 1.0
    meal_dates = {m.date.date() if isinstance(m.date, datetime) else m.date for m in meal_logs}
    nutrition_logging_rate = min(len(meal_dates) / 30, 1.0)

    # Streak: consecutive days going backwards from today with either a session or meal_log
    all_active_dates = session_dates | meal_dates
    streak = 0
    check_date = now.date()
    while check_date in all_active_dates:
        streak += 1
        check_date -= timedelta(days=1)

    return {
        "client_id": client_id,
        "workout_completion_rate": round(workout_completion_rate, 4),
        "nutrition_logging_rate": round(nutrition_logging_rate, 4),
        "streak": streak,
    }
