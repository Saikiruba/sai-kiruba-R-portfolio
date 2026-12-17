import json
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr

app = FastAPI(title="Sai Kiruba R — Portfolio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR.parent / "frontend"
MESSAGES_FILE = BASE_DIR / "messages.json"


class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    subject: str = "Portfolio Inquiry"
    message: str


@app.get("/api/profile")
def get_profile():
    return {
        "name": "Sai Kiruba R",
        "brand": "SaiKiruba",
        "phone": "+91 8438827992",
        "email": "saikiruba2003@gmail.com",
        "location": "Chidambaram, Tamil Nadu",
        "linkedin": "https://www.linkedin.com/in/sai-kiruba-117467289",
        "github": "https://github.com/Saikiruba",
        "objective": (
            "Motivated and enthusiastic undergraduate seeking an entry-level opportunity "
            "to apply academic knowledge, technical skills, and problem-solving abilities "
            "while contributing effectively to organizational growth and continuous learning."
        ),
        "stats": [
            {"value": "2027", "label": "M.Sc. Pursuing", "icon": "cap"},
            {"value": "73%", "label": "B.Sc. Computer Science", "icon": "code"},
            {"value": "84%", "label": "HSC (12th) Grade", "icon": "award"},
            {"value": "80%", "label": "SSLC (10th) Grade", "icon": "check"},
        ],
        "skills": [
            {"name": "HTML", "level": 90, "badge": "H5", "color": "#e34f26"},
            {"name": "CSS", "level": 88, "badge": "C3", "color": "#264de4"},
            {"name": "JavaScript", "level": 80, "badge": "JS", "color": "#f7df1e", "text": "#111"},
            {"name": "Python", "level": 82, "badge": "PY", "color": "#3776ab"},
            {"name": "C Language", "level": 85, "badge": "C", "color": "#5c6bc0"},
            {"name": "PHP & MySQL", "level": 78, "badge": "DB", "color": "#777bb4"},
            {"name": "MS Excel", "level": 85, "badge": "XL", "color": "#217346"},
            {"name": "MS Word", "level": 90, "badge": "WD", "color": "#2b579a"},
            {"name": "English Typing", "level": 92, "badge": "ET", "color": "#7c5cff"},
        ],
        "projects": [
            {
                "num": "01",
                "title": "Tourism & Travel Management System",
                "summary": "Web platform built with PHP, HTML, JavaScript, and MySQL to streamline travel data and user convenience.",
                "link": "https://github.com/Saikiruba",
            },
            {
                "num": "02",
                "title": "M.Sc. Computer Science",
                "summary": "Shrimati Indira Gandhi College, Tiruchirappalli · Bharathidasan University (2025–2027, Pursuing).",
                "link": "#about",
            },
            {
                "num": "03",
                "title": "Certifications & Typewriting",
                "summary": "IBM SkillsBuild Front End Developer (2023), Naan Mudhalvan MS Word & PowerPoint (2023), Junior Grade English Typewriting (2022).",
                "link": "#contact",
            },
        ],
    }


@app.post("/api/contact")
def submit_contact(payload: ContactMessage):
    existing = []
    if MESSAGES_FILE.exists():
        try:
            existing = json.loads(MESSAGES_FILE.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            existing = []

    record = {
        **payload.model_dump(),
        "received_at": datetime.now().isoformat(timespec="seconds"),
    }
    existing.append(record)
    MESSAGES_FILE.write_text(json.dumps(existing, indent=2), encoding="utf-8")

    return {"status": "success", "message": "Thank you! Your message has been received."}


app.mount("/frontend", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/")
def serve_home():
    return FileResponse(STATIC_DIR / "index.html")