from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import ConflictException, NotFoundException
from app.models.coach_client import CoachClient


async def list_by_coach(
    coach_id: str,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 20,
) -> List[CoachClient]:
    """List coach-client links for a coach with optional status filter and pagination."""
    query: dict = {"coach_id": coach_id}
    if status is not None:
        query["status"] = status
    return await CoachClient.find(query).skip(skip).limit(limit).to_list()


async def get_by_id(link_id: PydanticObjectId) -> CoachClient:
    """Fetch a single coach-client link by document ID."""
    link = await CoachClient.get(link_id)
    if link is None:
        raise NotFoundException(detail=f"CoachClient link {link_id} not found")
    return link


async def get_link(coach_id: str, client_id: str) -> Optional[CoachClient]:
    """Fetch the link between a specific coach and client. Returns None if not found."""
    return await CoachClient.find_one(
        CoachClient.coach_id == coach_id,
        CoachClient.client_id == client_id,
    )


async def create(data: dict) -> CoachClient:
    """Insert a new coach-client link document."""
    link = CoachClient(**data)
    try:
        await link.insert()
    except DuplicateKeyError:
        raise ConflictException(detail="Coach-client link already exists")
    return link


async def update_status(link_id: PydanticObjectId, status: str) -> CoachClient:
    """Update the status of a coach-client link."""
    link = await get_by_id(link_id)
    await link.set({
        "status": status,
        "updated_at": datetime.utcnow(),
    })
    return link


async def check_active_link(coach_id: str, client_id: str) -> bool:
    """Check whether an active link exists between a coach and client."""
    link = await CoachClient.find_one(
        CoachClient.coach_id == coach_id,
        CoachClient.client_id == client_id,
        CoachClient.status == "active",
    )
    return link is not None
