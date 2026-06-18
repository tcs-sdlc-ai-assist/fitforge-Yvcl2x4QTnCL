from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import ConflictException, NotFoundException
from app.models.plan_assignment import PlanAssignment


async def list_by_client(
    client_id: str,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 20,
) -> List[PlanAssignment]:
    """List plan assignments for a client with optional status filter and pagination."""
    query: dict = {"client_id": client_id}
    if status is not None:
        query["status"] = status
    return await PlanAssignment.find(query).skip(skip).limit(limit).to_list()


async def get_by_id(assignment_id: PydanticObjectId) -> PlanAssignment:
    """Fetch a single plan assignment by document ID."""
    assignment = await PlanAssignment.get(assignment_id)
    if assignment is None:
        raise NotFoundException(detail=f"PlanAssignment {assignment_id} not found")
    return assignment


async def create(data: dict) -> PlanAssignment:
    """Insert a new plan assignment document."""
    assignment = PlanAssignment(**data)
    try:
        await assignment.insert()
    except DuplicateKeyError:
        raise ConflictException(detail="Plan assignment already exists")
    return assignment


async def update_status(assignment_id: PydanticObjectId, status: str) -> PlanAssignment:
    """Update the status of a plan assignment."""
    assignment = await get_by_id(assignment_id)
    await assignment.set({
        "status": status,
        "updated_at": datetime.utcnow(),
    })
    return assignment
