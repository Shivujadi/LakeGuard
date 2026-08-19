import datetime
from typing import List, Optional, Any, Dict
from pydantic import BaseModel, ConfigDict

class StandardResponse(BaseModel):
    success: bool = True
    data: Optional[Any] = None
    message: str = "Operation completed successfully"

# Camera Schemas
class CameraBase(BaseModel):
    camera_id: str
    name: str
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str = "Online"
    monitoring_enabled: bool = True

class CameraCreate(CameraBase):
    pass

class CameraUpdateStatus(BaseModel):
    status: Optional[str] = None
    monitoring_enabled: Optional[bool] = None

class CameraOut(CameraBase):
    id: int
    last_seen: datetime.datetime
    created_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)

# Incident Schemas
class IncidentBase(BaseModel):
    camera_id: str
    location: str
    event_type: str = "suspected_dumping"
    confidence: float
    severity: str = "High"
    evidence_image: str
    description: Optional[str] = None

class IncidentCreate(IncidentBase):
    timestamp: Optional[datetime.datetime] = None

class IncidentStatusUpdate(BaseModel):
    status: str
    notes: Optional[str] = None

class IncidentOut(IncidentBase):
    id: int
    incident_id: str
    timestamp: datetime.datetime
    status: str
    created_at: datetime.datetime
    updated_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)

# Detection Event Schemas
class DetectionEventBase(BaseModel):
    camera_id: str
    event_type: str = "suspected_dumping"
    confidence: float
    person_detected: bool = True
    waste_detected: bool = True
    restricted_zone: bool = True
    evidence_image: Optional[str] = None

class DetectionEventCreate(DetectionEventBase):
    timestamp: Optional[datetime.datetime] = None

class DetectionEventOut(DetectionEventBase):
    id: int
    timestamp: datetime.datetime
    incident_id: Optional[str] = None
    created_at: datetime.datetime

    model_config = ConfigDict(from_attributes=True)

class SimulationRequest(BaseModel):
    camera_id: str = "LAKE-NORTH-01"
    event_type: str = "suspected_dumping"
    confidence: float = 0.91
    location: Optional[str] = None
    severity: Optional[str] = "High"

class DashboardStats(BaseModel):
    total_incidents: int
    incidents_today: int
    pending_verification: int
    verified_incidents: int
    resolved_incidents: int
    false_alerts: int
    active_cameras: str
    avg_confidence: float

class HotspotInfo(BaseModel):
    location: str
    camera_id: str
    count: int
    percentage: float

class IncidentTrendItem(BaseModel):
    date: str
    total: int
    pending: int
    verified: int
    resolved: int
