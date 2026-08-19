import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base

class Camera(Base):
    __tablename__ = "cameras"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    location = Column(String, nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    status = Column(String, default="Online") # Online, Offline, Maintenance
    monitoring_enabled = Column(Boolean, default=True)
    last_seen = Column(DateTime, default=datetime.datetime.utcnow)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    incidents = relationship("Incident", back_populates="camera")
    detection_events = relationship("DetectionEvent", back_populates="camera")

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(String, unique=True, index=True, nullable=False)
    camera_id = Column(String, ForeignKey("cameras.camera_id"), nullable=False)
    location = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    event_type = Column(String, default="suspected_dumping")
    confidence = Column(Float, nullable=False) # e.g. 0.91
    severity = Column(String, default="High") # Low, Medium, High, Critical
    evidence_image = Column(String, nullable=False)
    status = Column(String, default="Pending Review") # Pending Review, Verified, False Alert, Resolved
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    camera = relationship("Camera", back_populates="incidents")
    detection_events = relationship("DetectionEvent", back_populates="incident")

class DetectionEvent(Base):
    __tablename__ = "detection_events"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(String, ForeignKey("cameras.camera_id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    event_type = Column(String, default="suspected_dumping")
    confidence = Column(Float, nullable=False)
    person_detected = Column(Boolean, default=True)
    waste_detected = Column(Boolean, default=True)
    restricted_zone = Column(Boolean, default=True)
    evidence_image = Column(String, nullable=True)
    incident_id = Column(String, ForeignKey("incidents.incident_id"), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    camera = relationship("Camera", back_populates="detection_events")
    incident = relationship("Incident", back_populates="detection_events")
