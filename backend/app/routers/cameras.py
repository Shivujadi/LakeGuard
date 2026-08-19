from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import crud, schemas

router = APIRouter(prefix="/cameras", tags=["Cameras"])

@router.get("", response_model=schemas.StandardResponse, summary="List all monitored cameras")
def list_cameras(db: Session = Depends(get_db)):
    cameras = crud.get_cameras(db)
    data = [schemas.CameraOut.model_validate(c) for c in cameras]
    return schemas.StandardResponse(
        success=True,
        data=data,
        message=f"Retrieved {len(data)} cameras"
    )

@router.get("/{camera_id}", response_model=schemas.StandardResponse, summary="Get camera metadata")
def get_camera(camera_id: str, db: Session = Depends(get_db)):
    camera = crud.get_camera_by_id(db, camera_id)
    if not camera:
        raise HTTPException(status_code=404, detail=f"Camera {camera_id} not found")
    return schemas.StandardResponse(
        success=True,
        data=schemas.CameraOut.model_validate(camera),
        message="Camera details retrieved successfully"
    )

@router.post("", response_model=schemas.StandardResponse, status_code=status.HTTP_201_CREATED, summary="Register a new camera")
def create_camera(camera_in: schemas.CameraCreate, db: Session = Depends(get_db)):
    existing = crud.get_camera_by_id(db, camera_in.camera_id)
    if existing:
        raise HTTPException(status_code=400, detail=f"Camera with ID {camera_in.camera_id} already exists")
    created = crud.create_camera(db, camera_in)
    return schemas.StandardResponse(
        success=True,
        data=schemas.CameraOut.model_validate(created),
        message="Camera registered successfully"
    )

@router.patch("/{camera_id}/status", response_model=schemas.StandardResponse, summary="Update camera status or toggle AI monitoring")
def update_camera_status(
    camera_id: str,
    update_in: schemas.CameraUpdateStatus,
    db: Session = Depends(get_db)
):
    updated = crud.update_camera_status(
        db,
        camera_id,
        status=update_in.status,
        monitoring_enabled=update_in.monitoring_enabled
    )
    if not updated:
        raise HTTPException(status_code=404, detail=f"Camera {camera_id} not found")
    return schemas.StandardResponse(
        success=True,
        data=schemas.CameraOut.model_validate(updated),
        message="Camera configuration updated successfully"
    )
