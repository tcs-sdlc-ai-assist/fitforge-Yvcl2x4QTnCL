import hashlib

from fastapi import APIRouter, status
from pydantic import BaseModel, EmailStr

from app.core.security import create_access_token

router = APIRouter()


# ---------------------------------------------------------------------------
# Inline request / response schemas (will migrate to app.schemas later)
# ---------------------------------------------------------------------------

class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "member"


class SignupResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
)
async def login(body: LoginRequest) -> TokenResponse:
    """Authenticate a user and return a signed JWT.

    **Dev mode:** accepts any email + password combination, derives a
    deterministic ``user_id`` from the email hash, and returns a real
    signed token.
    """
    user_id = hashlib.sha256(body.email.lower().encode()).hexdigest()[:24]

    access_token = create_access_token(data={"sub": user_id})

    return TokenResponse(access_token=access_token)


@router.post(
    "/signup",
    response_model=SignupResponse,
    status_code=status.HTTP_201_CREATED,
)
async def signup(body: UserCreate) -> SignupResponse:
    """Register a new user.

    **Dev mode:** creates a deterministic id from the email and echoes
    the user data back.  A real implementation would persist to the
    database and hash the password.
    """
    user_id = hashlib.sha256(body.email.lower().encode()).hexdigest()[:24]

    return SignupResponse(
        id=user_id,
        email=body.email,
        name=body.name,
        role=body.role,
    )
