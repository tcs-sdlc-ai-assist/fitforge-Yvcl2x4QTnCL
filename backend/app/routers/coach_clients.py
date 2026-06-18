from fastapi import APIRouter, Depends, Query, status

from app.core.security import get_current_user
from app.schemas import LinkClientRequest, LinkClientResponse, UpdateStatusRequest
from app.services import coach_client_service

router = APIRouter(prefix="/coach", tags=["coach"])


@router.get(
    "/clients",
    response_model=list[LinkClientResponse],
    status_code=status.HTTP_200_OK,
)
async def list_clients(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(50, ge=1, le=100, description="Max records to return"),
    user_id: str = Depends(get_current_user),
) -> list[LinkClientResponse]:
    docs = await coach_client_service.list_clients(
        coach_id=user_id,
        skip=skip,
        limit=limit,
    )
    return [
        LinkClientResponse(
            id=str(doc.id),
            coach_id=doc.coach_id,
            client_id=doc.client_id,
            status=doc.status,
            created_at=doc.created_at,
            updated_at=doc.updated_at,
        )
        for doc in docs
    ]


@router.post(
    "/clients/link",
    response_model=LinkClientResponse,
    status_code=status.HTTP_201_CREATED,
)
async def link_client(
    body: LinkClientRequest,
    user_id: str = Depends(get_current_user),
) -> LinkClientResponse:
    doc = await coach_client_service.link_client(
        coach_id=user_id,
        data=body,
    )
    return LinkClientResponse(
        id=str(doc.id),
        coach_id=doc.coach_id,
        client_id=doc.client_id,
        status=doc.status,
        created_at=doc.created_at,
        updated_at=doc.updated_at,
    )


@router.patch(
    "/clients/{link_id}/status",
    response_model=LinkClientResponse,
    status_code=status.HTTP_200_OK,
)
async def update_client_status(
    link_id: str,
    body: UpdateStatusRequest,
    user_id: str = Depends(get_current_user),
) -> LinkClientResponse:
    doc = await coach_client_service.update_status(
        coach_id=user_id,
        link_id=link_id,
        data=body,
    )
    return LinkClientResponse(
        id=str(doc.id),
        coach_id=doc.coach_id,
        client_id=doc.client_id,
        status=doc.status,
        created_at=doc.created_at,
        updated_at=doc.updated_at,
    )
