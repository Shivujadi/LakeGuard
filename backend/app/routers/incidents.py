from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import crud, schemas

router = APIRouter(prefix="/incidents", tags=["Incidents"])

@router.get("", response_model=schemas.StandardResponse, summary="List incidents with filtering and search")
def list_incidents(
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[str] = Query(None, alias="status"),
    severity: Optional[str] = None,
    camera_id: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    incidents = crud.get_incidents(
        db,
        skip=skip,
        limit=limit,
        status=status_filter,
        severity=severity,
        camera_id=camera_id,
        search=search
    )
    # Serialize schemas
    data = [schemas.IncidentOut.model_validate(inc) for inc in incidents]
    return schemas.StandardResponse(
        success=True,
        data=data,
        message=f"Retrieved {len(data)} incidents"
    )

@router.get("/{incident_id}", response_model=schemas.StandardResponse, summary="Get single incident details")
def get_incident(incident_id: str, db: Session = Depends(get_db)):
    incident = crud.get_incident_by_id(db, incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found")
    
    return schemas.StandardResponse(
        success=True,
        data=schemas.IncidentOut.model_validate(incident),
        message="Incident retrieved successfully"
    )

@router.post("", response_model=schemas.StandardResponse, status_code=status.HTTP_201_CREATED, summary="Create a new incident")
def create_incident(incident_in: schemas.IncidentCreate, db: Session = Depends(get_db)):
    created = crud.create_incident(db, incident_in)
    return schemas.StandardResponse(
        success=True,
        data=schemas.IncidentOut.model_validate(created),
        message="Incident created successfully"
    )

@router.patch("/{incident_id}/status", response_model=schemas.StandardResponse, summary="Update incident review status")
def update_status(
    incident_id: str,
    status_update: schemas.IncidentStatusUpdate,
    db: Session = Depends(get_db)
):
    updated = crud.update_incident_status(db, incident_id, status_update.status)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found")
    
    return schemas.StandardResponse(
        success=True,
        data=schemas.IncidentOut.model_validate(updated),
        message=f"Incident status updated to '{status_update.status}' successfully"
    )
