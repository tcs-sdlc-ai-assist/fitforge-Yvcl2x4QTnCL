from datetime import datetime
from typing import Optional

from beanie import PydanticObjectId
from pymongo.errors import DuplicateKeyError

from app.exceptions import ConflictException, NotFoundException
from app.models.user import User


async def get_by_id(user_id: PydanticObjectId) -> User:
    """Fetch a single user by document ID."""
    user = await User.get(user_id)
    if user is None:
        raise NotFoundException(detail=f"User {user_id} not found")
    return user


async def get_by_email(email: str) -> Optional[User]:
    """Fetch a user by email address. Returns None if not found."""
    return await User.find_one(User.email == email)


async def create(user_data: dict) -> User:
    """Insert a new user document."""
    user = User(**user_data)
    try:
        await user.insert()
    except DuplicateKeyError:
        raise ConflictException(detail="A user with this email already exists")
    return user


async def update(user_id: PydanticObjectId, data: dict) -> User:
    """Partially update a user document by ID."""
    user = await get_by_id(user_id)
    data["updated_at"] = datetime.utcnow()
    await user.set(data)
    return user
