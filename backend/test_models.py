import os
from dotenv import load_dotenv
load_dotenv()

from google import genai

key = os.getenv("GEMINI_API_KEY")
print("API KEY starts with:", key[:5] if key else "None")

try:
    client = genai.Client(api_key=key)
    for m in client.models.list():
        if "flash" in m.name:
            print(m.name)
except Exception as e:
    print(e)
