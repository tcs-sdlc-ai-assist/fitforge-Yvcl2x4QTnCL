from app.schemas.adherence import AdherenceResponse
from app.schemas.body_metrics import BodyMetricsCreate, BodyMetricsResponse
from app.schemas.coach_client import (
    LinkClientRequest,
    LinkClientResponse,
    UpdateStatusRequest,
)
from app.schemas.common import MessageResponse, PaginatedResponse
from app.schemas.exercise import ExerciseCreate, ExerciseResponse, ExerciseUpdate
from app.schemas.food import FoodResponse
from app.schemas.goal import GoalCreate, GoalResponse, GoalUpdate
from app.schemas.meal_log import MealItemInput, MealLogCreate, MealLogResponse
from app.schemas.plan import (
    PlanCreate,
    PlanDayInput,
    PlanDayResponse,
    PlanExerciseInput,
    PlanExerciseResponse,
    PlanResponse,
    PlanUpdate,
)
from app.schemas.plan_assignment import AssignPlanRequest, AssignPlanResponse
from app.schemas.progress import (
    BodyTrendPoint,
    BodyTrendResponse,
    MacrosTrendPoint,
    MacrosTrendResponse,
    StrengthTrendPoint,
    StrengthTrendResponse,
    VolumeTrendPoint,
    VolumeTrendResponse,
)
from app.schemas.progress_photo import (
    ProgressPhotoCreate,
    ProgressPhotoResponse,
    UploadUrlResponse,
)
from app.schemas.session import (
    SessionCreate,
    SessionResponse,
    SetLogInput,
    SetLogResponse,
)
from app.schemas.user import LoginRequest, TokenResponse, UserCreate, UserResponse

__all__ = [
    "AdherenceResponse",
    "AssignPlanRequest",
    "AssignPlanResponse",
    "BodyMetricsCreate",
    "BodyMetricsResponse",
    "BodyTrendPoint",
    "BodyTrendResponse",
    "ExerciseCreate",
    "ExerciseResponse",
    "ExerciseUpdate",
    "FoodResponse",
    "GoalCreate",
    "GoalResponse",
    "GoalUpdate",
    "LinkClientRequest",
    "LinkClientResponse",
    "LoginRequest",
    "MacrosTrendPoint",
    "MacrosTrendResponse",
    "MealItemInput",
    "MealLogCreate",
    "MealLogResponse",
    "MessageResponse",
    "PaginatedResponse",
    "PlanCreate",
    "PlanDayInput",
    "PlanDayResponse",
    "PlanExerciseInput",
    "PlanExerciseResponse",
    "PlanResponse",
    "PlanUpdate",
    "ProgressPhotoCreate",
    "ProgressPhotoResponse",
    "SessionCreate",
    "SessionResponse",
    "SetLogInput",
    "SetLogResponse",
    "StrengthTrendPoint",
    "StrengthTrendResponse",
    "TokenResponse",
    "UpdateStatusRequest",
    "UploadUrlResponse",
    "UserCreate",
    "UserResponse",
    "VolumeTrendPoint",
    "VolumeTrendResponse",
]
