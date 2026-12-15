import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database import Base, engine, SessionLocal
from app.routers import dashboard, incidents, cameras, detection, analytics
from app.seed import seed_database, generate_evidence_images
from app.models import Camera

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure static evidence directory exists & generate images
    os.makedirs(settings.STATIC_DIR, exist_ok=True)
    generate_evidence_images()

    # Startup DB schema & seed check
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        camera_count = db.query(Camera).count()
        if camera_count == 0:
            print("Database empty on startup. Seeding initial data...")
            seed_database()
    finally:
        db.close()
    yield

# Initialize FastAPI App
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    description="LakeGuard — AI-Powered Lake Dumping Monitoring & Authority Action Platform API",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static directory for evidence images
os.makedirs(settings.STATIC_DIR, exist_ok=True)
app.mount("/static", StaticFiles(directory=settings.STATIC_DIR), name="static")

# Include Routers
app.include_router(dashboard.router, prefix=settings.API_V1_STR)
app.include_router(incidents.router, prefix=settings.API_V1_STR)
app.include_router(cameras.router, prefix=settings.API_V1_STR)
app.include_router(detection.router, prefix=settings.API_V1_STR)
app.include_router(analytics.router, prefix=settings.API_V1_STR)

@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.PROJECT_VERSION
    }

@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to LakeGuard API. Navigate to /docs for Swagger documentation.",
        "documentation": "/docs"
    }

# LakeGuard AI Chat Integration

import json
import base64
import secrets
import urllib.request

from uuid import UUID, uuid4
from fastapi import Header, HTTPException
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    session_id: UUID | None = None


@app.post("/api/chat")
def lakeguard_chat(
    request: ChatRequest,
    x_chat_key: str = Header(default="")
):
    access_key = os.getenv("LAKEGUARD_CHAT_ACCESS_KEY")

    if not access_key:
        raise HTTPException(503, "Chat not configured")

    if not secrets.compare_digest(
        x_chat_key.encode(), access_key.encode()
    ):
        raise HTTPException(401, "Unauthorized")

    url = os.getenv("N8N_CHAT_URL")
    username = os.getenv("N8N_CHAT_USERNAME")
    password = os.getenv("N8N_CHAT_PASSWORD")

    if not all([url, username, password]):
        raise HTTPException(503, "AI service unavailable")

    session_id = str(request.session_id or uuid4())

    credentials = base64.b64encode(
        f"{username}:{password}".encode()
    ).decode()

    payload = json.dumps({
        "action": "sendMessage",
        "sessionId": session_id,
        "chatInput": request.message
    }).encode()

    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Basic {credentials}"
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(req, timeout=60) as response:
            result = json.loads(response.read())

        if isinstance(result, list):
            result = result[0] if result else {}

        reply = result.get("output") or result.get("text")

        if not isinstance(reply, str):
            raise ValueError("Invalid AI response")

        return {
            "success": True,
            "reply": reply,
            "session_id": session_id
        }

    except Exception:
        raise HTTPException(502, "AI assistant unavailable")
