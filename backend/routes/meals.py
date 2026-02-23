from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
import models
from schemas.meal import MealEntryCreate, MealEntryUpdate, MealEntryResponse, PaginatedMealResponse
from database import get_db
from routes.deps import get_current_user
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
import json

router = APIRouter()

@router.post("/", response_model=MealEntryResponse)
def create_meal(meal_in: MealEntryCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    meal_data = meal_in.model_dump()
    if not meal_data.get('date'):
        meal_data['date'] = datetime.utcnow()
    meal = models.MealEntry(user_id=current_user.id, **meal_data)
    db.add(meal)
    db.commit()
    db.refresh(meal)
    return meal

@router.get("/", response_model=PaginatedMealResponse)
def get_meals(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    meal_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    query = db.query(models.MealEntry).filter(models.MealEntry.user_id == current_user.id)
    
    if start_date:
        query = query.filter(models.MealEntry.date >= start_date)
    if end_date:
        query = query.filter(models.MealEntry.date <= end_date)
    if meal_type:
        query = query.filter(models.MealEntry.meal_type == meal_type)
        
    total = query.count()
    offset = (page - 1) * limit
    meals = query.order_by(models.MealEntry.date.desc()).offset(offset).limit(limit).all()
    
    return PaginatedMealResponse(total=total, page=page, limit=limit, items=meals)

@router.get("/reports", response_model=Dict[str, Any])
def get_meal_reports(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # simple weekly report logic (last 7 days)
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    meals = db.query(models.MealEntry).filter(
        models.MealEntry.user_id == current_user.id,
        models.MealEntry.date >= seven_days_ago
    ).all()
    
    report = {}
    for meal in meals:
        day_str = meal.date.strftime("%Y-%m-%d")
        if day_str not in report:
            report[day_str] = {"calories": 0, "protein": 0, "carbs": 0, "fat": 0, "micronutrients": {}}
        report[day_str]["calories"] += meal.calories
        if meal.protein: report[day_str]["protein"] += meal.protein
        if meal.carbs: report[day_str]["carbs"] += meal.carbs
        if meal.fat: report[day_str]["fat"] += meal.fat
        
        if meal.micronutrients:
            try:
                micros = json.loads(meal.micronutrients)
                for mk, mv in micros.items():
                    if mk not in report[day_str]["micronutrients"]:
                        report[day_str]["micronutrients"][mk] = []
                    report[day_str]["micronutrients"][mk].append(str(mv))
            except json.JSONDecodeError:
                pass
                
    return {"reports": report}

@router.delete("/{meal_id}")
def delete_meal(meal_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    meal = db.query(models.MealEntry).filter(models.MealEntry.id == meal_id, models.MealEntry.user_id == current_user.id).first()
    if not meal:
        raise HTTPException(status_code=404, detail="Meal not found")
    db.delete(meal)
    db.commit()
    return {"message": "Meal deleted successfully"}
