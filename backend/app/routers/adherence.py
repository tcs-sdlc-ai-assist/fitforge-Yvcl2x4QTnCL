from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.schemas import AdherenceResponse
from app.services import adherence_service

router = APIRouter(prefix="/coach", tags=["coach"])


@router.get(
    "/clients/{client_id}/adherence",
    response_model=AdherenceResponse,
    status_code=200,
)
async def get_adherence(
    client_id: str,
    user_id: Annotated[str, Depends(get_current_user)],
) -> AdherenceResponse:
    result = await adherence_service.get_adherence(
        coach_id=user_id,
        client_id=client_id,
    )
    return result
