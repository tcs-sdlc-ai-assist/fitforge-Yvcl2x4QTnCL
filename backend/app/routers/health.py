from typing import Dict

from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get(
    "/health",
    response_model=Dict[str, str],
    status_code=200,
)
async def health_check() -> Dict[str, str]:
    return {"status": "ok"}
