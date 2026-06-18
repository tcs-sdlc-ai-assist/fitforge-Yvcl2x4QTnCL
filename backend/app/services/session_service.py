from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId

from app.models.session import Session, SetLog
from app.repositories import session_repo
from app.schemas.session import SessionCreate


async def list_sessions(
    user_id: str,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    skip: int = 0,
    limit: int = 20,
) -> List[Session]:
    """List workout sessions for a user with optional date range."""
    return await session_repo.list_by_user(
        user_id=user_id,
        date_from=date_from,
        date_to=date_to,
        skip=skip,
        limit=limit,
    )


async def get_session(session_id: str) -> Session:
    """Fetch a single session by its ID."""
    return await session_repo.get_by_id(PydanticObjectId(session_id))


async def create_session(user_id: str, data: SessionCreate) -> Session:
    """Create a new workout session and compute total volume."""
    set_logs = [
        SetLog(
            exercise_id=log.exercise_id,
            weight=log.weight,
            reps=log.reps,
            rpe=log.rpe,
        )
        for log in data.set_logs
    ]

    total_volume = sum(log.weight * log.reps for log in set_logs)

    session_data = {
        "user_id": user_id,
        "plan_day_ref": data.plan_day_ref,
        "date": data.date,
        "set_logs": [s.model_dump() for s in set_logs],
        "notes": data.notes,
    }

    session = await session_repo.create(session_data)
    return session
