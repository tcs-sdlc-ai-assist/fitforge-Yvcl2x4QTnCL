from pydantic import BaseModel, ConfigDict


class FoodResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    kcal: float
    protein: float
    carbs: float
    fat: float
    serving: str
