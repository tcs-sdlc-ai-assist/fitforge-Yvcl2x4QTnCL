from typing import List

from beanie import PydanticObjectId

from app.exceptions import ForbiddenException
from app.models.plan import Plan, PlanDay, PlanExercise
from app.repositories import plan_repo
from app.schemas.plan import PlanCreate, PlanUpdate


async def list_plans(
    user_id: str,
    skip: int = 0,
    limit: int = 20,
) -> List[Plan]:
    """List workout plans belonging to the given user."""
    return await plan_repo.list_by_owner(owner_id=user_id, skip=skip, limit=limit)


async def get_plan(plan_id: str) -> Plan:
    """Fetch a single plan by its ID."""
    return await plan_repo.get_by_id(PydanticObjectId(plan_id))


async def create_plan(user_id: str, data: PlanCreate) -> Plan:
    """Create a new workout plan for the given user."""
    days = [
        PlanDay(
            name=day.name,
            exercises=[
                PlanExercise(
                    exercise_id=ex.exercise_id,
                    sets=ex.sets,
                    reps=ex.reps,
                    target_weight=ex.target_weight,
                )
                for ex in day.exercises
            ],
        )
        for day in data.days
    ]

    plan_data = {
        "owner_id": user_id,
        "name": data.name,
        "description": data.description or "",
        "days": [d.model_dump() for d in days],
    }
    return await plan_repo.create(plan_data)


async def update_plan(
    user_id: str,
    plan_id: str,
    data: PlanUpdate,
) -> Plan:
    """Update a workout plan after verifying ownership."""
    oid = PydanticObjectId(plan_id)
    plan = await plan_repo.get_by_id(oid)

    if plan.owner_id != user_id:
        raise ForbiddenException(detail="You can only edit your own plans")

    update_data = data.model_dump(exclude_unset=True)
    if not update_data:
        return plan

    if "days" in update_data and update_data["days"] is not None:
        update_data["days"] = [
            PlanDay(
                name=day["name"],
                exercises=[
                    PlanExercise(**ex) for ex in day.get("exercises", [])
                ],
            ).model_dump()
            for day in update_data["days"]
        ]

    return await plan_repo.update(oid, update_data)


async def delete_plan(user_id: str, plan_id: str) -> None:
    """Delete a workout plan after verifying ownership."""
    oid = PydanticObjectId(plan_id)
    plan = await plan_repo.get_by_id(oid)

    if plan.owner_id != user_id:
        raise ForbiddenException(detail="You can only delete your own plans")

    await plan_repo.delete(oid)
