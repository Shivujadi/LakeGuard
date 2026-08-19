import datetime
import random
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, extract
from app.models import Camera, Incident, DetectionEvent
from app.schemas import CameraCreate, IncidentCreate, DetectionEventCreate, SimulationRequest

def get_cameras(db: Session):
    return db.query(Camera).all()

def get_camera_by_id(db: Session, camera_id: str):
    return db.query(Camera).filter(Camera.camera_id == camera_id).first()

def create_camera(db: Session, camera_in: CameraCreate):
    db_camera = Camera(**camera_in.model_dump())
    db.add(db_camera)
    db.commit()
    db.refresh(db_camera)
    return db_camera

def update_camera_status(db: Session, camera_id: str, status: str = None, monitoring_enabled: bool = None):
    camera = get_camera_by_id(db, camera_id)
    if not camera:
        return None
    if status is not None:
        camera.status = status
    if monitoring_enabled is not None:
        camera.monitoring_enabled = monitoring_enabled
    camera.last_seen = datetime.datetime.utcnow()
    db.commit()
    db.refresh(camera)
    return camera

def get_incidents(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    status: str = None,
    severity: str = None,
    camera_id: str = None,
    search: str = None
):
    query = db.query(Incident)
    if status:
        query = query.filter(Incident.status == status)
    if severity:
        query = query.filter(Incident.severity == severity)
    if camera_id:
        query = query.filter(Incident.camera_id == camera_id)
    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            (Incident.incident_id.like(search_fmt)) |
            (Incident.location.like(search_fmt)) |
            (Incident.camera_id.like(search_fmt))
        )
    return query.order_by(desc(Incident.timestamp)).offset(skip).limit(limit).all()

def get_incident_by_id(db: Session, incident_id: str):
    return db.query(Incident).filter(Incident.incident_id == incident_id).first()

def create_incident(db: Session, incident_in: IncidentCreate):
    # generate incident ID: INC-XXXX
    count = db.query(Incident).count() + 1
    generated_id = f"INC-{count:04d}"
    
    timestamp = incident_in.timestamp or datetime.datetime.utcnow()
    db_incident = Incident(
        incident_id=generated_id,
        camera_id=incident_in.camera_id,
        location=incident_in.location,
        timestamp=timestamp,
        event_type=incident_in.event_type,
        confidence=incident_in.confidence,
        severity=incident_in.severity,
        evidence_image=incident_in.evidence_image,
        status="Pending Review",
        description=incident_in.description or f"Suspected illegal waste dumping detected near {incident_in.location}."
    )
    db.add(db_incident)
    db.commit()
    db.refresh(db_incident)
    return db_incident

def update_incident_status(db: Session, incident_id: str, new_status: str):
    incident = get_incident_by_id(db, incident_id)
    if not incident:
        return None
    incident.status = new_status
    incident.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(incident)
    return incident

def create_detection_event(db: Session, event_in: DetectionEventCreate, incident_id: str = None):
    db_event = DetectionEvent(
        camera_id=event_in.camera_id,
        timestamp=event_in.timestamp or datetime.datetime.utcnow(),
        event_type=event_in.event_type,
        confidence=event_in.confidence,
        person_detected=event_in.person_detected,
        waste_detected=event_in.waste_detected,
        restricted_zone=event_in.restricted_zone,
        evidence_image=event_in.evidence_image,
        incident_id=incident_id
    )
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event

def simulate_detection_event(db: Session, sim_req: SimulationRequest):
    camera = get_camera_by_id(db, sim_req.camera_id)
    location = sim_req.location or (camera.location if camera else "North Lake Boundary")
    
    # Pick sample static evidence image
    sample_images = [
        "/static/evidence/dumping_north_01.jpg",
        "/static/evidence/dumping_east_01.jpg",
        "/static/evidence/dumping_south_01.jpg",
        "/static/evidence/dumping_west_01.jpg",
    ]
    chosen_image = random.choice(sample_images)

    # 1. Create Incident
    incident_in = IncidentCreate(
        camera_id=sim_req.camera_id,
        location=location,
        event_type=sim_req.event_type,
        confidence=sim_req.confidence,
        severity=sim_req.severity or "High",
        evidence_image=chosen_image,
        description=f"Automated detection flagged suspected dumping activity at {location}."
    )
    db_incident = create_incident(db, incident_in)

    # 2. Create Detection Event record
    det_in = DetectionEventCreate(
        camera_id=sim_req.camera_id,
        event_type=sim_req.event_type,
        confidence=sim_req.confidence,
        person_detected=True,
        waste_detected=True,
        restricted_zone=True,
        evidence_image=chosen_image
    )
    db_det = create_detection_event(db, det_in, incident_id=db_incident.incident_id)

    # Update camera last seen
    if camera:
        camera.last_seen = datetime.datetime.utcnow()
        db.commit()

    return db_incident, db_det

def get_dashboard_stats(db: Session):
    total = db.query(Incident).count()
    today_start = datetime.datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_count = db.query(Incident).filter(Incident.timestamp >= today_start).count()
    pending = db.query(Incident).filter(Incident.status == "Pending Review").count()
    verified = db.query(Incident).filter(Incident.status == "Verified").count()
    resolved = db.query(Incident).filter(Incident.status == "Resolved").count()
    false_alerts = db.query(Incident).filter(Incident.status == "False Alert").count()

    total_cameras = db.query(Camera).count()
    online_cameras = db.query(Camera).filter(Camera.status == "Online").count()
    active_cameras_str = f"{online_cameras} / {total_cameras}"

    avg_conf_res = db.query(func.avg(Incident.confidence)).scalar()
    avg_conf = round(float(avg_conf_res), 2) if avg_conf_res else 0.88

    return {
        "total_incidents": total,
        "incidents_today": today_count,
        "pending_verification": pending,
        "verified_incidents": verified,
        "resolved_incidents": resolved,
        "false_alerts": false_alerts,
        "active_cameras": active_cameras_str,
        "avg_confidence": avg_conf
    }

def get_hotspot_data(db: Session):
    # Group by location
    results = db.query(
        Incident.location,
        Incident.camera_id,
        func.count(Incident.id).label("count")
    ).group_by(Incident.location).all()

    total = sum([r.count for r in results]) or 1
    hotspots = []
    for r in sorted(results, key=lambda x: x.count, reverse=True):
        pct = round((r.count / total) * 100, 1)
        hotspots.append({
            "location": r.location,
            "camera_id": r.camera_id,
            "count": r.count,
            "percentage": pct
        })
    return hotspots

def get_incident_trends(db: Session, days: int = 7):
    # Generate past N days trend
    today = datetime.date.today()
    trends = []
    for i in range(days - 1, -1, -1):
        d = today - datetime.timedelta(days=i)
        d_start = datetime.datetime.combine(d, datetime.time.min)
        d_end = datetime.datetime.combine(d, datetime.time.max)

        day_incidents = db.query(Incident).filter(Incident.timestamp >= d_start, Incident.timestamp <= d_end).all()
        t_cnt = len(day_incidents)
        p_cnt = len([x for x in day_incidents if x.status == "Pending Review"])
        v_cnt = len([x for x in day_incidents if x.status == "Verified"])
        r_cnt = len([x for x in day_incidents if x.status == "Resolved"])

        trends.append({
            "date": d.strftime("%d %b"),
            "total": t_cnt,
            "pending": p_cnt,
            "verified": v_cnt,
            "resolved": r_cnt
        })
    return trends
