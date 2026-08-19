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
