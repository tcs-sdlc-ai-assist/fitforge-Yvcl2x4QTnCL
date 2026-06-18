from datetime import datetime
from typing import List, Optional

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import ConflictException, NotFoundException
from app.models.body_metrics import BodyMetrics


async def list_by_user(
    user_id: str,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    skip: int = 0,
    limit: int = 20,
) -> List[BodyMetrics]:
    """List body metrics for a user with optional date range and pagination."""
    query: dict = {"user_id": user_id}
    if date_from is not None or date_to is not None:
        date_filter: dict = {}
        if date_from is not None:
            date_filter["$gte"] = date_from
        if date_to is not None:
            date_filter["$lte"] = date_to
        query["date"] = date_filter
    return await BodyMetrics.find(query).skip(skip).limit(limit).to_list()


async def get_by_id(metrics_id: PydanticObjectId) -> BodyMetrics:
    """Fetch a single body metrics entry by document ID."""
    metrics = await BodyMetrics.get(metrics_id)
    if metrics is None:
        raise NotFoundException(detail=f"BodyMetrics {metrics_id} not found")
    return metrics


async def create(data: dict) -> BodyMetrics:
    """Insert a new body metrics document."""
    metrics = BodyMetrics(**data)
    try:
        await metrics.insert()
    except DuplicateKeyError:
        raise ConflictException(detail="Body metrics entry already exists")
    return metrics


async def get_by_user_and_date_range(
    user_id: str,
    date_from: datetime,
    date_to: datetime,
) -> List[BodyMetrics]:
    """Fetch all body metrics for a user within a date range (for progress)."""
    return await BodyMetrics.find(
        BodyMetrics.user_id == user_id,
        BodyMetrics.date >= date_from,
        BodyMetrics.date <= date_to,
    ).to_list()
