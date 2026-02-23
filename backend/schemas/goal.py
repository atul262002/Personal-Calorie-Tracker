from pydantic import BaseModel
from typing import Optional

class GoalBase(BaseModel):
    daily_calories: int
    protein_goal: int
    carbs_goal: int
    fat_goal: int
    weight_target: float

class GoalCreate(GoalBase):
    pass

class GoalUpdate(GoalBase):
    pass

class GoalResponse(GoalBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True
