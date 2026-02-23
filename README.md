# Personal Calorie Tracker 🍏💪

> A premium, full-stack web application designed to help users precisely track their nutritional goals using standard manual inputs or cutting-edge Google Gemini AI Image extraction.

---

## 🌟 Key Features

### 🧠 Advanced AI Integrations
Built from the ground up using **Google Gemini 2.5 Flash**, the application acts as your personal dietitian with three powerful modes:
* **AI Image-to-Meal Extraction**: Upload a photo of your actual physical meal or a snapshot of a random nutrition label. The multimodal AI will analyze the image, estimate portion sizes, and automatically extract the Meal Name, Calories, Macronutrients (Protein, Carbs, Fat), and deeply nested Micronutrients (Vitamins/Minerals).
* **Conversational AI Assistant**: Accessible as a floating widget anywhere on the application. Ask it general nutrition questions ("Are macros or micros more important?") or tell it to log your food directly based on text descriptions ("I just ate a 600 calorie chicken and rice bowl"), and it will interface with the DB to log it for you.
* **Bulk PDF Import Pipeline**: Do you have a fitness diary or a structured meal plan in PDF format? Upload it via the Meal History view and Gemini will parse the text and bulk-insert the structured dataset into your tracked meals.

### 📊 Comprehensive Nutrition Dashboard
* **Detailed Data Visualizations**: A structured dashboard view mapping your Weekly Calorie Trends via Bar Charts, and your daily Macro Distributions via responsive Doughnut charts.
* **Goal vs. Actual Tracking**: Dynamically updating progress bars displaying your precise grams of Proteins, Carbs, and Fats compared against the Granular Goals you set in the Settings menu.
* **Micronutrient Synthesis**: For images where Vitamins or Minerals were extracted, the Dashboard actively lists them at a glance contextually per day.

### 🎨 Stunning UI/UX Design
* **Pristine Monochrome Light Theme**: Built precisely using vanilla CSS featuring glassmorphism overlays, soft gray shadows, and extreme-contrast black-and-white layouts.
* **Micro-Animations**: Every interaction feels polished and alive with smooth slide-up entry load animations, bouncy pulse-hover effects on UI elements, and a stylized CSS spinner when processing image uploads.

### 🔐 Modern, Secure Architecture
* **FastAPI Backend**: Rapid, asynchronous python endpoints powered by Pydantic data validation.
* **JWT Authentication**: Full user signup and login flows utilizing expiring JSON Web Tokens, secured behind Bcrypt `passlib` password hashing.
* **SQLAlchemy ORM**: Strictly defined relationship tracking linking Users securely to their isolated Goals and Meal Entries using a SQLite embedded database.

---

## 🚀 Technology Stack

| Domain | Technology | Purpose |
| ------ | ------ | ------ |
| **Frontend** | React (Vite) | UI Library & blazing-fast bundler |
| **Styling** | Vanilla CSS | Custom pure CSS with theme variables and Keyframes |
| **Charts** | Chart.js / `react-chartjs-2`| Rendering Canvas-based dashboards |
| **Backend** | Python / FastAPI | Core API server & request routing |
| **Database** | SQLite + SQLAlchemy | Embedded Relational Database & ORM |
| **Security** | `python-jose` + `bcrypt` | Hashing & validating JWT stateless sessions |
| **AI Integration** | `google-genai` | Powering the 2.5-flash multimodal pipelines |

---

## 📁 Project Structure

```text
Personal-Calorie-Tracker/
├── backend/
│   ├── core/           # Security and JWT configurations
│   ├── routes/         # FastAPI endpoints (Auth, AI, Goals, Meals)
│   ├── schemas/        # Pydantic data validation models
│   ├── database.py     # SQLAlchemy DB setup
│   ├── main.py         # App entrypoint
│   └── models.py       # SQL table definitions
│
├── frontend/
│   ├── public/         # Static assets
│   ├── src/
│   │   ├── components/ # Reusable React UI (Nav, ChatBox)
│   │   ├── context/    # Global AuthContext state management
│   │   ├── pages/      # Top-level route views (Dashboard, History)
│   │   └── styles/     # global.css (Theme and UI utilities)
│   └── index.html      # Vite entrypoint
└── README.md
```

---

## 🛠️ Getting Started 

### Prerequisites
* **Python 3.10+** (For the FastAPI Backend)
* **Node.js (v18+)** (For the Vite Frontend)
* **Google Gemini API Key**: [Get one here](https://aistudio.google.com/app/apikey)

### 1. Database & Backend Setup

Navigate into the backend directory, initialize your virtual environment, and install definitions.
```bash
cd backend

# Create Virtual Env
python -m venv venv

# Activate Virtual Env (MacOS/Linux)
source venv/bin/activate
# Activate Virtual Env (Windows)
# venv\Scripts\activate

# Install requirements
pip install -r requirements.txt
```

Set your Google Gemini API Key into your terminal environment and launch the `uvicorn` server:
```bash
export GEMINI_API_KEY="your-api-key-here"

# Start FastAPI
uvicorn main:app --reload --port 8000
```
> **Note:** A local SQLite database (`tracker.db`) will be automatically generated and migrated upon your first startup.

### 2. Frontend Application Setup

Open a new, separate terminal window for the React client.
```bash
cd frontend

# Install Node modules
npm install

# Start the Vite Dev Server
npm run dev
```

The frontend application will spin up usually linking to `http://localhost:5173`. Open this URL in your web browser.

---

## 💡 Usage Notes & Limitations

* **AI Image Prompts**: Ensure you upload images that have some degree of clarity. While `gemini-2.5-flash` is fantastic at assuming serving sizes, heavily blurry or distorted nutrition labels natively risk data-loss on the extraction edge-case.
* **Rate Limits**: The backend explicitly invokes `gemini-2.5-flash` to gracefully maximize the generous bandwidth of the Free Tier Google limits. However, submitting continuous, rapid-fire chat inquiries sequentially might temporarily invoke a 60-second `429 RESOURCE_EXHAUSTED` block.
* **Environment Variables**: The current frontend development relies on targeting `http://localhost:8000` for API proxying via Vite. If deploying to production, remember to establish static API env boundaries.
