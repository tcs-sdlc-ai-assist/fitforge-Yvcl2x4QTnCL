import logging
from contextlib import asynccontextmanager
from typing import AsyncIterator, Dict

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import close_db, init_db
from app.exceptions import register_exception_handlers
from app.routers.adherence import router as adherence_router
from app.routers.auth import router as auth_router
from app.routers.body_metrics import router as body_metrics_router
from app.routers.coach_clients import router as coach_clients_router
from app.routers.compliance import router as compliance_router
from app.routers.exercises import router as exercises_router
from app.routers.foods import router as foods_router
from app.routers.goals import router as goals_router
from app.routers.health import router as health_router
from app.routers.meals import router as meals_router
from app.routers.plan_assignments import router as plan_assignments_router
from app.routers.plans import router as plans_router
from app.routers.progress import router as progress_router
from app.routers.progress_photos import router as progress_photos_router
from app.routers.sessions import router as sessions_router

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Application lifespan: initialise and tear down the database connection."""
    logger.info("Starting up FitForge API …")
    await init_db()
    yield
    logger.info("Shutting down FitForge API …")
    await close_db()


app = FastAPI(
    title="FitForge API",
    version="1.0.0",
    description="Fitness tracking and coaching platform API",
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# CORS
# ---------------------------------------------------------------------------
settings = get_settings()

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Exception handlers
# ---------------------------------------------------------------------------
register_exception_handlers(app)

# ---------------------------------------------------------------------------
# Routers – all mounted under /api/v1
# ---------------------------------------------------------------------------
app.include_router(auth_router, prefix="/api/v1/auth")
app.include_router(exercises_router, prefix="/api/v1")
app.include_router(plans_router, prefix="/api/v1")
app.include_router(sessions_router, prefix="/api/v1")
app.include_router(meals_router, prefix="/api/v1")
app.include_router(foods_router, prefix="/api/v1")
app.include_router(body_metrics_router, prefix="/api/v1")
app.include_router(progress_photos_router, prefix="/api/v1")
app.include_router(goals_router, prefix="/api/v1")
app.include_router(coach_clients_router, prefix="/api/v1")
app.include_router(plan_assignments_router, prefix="/api/v1")
app.include_router(adherence_router, prefix="/api/v1")
app.include_router(progress_router, prefix="/api/v1")
app.include_router(compliance_router, prefix="/api/v1")
app.include_router(health_router, prefix="/api/v1")


# ---------------------------------------------------------------------------
# Root endpoint
# ---------------------------------------------------------------------------
@app.get("/", response_model=Dict[str, str], status_code=200)
async def root() -> Dict[str, str]:
    """Root endpoint returning API info."""
    return {"message": "FitForge API", "docs": "/docs"}
