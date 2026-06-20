import os
import sys
from pathlib import Path
# Add project root to sys.path to allow running this script directly
sys.path.append(str(Path(__file__).resolve().parent.parent))

import json
from datetime import datetime
from fastapi import FastAPI, Depends, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from backend.database import engine, Base, get_db, SessionLocal
from backend.models import Scan, SocialPost, Rumor, SystemSetting
from backend import schemas
from backend.ai_service import run_ai_analysis, is_api_key_valid

# Initialize FastAPI App
app = FastAPI(title="Verity AI Lie Detector API")

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create Database tables on startup
Base.metadata.create_all(bind=engine)

# Helper function to convert DB datetime to relative time string
def format_relative_time(dt: datetime) -> str:
    diff = datetime.utcnow() - dt
    seconds = diff.total_seconds()
    
    if seconds < 60:
        return "Just now"
    minutes = seconds / 60
    if minutes < 60:
        return f"{int(minutes)} mins ago"
    hours = minutes / 60
    if hours < 24:
        return f"{int(hours)} hours ago"
    days = hours / 24
    if days < 7:
        return f"{int(days)} days ago"
    return dt.strftime("%b %d, %Y")

# Seeder data
DEFAULT_RUMORS = [
    {
        "id": "r1",
        "title": "AI-Generated Image of Pope Francis in White Puffer Jacket",
        "desc": "A viral photograph showing Pope Francis wearing a stylish oversized white puffer jacket was circulated widely on Twitter and Reddit, claiming to be a real paparazzi capture.",
        "verdict": "fabricated",
        "category": "tech",
        "source": "Reuters Fact Check",
        "date": "14 hours ago"
    },
    {
        "id": "r2",
        "title": "Scientists Discovered Gravity-Free Zones in the Swiss Alps",
        "desc": "A video claiming that a localized gravity anomaly allows tourists to float in specific mountain passes in Switzerland gained millions of views on TikTok.",
        "verdict": "fabricated",
        "category": "climate",
        "source": "Snopes",
        "date": "1 day ago"
    },
    {
        "id": "r3",
        "title": "Eating Raw Garlic Cures COVID-19 Within 24 Hours",
        "desc": "A text chain letter claiming that consuming boiled garlic water is an ancient Chinese cure that has been clinically proven to eradicate viral infections overnight.",
        "verdict": "fabricated",
        "category": "health",
        "source": "World Health Organization",
        "date": "3 days ago"
    },
    {
        "id": "r4",
        "title": "Mars Will Appear as Large as the Full Moon in the Sky Tonight",
        "desc": "An annual chain email claiming that Mars and Earth are in a historic close orbital alignment, making Mars visible to the naked eye at the size of a full moon.",
        "verdict": "misleading",
        "category": "climate",
        "source": "NASA JPL",
        "date": "4 days ago"
    },
    {
        "id": "r5",
        "title": "Government Mandating Microchips in All Household Smart Meters",
        "desc": "Social media posts claiming that new utility smart meters contain espionage hardware to log private household conversations under the guise of energy monitoring.",
        "verdict": "fabricated",
        "category": "politics",
        "source": "PolitiFact",
        "date": "1 week ago"
    },
    {
        "id": "r6",
        "title": "Study Shows Extreme Sleep Deprivation Enhances Cognitive Performance",
        "desc": "A misleading graphic misrepresenting a scientific study on acute sleep pressure to claim that sleeping less than 4 hours a night makes you smarter.",
        "verdict": "misleading",
        "category": "health",
        "source": "Science Alert",
        "date": "1 week ago"
    }
]

