import boto3
from botocore.config import Config as BotoConfig

from app.config import Settings, get_settings


class S3Client:
    """Thin wrapper around boto3 S3 for generating pre-signed URLs."""

    def __init__(self, settings: Settings) -> None:
        self._bucket = settings.S3_BUCKET
        self._client = boto3.client(
            "s3",
            region_name=settings.S3_REGION,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID or None,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY or None,
            config=BotoConfig(signature_version="s3v4"),
        )

    def generate_upload_url(
        self,
        key: str,
        content_type: str,
        expires: int = 3600,
    ) -> str:
        """Generate a pre-signed URL for uploading an object to S3."""
        url: str = self._client.generate_presigned_url(
            ClientMethod="put_object",
            Params={
                "Bucket": self._bucket,
                "Key": key,
                "ContentType": content_type,
            },
            ExpiresIn=expires,
        )
        return url

    def generate_download_url(self, key: str, expires: int = 3600) -> str:
        """Generate a pre-signed URL for downloading an object from S3."""
        url: str = self._client.generate_presigned_url(
            ClientMethod="get_object",
            Params={
                "Bucket": self._bucket,
                "Key": key,
            },
            ExpiresIn=expires,
        )
        return url


_s3_client: S3Client | None = None


def get_s3_client() -> S3Client:
    """FastAPI dependency that returns a singleton S3Client instance."""
    global _s3_client  # noqa: WPS420

    if _s3_client is None:
        _s3_client = S3Client(get_settings())
    return _s3_client
