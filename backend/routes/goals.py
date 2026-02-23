from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import models
from schemas.goal import GoalCreate, GoalResponse
from database import get_db
from routes.deps import get_current_user

router = APIRouter()

@router.get("", response_model=GoalResponse)
def get_user_goal(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    goal = db.query(models.Goal).filter(models.Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    return goal

@router.put("", response_model=GoalResponse)
def update_user_goal(goal_in: GoalCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    goal = db.query(models.Goal).filter(models.Goal.user_id == current_user.id).first()
    if not goal:
        goal = models.Goal(user_id=current_user.id, **goal_in.model_dump())
        db.add(goal)
    else:
        for key, value in goal_in.model_dump().items():
            setattr(goal, key, value)
    db.commit()
    db.refresh(goal)
    return goal
