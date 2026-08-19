import os
import random
import datetime
from PIL import Image, ImageDraw, ImageFont
from sqlalchemy.orm import Session
from app.database import Base, engine, SessionLocal
from app.models import Camera, Incident, DetectionEvent
from app.config import settings

def generate_evidence_images():
    """Generates synthetic surveillance evidence frames for prototype demonstration."""
    evidence_dir = os.path.join(settings.STATIC_DIR, "evidence")
    os.makedirs(evidence_dir, exist_ok=True)

    image_configs = [
        {"filename": "dumping_north_01.jpg", "title": "CAM LAKE-NORTH-01 [NORTH BOUNDARY]", "time": "19 AUG 2026 14:32:17", "zone": "RESTRICTED LAKE MARGIN"},
        {"filename": "dumping_east_01.jpg", "title": "CAM LAKE-EAST-01 [EAST BOUNDARY]", "time": "19 AUG 2026 11:15:04", "zone": "EAST DUMPING HOTSPOT"},
        {"filename": "dumping_south_01.jpg", "title": "CAM LAKE-SOUTH-01 [SOUTH ENTRANCE]", "time": "18 AUG 2026 23:45:12", "zone": "SOUTH DRAINAGE FEED"},
        {"filename": "dumping_west_01.jpg", "title": "CAM LAKE-WEST-01 [WEST BOUNDARY]", "time": "18 AUG 2026 05:20:41", "zone": "WEST SHORELINE ZONE"},
    ]

    for cfg in image_configs:
        file_path = os.path.join(evidence_dir, cfg["filename"])
        # Create dark CCTV-styled frame (800x450)
        img = Image.new("RGB", (800, 450), color=(15, 23, 42)) # Slate dark background
        draw = ImageDraw.Draw(img)

        # Draw grid lines for surveillance look
        for x in range(0, 800, 80):
            draw.line([(x, 0), (x, 450)], fill=(30, 41, 59), width=1)
        for y in range(0, 450, 60):
            draw.line([(0, y), (800, y)], fill=(30, 41, 59), width=1)

        # Simulated water / lake region
        draw.polygon([(0, 250), (800, 220), (800, 450), (0, 450)], fill=(16, 42, 66))

        # Shoreline boundary line
        draw.line([(0, 250), (800, 220)], fill=(56, 189, 248), width=3)

        # Restricted Zone Bounding Box (Amber dash/outline)
        draw.rectangle([120, 100, 680, 360], outline=(245, 158, 11), width=2)
        draw.text((130, 105), "AI RESTRICTED MONITORING ZONE", fill=(245, 158, 11))

        # Person Bounding Box (Blue)
        draw.rectangle([220, 140, 360, 340], outline=(59, 130, 246), width=3)
        draw.text((225, 145), "PERSON [CONF: 94%]", fill=(59, 130, 246))

        # Waste Object Bounding Box (Red)
        draw.rectangle([340, 280, 480, 370], outline=(239, 68, 68), width=3)
        draw.text((345, 285), "DISCARDED WASTE [CONF: 91%]", fill=(239, 68, 68))

        # CCTV Telemetry Overlay Header
        draw.rectangle([0, 0, 800, 40], fill=(2, 6, 23))
        draw.text((15, 12), f"REC ● {cfg['title']} | {cfg['time']}", fill=(34, 197, 94))
        draw.text((620, 12), "LAKEGUARD AI ONLINE", fill=(148, 163, 184))

        # Alert Banner at bottom
        draw.rectangle([0, 410, 800, 450], fill=(153, 27, 27))
        draw.text((20, 420), f"🚨 SUSPECTED DUMPING EVENT DETECTED — {cfg['zone']} — EVIDENCE CAPTURED", fill=(255, 255, 255))

        img.save(file_path, "JPEG")

