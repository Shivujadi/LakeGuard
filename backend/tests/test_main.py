import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.seed import seed_database

@pytest.fixture(scope="module", autouse=True)
def setup_test_db():
    seed_database()

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "LakeGuard" in data["service"]

def test_get_cameras():
    response = client.get("/api/cameras")
    assert response.status_code == 200
    res = response.json()
    assert res["success"] is True
    assert len(res["data"]) >= 4

def test_get_dashboard_stats():
    response = client.get("/api/dashboard/stats")
    assert response.status_code == 200
    res = response.json()
    assert res["success"] is True
    assert "total_incidents" in res["data"]
    assert "active_cameras" in res["data"]

def test_get_incidents():
    response = client.get("/api/incidents")
    assert response.status_code == 200
    res = response.json()
    assert res["success"] is True
    assert len(res["data"]) > 0

def test_create_and_update_incident():
    # 1. Create Incident
    payload = {
        "camera_id": "LAKE-NORTH-01",
        "location": "North Lake Boundary",
        "event_type": "suspected_dumping",
        "confidence": 0.95,
        "severity": "Critical",
        "evidence_image": "/static/evidence/dumping_north_01.jpg",
        "description": "Test Pytest Incident"
    }
    create_res = client.post("/api/incidents", json=payload)
    assert create_res.status_code == 201
    created_data = create_res.json()["data"]
    inc_id = created_data["incident_id"]
    assert created_data["status"] == "Pending Review"

    # 2. Get Single Incident
    get_res = client.get(f"/api/incidents/{inc_id}")
    assert get_res.status_code == 200
    assert get_res.json()["data"]["incident_id"] == inc_id

    # 3. Patch Status to Verified
    patch_res = client.patch(f"/api/incidents/{inc_id}/status", json={"status": "Verified"})
    assert patch_res.status_code == 200
    assert patch_res.json()["data"]["status"] == "Verified"

    # 4. Patch Status to Resolved
    patch_res2 = client.patch(f"/api/incidents/{inc_id}/status", json={"status": "Resolved"})
    assert patch_res2.status_code == 200
    assert patch_res2.json()["data"]["status"] == "Resolved"

def test_simulate_detection():
    sim_res = client.post("/api/detection/simulate", json={
        "camera_id": "LAKE-EAST-01",
        "event_type": "suspected_dumping",
        "confidence": 0.92
    })
    assert sim_res.status_code == 201
    res_json = sim_res.json()
    assert res_json["success"] is True
    assert "incident" in res_json["data"]
    assert res_json["data"]["incident"]["camera_id"] == "LAKE-EAST-01"
