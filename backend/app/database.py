import logging
from typing import List, Type

from beanie import Document, init_beanie
from motor.motor_asyncio import AsyncIOMotorClient

from app.config import get_settings

logger = logging.getLogger(__name__)

_client: AsyncIOMotorClient | None = None


def _get_document_models() -> List[Type[Document]]:
    """Import and return all Beanie Document models.

    Models are imported inside this function to avoid circular imports
    at module load time. Each model module must be importable from
    ``app.models``.
    """
    from app.models import get_all_models  # noqa: WPS433

    return get_all_models()


async def init_db() -> None:
    """Create the Motor client and initialise Beanie with all document models."""
    global _client  # noqa: WPS420

    settings = get_settings()

    if not settings.MONGODB_URI:
        raise RuntimeError(
            "MONGODB_URI is not set. Provide it via environment variable or .env file."
        )

    _client = AsyncIOMotorClient(settings.MONGODB_URI)
    database = _client.get_default_database()

    document_models = _get_document_models()

    await init_beanie(database=database, document_models=document_models)
    logger.info("Beanie initialised with %d document model(s).", len(document_models))


async def close_db() -> None:
    """Close the Motor client connection pool."""
    global _client  # noqa: WPS420

    if _client is not None:
        _client.close()
        _client = None
        logger.info("MongoDB connection closed.")


def get_client() -> AsyncIOMotorClient:
    """Return the active Motor client (for use in transactions, etc.)."""
    if _client is None:
        raise RuntimeError(
            "Database client is not initialised. Call init_db() first."
        )
    return _client
