from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Query, status

from app.core.security import get_current_user
from app.schemas import BodyMetricsCreate, BodyMetricsResponse
from app.services import body_metrics_service

router = APIRouter(prefix="/body-metrics", tags=["body-metrics"])


@router.get(
    "/",
    response_model=list[BodyMetricsResponse],
    status_code=status.HTTP_200_OK,
)
async def list_body_metrics(
    date_from: Optional[datetime] = Query(None, description="Filter metrics from this date"),
    date_to: Optional[datetime] = Query(None, description="Filter metrics up to this date"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(50, ge=1, le=100, description="Max records to return"),
    user_id: str = Depends(get_current_user),
) -> list[BodyMetricsResponse]:
    docs = await body_metrics_service.list_metrics(
        user_id=user_id,
        date_from=date_from,
        date_to=date_to,
        skip=skip,
        limit=limit,
    )
    return [
        BodyMetricsResponse(
            id=str(doc.id),
            user_id=doc.user_id,
            weight=doc.weight,
            body_fat_percentage=doc.body_fat_percentage,
            muscle_mass=doc.muscle_mass,
            bmi=doc.bmi,
            waist=doc.waist,
            chest=doc.chest,
            arms=doc.arms,
            legs=doc.legs,
            recorded_at=doc.recorded_at,
            created_at=doc.created_at,
        )
        for doc in docs
    ]


@router.post(
    "/",
    response_model=BodyMetricsResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_body_metrics(
    body: BodyMetricsCreate,
    user_id: str = Depends(get_current_user),
) -> BodyMetricsResponse:
    doc = await body_metrics_service.create_metrics(
        user_id=user_id,
        data=body,
    )
    return BodyMetricsResponse(
        id=str(doc.id),
        user_id=doc.user_id,
        weight=doc.weight,
        body_fat_percentage=doc.body_fat_percentage,
        muscle_mass=doc.muscle_mass,
        bmi=doc.bmi,
        waist=doc.waist,
        chest=doc.chest,
        arms=doc.arms,
        legs=doc.legs,
        recorded_at=doc.recorded_at,
        created_at=doc.created_at,
    )