STARTING_SOCIAL_POSTS = [
    {
        "id": "p1",
        "author": "Elena Rostova",
        "handle": "@elena_tech_trends",
        "avatar": "ER",
        "network": "twitter",
        "content": "BREAKING: NASA engineers just confirmed they received a coherent radio signal from a star system 12 light-years away. They are keeping it quiet, but my source says it contains a sequence of prime numbers! 👽📻 #FirstContact #NASA",
        "likes": "14.2K",
        "retweets": "3.4K",
        "scanned": False,
        "verdict": "fabricated",
        "score": 12,
        "notes": "No such confirmation has been made by NASA. The rumor stems from a misinterpretation of a standard set of calibration test data from the SETI institute released last month."
    },
    {
        "id": "p2",
        "author": "Dr. Marcus Vance",
        "handle": "@marcus_vance_sci",
        "avatar": "MV",
        "network": "reddit",
        "content": "A new double-blind study published in the Lancet indicates that global temperature increases over the last 15 years are directly correlated with shifts in urban concrete heat absorption rather than general atmospheric trends. Check the data.",
        "likes": "894",
        "retweets": "125",
        "scanned": False,
        "verdict": "misleading",
        "score": 44,
        "notes": "The user is cherry-picking data. The Lancet article cited actually confirms that while urban heat islands exacerbate regional temperatures, atmospheric greenhouse gases remain the primary driver of global heating."
    },
    {
        "id": "p3",
        "author": "Global Finance Sentinel",
        "handle": "@finance_sentinel",
        "avatar": "GF",
        "network": "facebook",
        "content": "ALERT: Major central banks are preparing to freeze private digital assets next Friday to test a new global digital currency protocol. Advised to withdraw cash immediately.",
        "likes": "22.5K",
        "retweets": "9.1K",
        "scanned": False,
        "verdict": "fabricated",
        "score": 8,
        "notes": "This claim is entirely fabricated and spreads panic. No central bank has scheduled asset freezes or advised cash withdrawals. The referenced central bank digital currency (CBDC) trials are sandbox-only."
    },
    {
        "id": "p4",
        "author": "NASA Climate Watch",
        "handle": "@nasaclimate",
        "avatar": "NC",
        "network": "twitter",
        "content": "Satellite data confirms Greenland ice sheet loss reached 270 billion tons per year average over the last two decades. The rate of loss has accelerated, tracking worst-case projections.",
        "likes": "45.1K",
        "retweets": "18.3K",
        "scanned": False,
        "verdict": "verified",
        "score": 96,
        "notes": "Verified by multiple space agencies and peer-reviewed journals. Greenland ice mass balance studies are backed by GRACE satellite telemetry."
    },
    {
        "id": "p_new_1",
        "author": "Sarah Jenkins",
        "handle": "@sarah_j_eco",
        "avatar": "SJ",
        "network": "twitter",
        "content": "Unbelievable! A volcano in Antarctica has been erupting gold dust worth millions of dollars every day. Supposedly, it's venting micro-crystals of pure 24-karat gold into the atmosphere. 🌋💰",
        "likes": "5.6K",
        "retweets": "820",
        "scanned": False,
        "verdict": "fabricated",
        "score": 18,
        "notes": "While Mount Erebus in Antarctica does emit trace amounts of gold (estimated at 80 grams per day, worth about $6,000), it is in the form of microscopic particles mixed with volcanic gas, not valuable gold dust showers."
    },
    {
        "id": "p_new_2",
        "author": "Health & Truth",
        "handle": "@health_truth_daily",
        "avatar": "HT",
        "network": "facebook",
        "content": "Drinking warm lemon water first thing in the morning completely alters your blood pH, making it alkaline and rendering cancer cells unable to survive. Share to save a life!",
        "likes": "34.1K",
        "retweets": "22.0K",
        "scanned": False,
        "verdict": "fabricated",
        "score": 5,
        "notes": "Human blood pH is strictly regulated by the kidneys and lungs (usually between 7.35 and 7.45). Diet and lemon water cannot change blood pH levels, nor does it cure cancer."
    }
]

def seed_db(db: Session):
    # Seed Rumors
    if db.query(Rumor).count() == 0:
        for r in DEFAULT_RUMORS:
            db.add(Rumor(**r))
            
    # Seed Social Posts
    if db.query(SocialPost).count() == 0:
        for p in STARTING_SOCIAL_POSTS:
            db.add(SocialPost(**p))
            
    # Seed System Settings
    defaults = {
        "selectedModel": "sentinel",
        "sensitivity": "75",
        "flaggedKeywords": "alien, zombie, flat earth, gravity-free, miracle cure, gold dust, pH cure, bank freeze",
        "feedBlockedBots": "342"
    }
    for k, v in defaults.items():
        if not db.query(SystemSetting).filter(SystemSetting.key == k).first():
            db.add(SystemSetting(key=k, value=v))
            
    # Seed Scans (mock baseline scans)
    if db.query(Scan).count() == 0:
        scans = [
            Scan(
                text="NASA receives prime number signal from 12 light-years away",
                score=12,
                verdict="FABRICATED / LIES",
                short_desc="This claim has been thoroughly debunked. It originates from misinterpreted SETI institute calibration data.",
                narrative="Verification confirms no prime number alien radio signal exists. NASA calibration data was posted publicly and mischaracterized.",
                highlights=json.dumps(["NASA verified calibration only", "0.0% signal confirmation", "SETI confirmed no alien origin"]),
                bias_value=50,
                bias_text="Neutral / Objective",
                clickbait_rating=85,
                sensationalism_rating=80,
                citations=json.dumps([{"source": "SETI Institute", "title": "False Radio Signal Claims Debunked", "verdict": "False", "url": "https://seti.org"}]),
                created_at=datetime.utcnow()
            ),
            Scan(
                text="Greenland ice sheet loses average 270 billion tons per year",
                score=96,
                verdict="VERIFIED TRUE",
                short_desc="Peer-reviewed science and satellite metrics fully corroborate this rate of ice mass loss.",
                narrative="The loss rate is verified by GRACE satellite data models. Peer-reviewed reports track it accurately against expectations.",
                highlights=json.dumps(["Backed by GRACE satellite data", "Reviewed by IPCC climate panels", "Rate of loss is accelerating"]),
                bias_value=50,
                bias_text="Neutral / Objective",
                clickbait_rating=10,
                sensationalism_rating=5,
                citations=json.dumps([{"source": "NASA Earth", "title": "Greenland Ice Mass Balance", "verdict": "True", "url": "https://nasa.gov"}]),
                created_at=datetime.utcnow()
            ),
            Scan(
                text="Mars orbits so close to Earth it looks like a second Moon",
                score=44,
                verdict="MISLEADING / EXAGGERATED",
                short_desc="Mars and Earth approach each other, but Mars remains a point of light to the naked eye.",
                narrative="While orbital approaches happen, claiming it will look as large as the moon is a long-standing chain email exaggeration.",
                highlights=json.dumps(["Orbital approach is normal", "Mars stays star-sized to naked eye", "Moon comparison is fabricated"]),
                bias_value=48,
                bias_text="Neutral / Objective",
                clickbait_rating=70,
                sensationalism_rating=60,
                citations=json.dumps([{"source": "NASA JPL", "title": "Close approaches of Mars", "verdict": "Misleading", "url": "https://jpl.nasa.gov"}]),
                created_at=datetime.utcnow()
            )
        ]
        db.add_all(scans)
        
    db.commit()

