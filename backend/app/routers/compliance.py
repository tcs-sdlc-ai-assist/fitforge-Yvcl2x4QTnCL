from typing import Annotated, Dict

from fastapi import APIRouter, Depends

from app.core.security import get_current_user
from app.schemas import MessageResponse
from app.services import delete_service, export_service

router = APIRouter(prefix="/compliance", tags=["compliance"])


@router.post(
    "/export",
    response_model=Dict,
    status_code=200,
)
async def export_user_data(
    user_id: Annotated[str, Depends(get_current_user)],
) -> Dict:
    result = await export_service.export_user_data(user_id=user_id)
    return result


@router.post(
    "/delete",
    response_model=MessageResponse,
    status_code=200,
)
async def delete_user_data(
    user_id: Annotated[str, Depends(get_current_user)],
) -> MessageResponse:
    await delete_service.delete_user_data(user_id=user_id)
    return MessageResponse(message="All data deleted")
