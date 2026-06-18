from datetime import datetime
from typing import List, Optional

from app.models.body_metrics import BodyMetrics
from app.repositories import body_metrics_repo
from app.schemas.body_metrics import BodyMetricsCreate


async def list_metrics(
    user_id: str,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    skip: int = 0,
    limit: int = 20,
) -> List[BodyMetrics]:
    """List body metrics for a user with optional date filtering and pagination."""
    return await body_metrics_repo.list_by_user(
        user_id=user_id,
        date_from=date_from,
        date_to=date_to,
        skip=skip,
        limit=limit,
    )


async def create_metrics(user_id: str, data: BodyMetricsCreate) -> BodyMetrics:
    """Create a new body metrics entry for a user."""
    metrics_data = data.model_dump()
    metrics_data["user_id"] = user_id
    return await body_metrics_repo.create(metrics_data)