def seed_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    print("Generating evidence image placeholders...")
    generate_evidence_images()

    print("Seeding Cameras...")
    cameras_data = [
        {
            "camera_id": "LAKE-NORTH-01",
            "name": "North Boundary Camera 01",
            "location": "North Lake Boundary (Near Hair Shop Cluster)",
            "latitude": 12.9716,
            "longitude": 77.5946,
            "status": "Online",
            "monitoring_enabled": True
        },
        {
            "camera_id": "LAKE-EAST-01",
            "name": "East Boundary Camera 01",
            "location": "East Lake Boundary (Near Chicken Market)",
            "latitude": 12.9725,
            "longitude": 77.5960,
            "status": "Online",
            "monitoring_enabled": True
        },
        {
            "camera_id": "LAKE-SOUTH-01",
            "name": "South Entrance Camera 01",
            "location": "South Lake Entrance Drain",
            "latitude": 12.9690,
            "longitude": 77.5930,
            "status": "Online",
            "monitoring_enabled": True
        },
        {
            "camera_id": "LAKE-WEST-01",
            "name": "West Boundary Camera 01",
            "location": "West Boundary Shoreline",
            "latitude": 12.9705,
            "longitude": 77.5910,
            "status": "Offline",
            "monitoring_enabled": False
        }
    ]

    for c in cameras_data:
        cam = Camera(**c)
        db.add(cam)
    db.commit()

    print("Seeding 20 realistic Incidents & Detection Events...")
    sample_images = [
        "/static/evidence/dumping_north_01.jpg",
        "/static/evidence/dumping_east_01.jpg",
        "/static/evidence/dumping_south_01.jpg",
        "/static/evidence/dumping_west_01.jpg"
    ]

    severities = ["Low", "Medium", "High", "Critical"]
    statuses = ["Pending Review", "Verified", "Resolved", "False Alert"]
    
    incident_configs = [
        ("LAKE-NORTH-01", "North Lake Boundary", "High", "Pending Review", 0.94, "Suspected hair shop organic waste bag left near lake marker."),
        ("LAKE-NORTH-01", "North Lake Boundary", "Critical", "Pending Review", 0.91, "Repeated dumping of commercial waste sacks at north embankment."),
        ("LAKE-EAST-01", "East Boundary", "High", "Verified", 0.89, "Poultry waste dumping flagged during early morning hours."),
        ("LAKE-EAST-01", "East Boundary", "Medium", "Resolved", 0.92, "Plastic bin disposal flagged; municipal warning issued."),
        ("LAKE-SOUTH-01", "South Entrance", "High", "Verified", 0.95, "Liquid/solid waste bucket tipping into lake inlet."),
        ("LAKE-NORTH-01", "North Lake Boundary", "Low", "False Alert", 0.76, "Brief stop by pedestrian with bag; no waste deposited."),
        ("LAKE-WEST-01", "West Boundary", "Medium", "Resolved", 0.88, "Debris dumped by repair worker; cleaned and resolved."),
        ("LAKE-NORTH-01", "North Lake Boundary", "High", "Resolved", 0.93, "Commercial waste dumping verified by ward officer; site cleared."),
        ("LAKE-EAST-01", "East Boundary", "Critical", "Pending Review", 0.96, "Large sack disposal near drainage outlet."),
        ("LAKE-SOUTH-01", "South Entrance", "Medium", "Verified", 0.87, "Garbage bag left near south fencing."),
        ("LAKE-NORTH-01", "North Lake Boundary", "High", "Pending Review", 0.92, "Nighttime dumping event detected."),
        ("LAKE-EAST-01", "East Boundary", "Low", "Resolved", 0.85, "Vendor cardboard boxes left near curb; resolved by committee."),
        ("LAKE-SOUTH-01", "South Entrance", "High", "Resolved", 0.90, "Offal disposal caught on South cam; penalty action requested."),
        ("LAKE-NORTH-01", "North Lake Boundary", "Critical", "Pending Review", 0.97, "Multiple waste bags deposited near water edge."),
        ("LAKE-WEST-01", "West Boundary", "Medium", "False Alert", 0.72, "Maintenance worker placed tools on grass margin."),
        ("LAKE-EAST-01", "East Boundary", "High", "Verified", 0.91, "Early morning waste dump caught on East camera."),
        ("LAKE-NORTH-01", "North Lake Boundary", "Medium", "Resolved", 0.89, "Waste dumping verified and cleaned up by lake protection volunteers."),
        ("LAKE-SOUTH-01", "South Entrance", "High", "Pending Review", 0.93, "Suspected commercial waste disposal into inlet channel."),
        ("LAKE-EAST-01", "East Boundary", "Low", "False Alert", 0.68, "Dog walker stopped near camera boundary."),
        ("LAKE-NORTH-01", "North Lake Boundary", "High", "Verified", 0.94, "Hair salon waste sacks dumped at north lake boundary.")
    ]

    now = datetime.datetime.utcnow()
    for idx, (cam_id, loc, sev, stat, conf, desc) in enumerate(incident_configs, start=1):
        inc_id = f"INC-{idx:04d}"
        days_ago = (20 - idx) * 0.4
        ts = now - datetime.timedelta(days=days_ago, hours=random.randint(0, 5))
        img_path = random.choice(sample_images)

        inc = Incident(
            incident_id=inc_id,
            camera_id=cam_id,
            location=loc,
            timestamp=ts,
            event_type="suspected_dumping",
            confidence=conf,
            severity=sev,
            evidence_image=img_path,
            status=stat,
            description=desc,
            created_at=ts,
            updated_at=ts
        )
        db.add(inc)

        det = DetectionEvent(
            camera_id=cam_id,
            timestamp=ts,
            event_type="suspected_dumping",
            confidence=conf,
            person_detected=True,
            waste_detected=True,
            restricted_zone=True,
            evidence_image=img_path,
            incident_id=inc_id,
            created_at=ts
        )
        db.add(det)

    db.commit()
    print(f"Successfully seeded database with {len(cameras_data)} cameras and {len(incident_configs)} incidents!")
    db.close()

if __name__ == "__main__":
    seed_database()
