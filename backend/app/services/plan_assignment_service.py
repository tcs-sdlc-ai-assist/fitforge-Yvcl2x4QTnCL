from datetime import datetime
from typing import List

from app.exceptions import ForbiddenException
from app.models.plan_assignment import PlanAssignment
from app.repositories import coach_client_repo, plan_assignment_repo
from app.schemas.plan_assignment import AssignPlanRequest


async def list_assignments(
    client_id: str,
    skip: int = 0,
    limit: int = 20,
) -> List[PlanAssignment]:
    """List plan assignments for a client with pagination."""
    return await plan_assignment_repo.list_by_client(
        client_id=client_id,
        skip=skip,
        limit=limit,
    )


async def assign_plan(coach_id: str, data: AssignPlanRequest) -> PlanAssignment:
    """Assign a plan to a client.

    Verifies that an active coach-client link exists before creating the
    assignment. Raises ``ForbiddenException`` if no active consent link is found.
    """
    has_consent = await coach_client_repo.check_active_link(
        coach_id=coach_id,
        client_id=data.client_id,
    )
    if not has_consent:
        raise ForbiddenException(
            detail="No active coach-client link exists. Client consent is required.",
        )

    assignment_data = {
        "coach_id": coach_id,
        "client_id": data.client_id,
        "plan_id": data.plan_id,
        "status": "assigned",
        "assigned_at": datetime.utcnow(),
    }
    return await plan_assignment_repo.create(assignment_data)
