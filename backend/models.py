from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    name = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    goals = relationship("Goal", back_populates="user", uselist=False)
    meals = relationship("MealEntry", back_populates="user")

class Goal(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    daily_calories = Column(Integer)
    protein_goal = Column(Integer)
    carbs_goal = Column(Integer)
    fat_goal = Column(Integer)
    weight_target = Column(Float)

    user = relationship("User", back_populates="goals")

class MealEntry(Base):
    __tablename__ = "meal_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    meal_type = Column(String) # Breakfast, Lunch, Dinner, Snack
    name = Column(String)
    quantity = Column(String, nullable=True) # e.g. "1 bowl", "200g"
    calories = Column(Integer)
    protein = Column(Float, nullable=True)
    carbs = Column(Float, nullable=True)
    fat = Column(Float, nullable=True)
    micronutrients = Column(String, nullable=True) # Stored as JSON string
    date = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="meals")
