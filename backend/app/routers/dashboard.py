from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import crud, schemas

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=schemas.StandardResponse, summary="Get dashboard KPI statistics")
def get_dashboard_stats(db: Session = Depends(get_db)):
    stats = crud.get_dashboard_stats(db)
    return schemas.StandardResponse(
        success=True,
        data=stats,
        message="Dashboard KPI statistics retrieved successfully"
    )

@router.get("/trends", response_model=schemas.StandardResponse, summary="Get incident trends over time")
def get_dashboard_trends(days: int = 7, db: Session = Depends(get_db)):
    trends = crud.get_incident_trends(db, days=days)
    return schemas.StandardResponse(
        success=True,
        data=trends,
        message="Incident trends retrieved successfully"
    )

@router.get("/hotspots", response_model=schemas.StandardResponse, summary="Get ranked dumping hotspots")
def get_dashboard_hotspots(db: Session = Depends(get_db)):
    hotspots = crud.get_hotspot_data(db)
    return schemas.StandardResponse(
        success=True,
        data=hotspots,
        message="Hotspot rankings retrieved successfully"
    )
