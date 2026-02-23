import sys
import os

# Add backend to path so we can import models and database
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
from core.security import get_password_hash
import datetime
import random

def seed_data():
    db = SessionLocal()
    try:
        # Check if user exists
        user = db.query(models.User).filter(models.User.email == "writeatul2002@gmail.com").first()
        if not user:
            user = models.User(
                name="Atul",
                email="writeatul2002@gmail.com",
                password_hash=get_password_hash("password1234567890")
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            print("User created.")
        else:
            print("User already exists. Updating password just in case...")
            user.password_hash = get_password_hash("password1234567890")
            db.commit()

        # Set goal
        goal = db.query(models.Goal).filter(models.Goal.user_id == user.id).first()
        if not goal:
            goal = models.Goal(
                user_id=user.id,
                daily_calories=2500,
                protein_goal=150,
                carbs_goal=300,
                fat_goal=70,
                weight_target=75.0
            )
            db.add(goal)
            db.commit()
            print("Goal created.")
        else:
            print("Goal already exists.")

        # Clear existing meals to avoid duplicate bloat if run multiple times
        db.query(models.MealEntry).filter(models.MealEntry.user_id == user.id).delete()
        db.commit()

        # Add dummy meals for the past 7 days
        meal_types = ["Breakfast", "Lunch", "Dinner", "Snack"]
        foods = [
            ("Oatmeal with berries", 350, 10, 60, 5),
            ("Grilled Chicken Salad", 450, 40, 15, 20),
            ("Salmon and Rice", 600, 35, 65, 25),
            ("Protein Shake", 200, 30, 10, 2),
            ("Apple with Peanut Butter", 250, 5, 20, 15),
            ("Eggs and Toast", 400, 20, 30, 20),
            ("Steak and Potatoes", 800, 50, 50, 40),
            ("Greek Yogurt", 150, 15, 10, 0),
            ("Protein Bar", 220, 20, 25, 8),
            ("Turkey Sandwich", 400, 25, 45, 12)
        ]

        total_meals_added = 0
        now = datetime.datetime.utcnow()
        for i in range(7):
            date = now - datetime.timedelta(days=i)
            # Add 3-5 meals per day
            num_meals = random.randint(3, 5)
            for _ in range(num_meals):
                food = random.choice(foods)
                meal = models.MealEntry(
                    user_id=user.id,
                    name=food[0],
                    calories=food[1],
                    protein=food[2],
                    carbs=food[3],
                    fat=food[4],
                    meal_type=random.choice(meal_types),
                    date=date - datetime.timedelta(hours=random.randint(1, 10)) # random time during that day
                )
                db.add(meal)
                total_meals_added += 1

        db.commit()
        print(f"Added {total_meals_added} dummy meals.")

    finally:
        db.close()

if __name__ == "__main__":
    models.Base.metadata.create_all(bind=engine)
    seed_data()
