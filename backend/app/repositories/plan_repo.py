from datetime import datetime
from typing import List

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import ConflictException, NotFoundException
from app.models.plan import Plan


async def list_by_owner(
    owner_id: str,
    skip: int = 0,
    limit: int = 20,
) -> List[Plan]:
    """List plans belonging to a specific owner with pagination."""
    return await Plan.find(Plan.owner_id == owner_id).skip(skip).limit(limit).to_list()


async def get_by_id(plan_id: PydanticObjectId) -> Plan:
    """Fetch a single plan by document ID."""
    plan = await Plan.get(plan_id)
    if plan is None:
        raise NotFoundException(detail=f"Plan {plan_id} not found")
    return plan


async def create(data: dict) -> Plan:
    """Insert a new plan document."""
    plan = Plan(**data)
    try:
        await plan.insert()
    except DuplicateKeyError:
        raise ConflictException(detail="Plan already exists")
    return plan


async def update(plan_id: PydanticObjectId, data: dict) -> Plan:
    """Partially update a plan document by ID."""
    plan = await get_by_id(plan_id)
    data["updated_at"] = datetime.utcnow()
    await plan.set(data)
    return plan


async def delete(plan_id: PydanticObjectId) -> None:
    """Delete a plan document by ID."""
    plan = await get_by_id(plan_id)
    await plan.delete()
