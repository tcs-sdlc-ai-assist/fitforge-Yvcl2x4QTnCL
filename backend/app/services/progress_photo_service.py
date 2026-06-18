from datetime import datetime
from typing import Any, Dict, List
from uuid import uuid4

from app.core.s3_client import S3Client, get_s3_client
from app.models.progress_photo import ProgressPhoto
from app.schemas.progress_photo import ProgressPhotoCreate


async def list_photos(user_id: str) -> List[ProgressPhoto]:
    """List all progress photos for a user, sorted by date descending."""
    return await ProgressPhoto.find(
        ProgressPhoto.user_id == user_id,
    ).sort(-ProgressPhoto.date).to_list()


async def create_photo(
    user_id: str,
    data: ProgressPhotoCreate,
) -> Dict[str, Any]:
    """Create a progress photo record and generate a pre-signed upload URL.

    Returns a dict with ``upload_url`` and the saved ``photo`` document.
    """
    storage_ref = f"photos/{user_id}/{uuid4()}.jpg"

    s3: S3Client = get_s3_client()
    upload_url = s3.generate_upload_url(key=storage_ref, content_type="image/jpeg")
    download_url = s3.generate_download_url(key=storage_ref)

    photo = ProgressPhoto(
        user_id=user_id,
        date=data.date,
        photo_url=download_url,
        storage_ref=storage_ref,
        notes=data.notes,
    )
    await photo.insert()

    return {
        "upload_url": upload_url,
        "photo": photo,
    }
