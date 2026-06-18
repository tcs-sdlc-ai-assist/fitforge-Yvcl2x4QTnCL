from fastapi import APIRouter, HTTPException, Query, status

from app.schemas import FoodResponse
from app.services import food_service

router = APIRouter(prefix="/foods", tags=["foods"])


@router.get(
    "/search",
    response_model=list[FoodResponse],
    status_code=status.HTTP_200_OK,
)
async def search_foods(
    q: str = Query(..., min_length=1, description="Search query string"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Max records to return"),
) -> list[FoodResponse]:
    try:
        foods = await food_service.search_foods(query=q, skip=skip, limit=limit)
        return foods
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to search foods.",
        ) from exc
