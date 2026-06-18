from datetime import datetime
from typing import List

from beanie import PydanticObjectId

from app.exceptions import BadRequestException, ForbiddenException, NotFoundException
from app.models.coach_client import CoachClient
from app.repositories import coach_client_repo
from app.schemas.coach_client import LinkClientRequest, UpdateStatusRequest


async def list_clients(
    coach_id: str,
    skip: int = 0,
    limit: int = 20,
) -> List[CoachClient]:
    """List all coach-client links for a coach."""
    return await coach_client_repo.list_by_coach(
        coach_id=coach_id,
        skip=skip,
        limit=limit,
    )


async def link_client(coach_id: str, data: LinkClientRequest) -> CoachClient:
    """Create a new pending coach-client link.

    ``coach_id`` comes from the authenticated JWT, not from the request body.
    """
    link_data = {
        "coach_id": coach_id,
        "client_email": data.client_email,
        "status": "pending",
    }
    return await coach_client_repo.create(link_data)


async def update_status(
    link_id: str,
    user_id: str,
    data: UpdateStatusRequest,
) -> CoachClient:
    """Update the status of a coach-client link.

    Business rules:
    - Only the client can set status to ``"active"`` (consent).
    - Either the coach or the client can set status to ``"revoked"``.
    """
    link = await coach_client_repo.get_by_id(PydanticObjectId(link_id))

    is_coach = link.coach_id == user_id
    is_client = link.client_id == user_id

    if not is_coach and not is_client:
        raise ForbiddenException(detail="You are not part of this coach-client link")

    new_status = data.status

    if new_status == "active" and not is_client:
        raise ForbiddenException(detail="Only the client can consent to an active link")

    if new_status == "revoked" and not (is_coach or is_client):
        raise ForbiddenException(detail="Only the coach or client can revoke a link")

    return await coach_client_repo.update_status(
        link_id=PydanticObjectId(link_id),
        status=new_status,
    )


async def check_consent(coach_id: str, client_id: str) -> bool:
    """Check whether an active link exists between a coach and client."""
    return await coach_client_repo.check_active_link(
        coach_id=coach_id,
        client_id=client_id,
    )
