from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import models
from database import engine
from routes import auth, goals, meals, ai

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Personal Calorie Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(goals.router, prefix="/api/goals", tags=["goals"])
app.include_router(meals.router, prefix="/api/meals", tags=["meals"])
app.include_router(ai.router, prefix="/api/ai", tags=["ai"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the Personal Calorie Tracker API"}
