from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import crud, schemas
from app.services.detection_engine import MockDetectionEngine

router = APIRouter(prefix="/detection", tags=["Detection & Simulation"])

mock_engine = MockDetectionEngine()

@router.post("/events", response_model=schemas.StandardResponse, summary="Ingest real-time detection telemetry")
def ingest_detection_event(event_in: schemas.DetectionEventCreate, db: Session = Depends(get_db)):
    # Create detection event
    created_event = crud.create_detection_event(db, event_in)
    return schemas.StandardResponse(
        success=True,
        data=schemas.DetectionEventOut.model_validate(created_event),
        message="Detection telemetry ingested successfully"
    )

@router.post("/simulate", response_model=schemas.StandardResponse, status_code=status.HTTP_201_CREATED, summary="Simulate a dumping detection event")
def simulate_detection(sim_req: schemas.SimulationRequest = schemas.SimulationRequest(), db: Session = Depends(get_db)):
    incident, det_event = crud.simulate_detection_event(db, sim_req)
    
    # Process mock bounding box telemetry
    frame_data = {"camera_id": sim_req.camera_id, "location": incident.location}
    telemetry = mock_engine.detect(frame_data)
    
    res_data = {
        "incident": schemas.IncidentOut.model_validate(incident),
        "detection_event": schemas.DetectionEventOut.model_validate(det_event),
        "telemetry": telemetry
    }

    return schemas.StandardResponse(
        success=True,
        data=res_data,
        message=f"🚨 SUSPECTED DUMPING DETECTED at {incident.location} ({incident.camera_id})"
    )
