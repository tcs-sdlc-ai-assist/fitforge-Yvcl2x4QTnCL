from fastapi import APIRouter, Depends, status

from app.core.security import get_current_user
from app.schemas import ProgressPhotoCreate, ProgressPhotoResponse
from app.services import progress_photo_service

router = APIRouter(prefix="/progress-photos", tags=["progress-photos"])


@router.get(
    "/",
    response_model=list[ProgressPhotoResponse],
    status_code=status.HTTP_200_OK,
)
async def list_photos(
    user_id: str = Depends(get_current_user),
) -> list[ProgressPhotoResponse]:
    docs = await progress_photo_service.list_photos(user_id=user_id)
    return [
        ProgressPhotoResponse(
            id=str(doc.id),
            user_id=doc.user_id,
            photo_url=doc.photo_url,
            caption=doc.caption,
            taken_at=doc.taken_at,
            created_at=doc.created_at,
        )
        for doc in docs
    ]


@router.post(
    "/",
    status_code=status.HTTP_201_CREATED,
)
async def create_photo(
    body: ProgressPhotoCreate,
    user_id: str = Depends(get_current_user),
) -> dict:
    result = await progress_photo_service.create_photo(
        user_id=user_id,
        data=body,
    )
    if isinstance(result, tuple):
        upload_url, photo_doc = result
    else:
        upload_url = result.get("upload_url", "")
        photo_doc = result.get("photo")

    photo_response = ProgressPhotoResponse(
        id=str(photo_doc.id),
        user_id=photo_doc.user_id,
        photo_url=photo_doc.photo_url,
        caption=photo_doc.caption,
        taken_at=photo_doc.taken_at,
        created_at=photo_doc.created_at,
    )
    return {
        "upload_url": upload_url,
        "photo": photo_response.model_dump(),
    }
