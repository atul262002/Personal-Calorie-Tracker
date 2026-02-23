from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class MealEntryBase(BaseModel):
    meal_type: str
    name: str
    quantity: Optional[str] = None
    calories: int
    protein: Optional[float] = None
    carbs: Optional[float] = None
    fat: Optional[float] = None
    micronutrients: Optional[str] = None
    date: Optional[datetime] = None

class MealEntryCreate(MealEntryBase):
    pass

class MealEntryUpdate(MealEntryBase):
    pass

class MealEntryResponse(MealEntryBase):
    id: int
    user_id: int
    date: datetime

    class Config:
        from_attributes = True

class PaginatedMealResponse(BaseModel):
    total: int
    page: int
    limit: int
    items: List[MealEntryResponse]