# --- Startup Event ---
@app.on_event("startup")
def startup_event():
    db = SessionLocal()
    try:
        seed_db(db)
    finally:
        db.close()

# --- API Endpoints ---

@app.get("/api/scans", response_model=List[schemas.ScanResponse])
def get_scans(db: Session = Depends(get_db)):
    scans = db.query(Scan).order_by(Scan.created_at.desc()).all()
    response_list = []
    for s in scans:
        highlights_list = json.loads(s.highlights) if s.highlights else []
        citations_list = json.loads(s.citations) if s.citations else []
        response_list.append(schemas.ScanResponse(
            id=s.id,
            text=s.text,
            score=s.score,
            verdict=s.verdict,
            short_desc=s.short_desc,
            narrative=s.narrative,
            highlights=highlights_list,
            bias_value=s.bias_value,
            bias_text=s.bias_text,
            clickbait_rating=s.clickbait_rating,
            sensationalism_rating=s.sensationalism_rating,
            citations=citations_list,
            time=format_relative_time(s.created_at)
        ))
    return response_list

@app.post("/api/scans", response_model=schemas.ScanResponse)
def create_scan(request: schemas.ScanRequest, db: Session = Depends(get_db)):
    text = request.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Scan text cannot be empty")
        
    # Get settings to check flagged keywords
    settings = db.query(SystemSetting).all()
    settings_dict = {s.key: s.value for s in settings}
    flagged_keywords = settings_dict.get("flaggedKeywords", "")
    
    # We can pre-process text to see if it immediately triggers flagged keyword checks
    # To maintain consistency, our ai_service or fallback will handle the logic.
    result = run_ai_analysis(text, depth=request.depth)
    
    # Save scan results to DB
    new_scan = Scan(
        text=text,
        score=result["score"],
        verdict=result["verdict"],
        short_desc=result.get("short_desc"),
        narrative=result.get("narrative"),
        highlights=json.dumps(result.get("highlights", [])),
        bias_value=result.get("bias_value", 50),
        bias_text=result.get("bias_text", "Neutral / Objective"),
        clickbait_rating=result.get("clickbait_rating", 0),
        sensationalism_rating=result.get("sensationalism_rating", 0),
        citations=json.dumps(result.get("citations", []))
    )
    db.add(new_scan)
    db.commit()
    db.refresh(new_scan)
    
    return schemas.ScanResponse(
        id=new_scan.id,
        text=new_scan.text,
        score=new_scan.score,
        verdict=new_scan.verdict,
        short_desc=new_scan.short_desc,
        narrative=new_scan.narrative,
        highlights=result.get("highlights", []),
        bias_value=new_scan.bias_value,
        bias_text=new_scan.bias_text,
        clickbait_rating=new_scan.clickbait_rating,
        sensationalism_rating=new_scan.sensationalism_rating,
        citations=result.get("citations", []),
        time="Just now"
    )

@app.delete("/api/scans")
def clear_scans(db: Session = Depends(get_db)):
    db.query(Scan).delete()
    db.commit()
    return {"message": "Scan history cleared successfully"}

