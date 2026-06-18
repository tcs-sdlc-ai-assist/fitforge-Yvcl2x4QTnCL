from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import ConflictException, NotFoundException
from app.models.session import Session


async def list_by_user(
    user_id: str,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    skip: int = 0,
    limit: int = 20,
) -> List[Session]:
    """List sessions for a user with optional date range and pagination."""
    query: dict = {"user_id": user_id}
    if date_from is not None or date_to is not None:
        date_filter: dict = {}
        if date_from is not None:
            date_filter["$gte"] = date_from
        if date_to is not None:
            date_filter["$lte"] = date_to
        query["date"] = date_filter
    return await Session.find(query).skip(skip).limit(limit).to_list()


async def get_by_id(session_id: PydanticObjectId) -> Session:
    """Fetch a single session by document ID."""
    session = await Session.get(session_id)
    if session is None:
        raise NotFoundException(detail=f"Session {session_id} not found")
    return session


async def create(data: dict) -> Session:
    """Insert a new session document."""
    session = Session(**data)
    try:
        await session.insert()
    except DuplicateKeyError:
        raise ConflictException(detail="Session already exists")
    return session


async def get_by_user_and_date_range(
    user_id: str,
    date_from: datetime,
    date_to: datetime,
) -> List[Session]:
    """Fetch all sessions for a user within a date range (for progress aggregation)."""
    return await Session.find(
        Session.user_id == user_id,
        Session.date >= date_from,
        Session.date <= date_to,
    ).to_list()
