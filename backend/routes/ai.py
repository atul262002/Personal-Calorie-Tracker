from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import models
from database import get_db
from routes.deps import get_current_user
from google import genai
import os
import json
import tempfile
import pdfplumber
import traceback

router = APIRouter()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    client = genai.Client(api_key=api_key)

@router.post("/extract-image")
async def extract_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini API key not configured")
    
    # Save the uploaded file to a temporary location
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name

    try:
        # Upload to Gemini
        sample_file = client.files.upload(file=tmp_path)
        
        prompt = """
        Analyze this image of food or a nutrition label. 
        Extract the following information and return ONLY a raw JSON object (no markdown blocks like ```json) with these EXACT keys:
        - "name": (string, name of the food)
        - "calories": (integer, estimated total calories)
        - "protein": (float, protein in grams, null if unknown)
        - "carbs": (float, carbs in grams, null if unknown)
        - "fat": (float, fat in grams, null if unknown)
        - "quantity": (string, estimated quantity, e.g. "1 bowl", "100g")
        - "micronutrients": (string, a JSON stringified object of key vitamins and minerals found on the label or estimated, e.g. "{\"Iron\": \"2mg\", \"Vitamin C\": \"10%\"}", return null if none)
        """
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=[sample_file, prompt]
        )
        # Parse JSON
        result_text = response.text.strip()
        if result_text.startswith("```json"):
            result_text = result_text[7:-3].strip()
        
        extracted_data = json.loads(result_text)
        return extracted_data
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to process image: {str(e)}")
    finally:
        os.remove(tmp_path)

from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str

@router.post("/chat")
async def chat_interface(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini API key not configured")
        
    prompt = f"""
    You are a helpful calorie tracking assistant. The user says: "{request.message}"
    You can perform actions by returning a strictly formatted JSON. 
    If they are asking to log a meal, return a JSON with action "log_meal" and the meal details.
    If they are asking a question, return a JSON with action "reply" and your message.
    
    Example response format (return ONLY JSON):
    {{
        "action": "log_meal", # or "reply"
        "message": "I logged a 500 calorie chicken salad for you.",
        "meal_data": {{
            "name": "Chicken Salad",
            "meal_type": "Lunch",
            "calories": 500,
            "protein": 30.0,
            "carbs": 10.0,
            "fat": 15.0
        }} # Only include if logging a meal
    }}
    """
    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt
        )
        result_text = response.text.strip()
        if result_text.startswith("```json"):
            result_text = result_text[7:-3].strip()
            
        data = json.loads(result_text)
        
        if data.get("action") == "log_meal" and "meal_data" in data:
            import datetime
            meal_data = data["meal_data"]
            meal = models.MealEntry(
                user_id=current_user.id,
                meal_type=meal_data.get("meal_type", "Snack"),
                name=meal_data.get("name", "Unknown Meal"),
                calories=int(meal_data.get("calories", 0)),
                protein=float(meal_data.get("protein") or 0.0),
                carbs=float(meal_data.get("carbs") or 0.0),
                fat=float(meal_data.get("fat") or 0.0),
                micronutrients=meal_data.get("micronutrients"),
                date=datetime.datetime.utcnow()
            )
            db.add(meal)
            db.commit()
            
        return data
    except Exception as e:
        return {"action": "reply", "message": f"Sorry, I couldn't process that. Error: {str(e)}"}

@router.post("/parse-pdf")
async def parse_pdf(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name

    try:
        text = ""
        with pdfplumber.open(tmp_path) as pdf:
            for page in pdf.pages:
                text += page.extract_text() + "\n"

        if not api_key:
            return {"error": "API key required for AI parsing"}

        prompt = f"""
        Extract a list of meals from the following tabular text extracted from a PDF.
        Return strictly a JSON array of objects. Each object should have:
        name (string), meal_type (string: Breakfast/Lunch/Dinner/Snack), calories (int), protein (float), carbs (float), fat (float).
        
        Text:
        {text[:5000]} # Limit text to avoid token limits
        """
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt
        )
        result_text = response.text.strip()
        if result_text.startswith("```json"):
            result_text = result_text[7:-3].strip()
            
        meals = json.loads(result_text)
        import datetime
        added_meals = []
        for m in meals:
            meal = models.MealEntry(
                user_id=current_user.id,
                name=m.get("name", "Unknown"),
                meal_type=m.get("meal_type", "Snack"),
                calories=int(m.get("calories", 0)),
                protein=float(m.get("protein") or 0),
                carbs=float(m.get("carbs") or 0),
                fat=float(m.get("fat") or 0),
                date=datetime.datetime.utcnow()
            )
            db.add(meal)
            added_meals.append(meal)
            
        db.commit()
        return {"message": f"Successfully imported {len(added_meals)} meals."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse PDF: {str(e)}")
    finally:
        os.remove(tmp_path)