@app.get("/api/posts", response_model=List[schemas.SocialPostResponse])
def get_posts(db: Session = Depends(get_db)):
    # Load all posts
    return db.query(SocialPost).all()

@app.post("/api/posts/{post_id}/scan", response_model=schemas.SocialPostResponse)
def scan_post(post_id: str, db: Session = Depends(get_db)):
    post = db.query(SocialPost).filter(SocialPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Social post not found")
        
    if post.scanned:
        return post
        
    # Analyze the content of the post
    result = run_ai_analysis(post.content)
    
    # Map verdict strings to fit model
    verdict_map = {
        "VERIFIED TRUE": "verified",
        "MISLEADING / EXAGGERATED": "misleading",
        "FABRICATED / LIES": "fabricated",
        "UNVERIFIED / SUSPICIOUS": "misleading",
        "PARTIALLY TRUE / SATIRE": "misleading"
    }
    
    post.scanned = True
    post.score = result["score"]
    post.verdict = verdict_map.get(result["verdict"], "fabricated")
    post.notes = result.get("short_desc", "Claim parsed successfully.")
    
    # Add to general Scan history as well
    new_scan = Scan(
        text=f"[{post.author} on {post.network.upper()}]: {post.content[:100]}...",
        score=result["score"],
        verdict=result["verdict"],
        short_desc=result.get("short_desc"),
        narrative=result.get("narrative"),
        highlights=json.dumps(result.get("highlights", [])),
        bias_value=result.get("bias_value", 50),
        bias_text=result.get("bias_text", "Neutral / Objective"),
        clickbait_rating=result.get("clickbait_rating", 0),
        sensationalism_rating=result.get("sensationalism_rating", 0),
        citations=json.dumps(result.get("citations", []))
    )
    db.add(new_scan)
    db.commit()
    db.refresh(post)
    
    return post

@app.get("/api/rumors", response_model=List[schemas.RumorResponse])
def get_rumors(db: Session = Depends(get_db)):
    return db.query(Rumor).all()

@app.get("/api/settings", response_model=schemas.SystemSettingsResponse)
def get_settings(db: Session = Depends(get_db)):
    settings = db.query(SystemSetting).all()
    settings_dict = {s.key: s.value for s in settings}
    
    # Provide defaults if missing
    return schemas.SystemSettingsResponse(
        selectedModel=settings_dict.get("selectedModel", "sentinel"),
        sensitivity=int(settings_dict.get("sensitivity", 75)),
        flaggedKeywords=settings_dict.get("flaggedKeywords", ""),
        feedBlockedBots=int(settings_dict.get("feedBlockedBots", 342))
    )

@app.post("/api/settings", response_model=schemas.SystemSettingsResponse)
def update_settings(update: schemas.SettingsUpdateRequest, db: Session = Depends(get_db)):
    if update.selectedModel is not None:
        db.merge(SystemSetting(key="selectedModel", value=update.selectedModel))
    if update.sensitivity is not None:
        db.merge(SystemSetting(key="sensitivity", value=str(update.sensitivity)))
    if update.flaggedKeywords is not None:
        db.merge(SystemSetting(key="flaggedKeywords", value=update.flaggedKeywords))
    if update.feedBlockedBots is not None:
        db.merge(SystemSetting(key="feedBlockedBots", value=str(update.feedBlockedBots)))
        
    db.commit()
    return get_settings(db)

@app.post("/api/reset")
def reset_database(db: Session = Depends(get_db)):
    db.query(Scan).delete()
    db.query(SocialPost).delete()
    db.query(Rumor).delete()
    db.query(SystemSetting).delete()
    db.commit()
    seed_db(db)
    return {"status": "success", "message": "Database reset to defaults successfully"}

@app.get("/api/status")
def get_status():
    return {
        "status": "operational",
        "api_key_configured": is_api_key_valid
    }

# --- Serve Static Frontend Files ---
# Mount assets
if os.path.exists("assets"):
    app.mount("/assets", StaticFiles(directory="assets"), name="assets")

# Root path delivers index.html
@app.get("/")
def get_index():
    if os.path.exists("index.html"):
        return FileResponse("index.html")
    raise HTTPException(status_code=404, detail="index.html not found")

# Static assets mapping
@app.get("/app.js")
def get_app_js():
    if os.path.exists("app.js"):
        return FileResponse("app.js", media_type="application/javascript")
    raise HTTPException(status_code=404, detail="app.js not found")

@app.get("/style.css")
def get_style_css():
    if os.path.exists("style.css"):
        return FileResponse("style.css", media_type="text/css")
    raise HTTPException(status_code=404, detail="style.css not found")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)

