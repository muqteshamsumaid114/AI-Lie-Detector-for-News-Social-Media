# Verity AI - Lie Detector for News & Social Media

A beautiful, premium web portal and verification engine designed to detect, analyze, and dissect misinformation, lies, and clickbait in news articles and social media posts. Backed by FastAPI, SQLAlchemy (SQLite), and powered by Groq LLMs (Llama-3.3-70b-versatile / Llama3-8b-8192) with a custom offline heuristic fallback.

## 🚀 Key Features

*   **Verity Hub (Dashboard)**: A real-time command center displaying key global stats, a live misinformation heatmap, and recent scan logs.
*   **Neural Claim Scanner**: A diagnostic interface supporting direct text input, article URLs, and screenshots (OCR simulation) to evaluate:
    *   **Truth Score (0-100%)**: Truth probability rating.
    *   **Integrity Verdict**: Factual status (`VERIFIED TRUE`, `MISLEADING / EXAGGERATED`, `FABRICATED / LIES`, `UNVERIFIED / SUSPICIOUS`, or `PARTIALLY TRUE / SATIRE`).
    *   **AI Analysis Narrative**: Comprehensive reasoning behind the verdict.
    *   **Political & Context Bias**: Left, Center, or Right political leanings.
    *   **Sensationalism & Clickbait**: Metric scales highlighting emotional framing and exaggerated vocabulary.
    *   **Citations**: Structured fact-check references from trusted databases.
*   **Social Feed Radar**: A monitoring radar that grabs live-simulated social media posts (Twitter/X, Reddit, Facebook) and analyzes their contents on the fly.
*   **Misinfo Explorer**: A searchable and category-filtered (Tech, Climate, Health, Politics) archive of trending public rumors.
*   **System Settings**: Deep system customization including model toggles, sensitivity threshold sliders, and custom keyword filters for local simulation.

---

## 🛠️ Technology Stack

*   **Frontend**: Semantic HTML5, CSS3 Custom Properties (Vanilla CSS) with premium dark mode glow-themes, glassmorphic styling, responsive grid layouts, and Vanilla JavaScript.
*   **Backend**: Python, FastAPI (High-performance web API framework), Uvicorn (ASGI server).
*   **Database**: SQLite managed through SQLAlchemy ORM.
*   **AI Engine**: Groq Cloud SDK (`groq` package) utilizing:
    *   `llama-3.3-70b-versatile` (for Deep Neural Analysis)
    *   `llama3-8b-8192` (for Standard Scans)
    *   *Local Rule-Based Heuristic Parser* (as offline/keyless fallback)

---

## 📁 Project Directory Structure

```text
AI Lie Detector for News & Social Media/
├── backend/                  # FastAPI Backend Source
│   ├── ai_service.py         # Fact-checking & analysis logic (Groq / Fallback)
│   ├── database.py           # SQLAlchemy SQLite database setup
│   ├── main.py               # FastAPI application, REST endpoints, Static serving
│   ├── models.py             # SQLAlchemy Database models (Scans, Posts, Rumors, Settings)
│   ├── schemas.py            # Pydantic schemas for request/response validation
│   └── __pycache__/          # Compiled python files
├── assets/                   # Static Frontend Media
│   ├── logo.png              # Application logo
│   └── globe.png             # Dashboard interactive heatmap globe background
├── app.js                    # Core frontend client interaction & API caller
├── index.html                # App SPA layout, structures & navigation
├── style.css                 # Premium glassmorphic stylesheets & glow animations
├── requirements.txt          # Python dependencies
├── verity.db                 # Local SQLite database (auto-generated)
├── .env.example              # Env template for credentials configuration
└── .env                      # Local environment configurations (private)
```

---

## ⚙️ Installation & Configuration

### Prerequisites
Make sure you have **Python 3.8+** installed on your system.

### 1. Set Up the Project
Clone or copy the project files to a local directory:
```bash
cd "AI Lie Detector for News & Social Media"
```

### 2. Create and Activate a Virtual Environment (Recommended)
**On Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```
**On macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies
Install all required Python backend dependencies:
```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables
1. Copy the template file:
   ```bash
   cp .env.example .env
   ```
2. Open the newly created `.env` file and input your settings:
   ```env
   # Groq API Configuration (obtain a free key from console.groq.com)
   GROQ_API_KEY=gsk_your_actual_groq_api_key_here

   # Database Configuration
   DATABASE_URL=sqlite:///./verity.db
   ```
> [!TIP]
> If you don't have a Groq API Key or want to run the project offline, the app will automatically fall back to the built-in **Local Heuristic Model**. It will still fact-check and rate inputs using a local rules-based engine!

---

## 🚀 Running the Application

Start the FastAPI backend server using Uvicorn:
```bash
python -m backend.main
```
or run with Uvicorn CLI directly:
```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Once the server boots up:
1. Open your browser and navigate to **[http://127.0.0.1:8000](http://127.0.0.1:8000)**.
2. The database is initialized and seeded with mock rumors, stats, and social media feed data automatically.
3. You can review the API documentation directly at `http://127.0.0.1:8000/docs`.

---

## 🧠 AI Model vs. Heuristic Fallback

The project is designed to be fully functional even without API keys:
1. **Groq LLM Integration (Online)**:
   - When a valid `GROQ_API_KEY` is present in `.env`, the app submits JSON structured prompts to Groq's high-performance LLMs.
   - It performs complex factual parsing, semantic analysis, sensationalism checks, and fetches genuine citations.
2. **Local Fallback Heuristics (Offline)**:
   - If the API key is not configured or an endpoint error occurs, the server activates a local regex-based engine.
   - It matches keywords (e.g. `covid`, `mars`, `climate`, `alien`) to simulate fact-checking verdicts and populate dashboard widgets with mock evaluation results.
   - You can customize these keywords in the **Settings** panel or under `flaggedKeywords` in the DB.
