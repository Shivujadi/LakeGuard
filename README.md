# LakeGuard — AI-Powered Lake Dumping Monitoring & Authority Action Platform

> **Transforming lake protection from awareness campaigns into a monitoring and accountability workflow.**

LakeGuard is a community and municipal monitoring platform designed to address illegal garbage dumping around village lakes.

---

## 1. Project Context & Value Proposition

### Real-World Context
* A village lake was previously an important water resource.
* Despite multiple awareness campaigns, nearby commercial businesses (e.g., hair-cutting shops, chicken markets) continue dumping waste near the lake boundary due to a lack of continuous monitoring.
* The village lake currently lacks CCTV infrastructure.
* **LakeGuard** creates a digital monitoring layer that processes CCTV feeds, flags suspected dumping events, captures evidence snapshots, and presents actionable reports to municipal authorities.

### Core Principle & Ethical Guardrails
* **HUMAN-IN-THE-LOOP**: LakeGuard does **NOT** automatically accuse, fine, or punish individuals.
* **NO FACIAL RECOGNITION**: The AI only detects restricted zone entry, human presence, and waste disposal events. It does not perform facial recognition or identity matching.
* **AUTHORITY ACTIONS**: Final verification and enforcement decisions rest entirely with authorized human municipal officers (**DETECT → CAPTURE EVIDENCE → REPORT → VERIFY → ACT → RESOLVE**).

---

## 2. Architecture & Extensibility

LakeGuard features a clean abstraction separating:
`Camera Source → Detection Engine → Incident API → Database → Authority UI`

### Current MVP Architecture
```mermaid
graph TD
    A[Simulated Camera Feeds] --> B[MockDetectionEngine / AI Heuristics]
    B --> C[FastAPI Backend / REST API]
    C --> D[(SQLite Database / SQLAlchemy)]
    C --> E[FastAPI Static Evidence Server]
    D --> F[React Municipal Authority UI]
    E --> F
    F --> G[Authority Review: Verify / Mark False Alert / Resolve]
```

### Future Municipal CCTV Deployment Architecture
```mermaid
graph TD
    A[Municipal IP CCTV Cameras] -->|RTSP Stream| B[CameraSource Abstraction]
    B --> C[YOLODetectionEngine / OpenCV]
    C --> D[LakeGuard FastAPI Service]
    D --> E[(PostgreSQL Database)]
    D --> F[Notification Service / Alert Webhooks]
    E --> G[Municipal Authority Dashboard]
    G --> H[Enforcement Action & Resolution]
```

---

## 3. Technology Stack

* **Backend**: Python 3.10+, FastAPI, Pydantic v2, SQLAlchemy ORM, SQLite (PostgreSQL ready), Pytest, Pillow.
* **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4, React Router v6, Recharts, Lucide React icons.
* **Computer Vision / AI**: Modular `CameraSource` (`SampleVideoSource`, `RTSPCameraSource`) and `DetectionEngine` (`MockDetectionEngine`, `YOLODetectionEngine`).

---

## 4. Key Application Features

1. **Dashboard (`/`)**:
   - Live KPI cards: Total Incidents, Incidents Today, Pending Verification, Resolved, Active Cameras, Average Detection Confidence.
   - Interactive Recharts visuals: 7/30 day incident activity line chart, status distribution donut chart, severity distribution.
   - Interactive Geospatial Lake Map: Visualizes camera pins (`LAKE-NORTH-01`, `LAKE-EAST-01`, `LAKE-SOUTH-01`, `LAKE-WEST-01`) and dumping hotspot circles.
   - Recent Suspected Dumping Incidents log.

2. **Live Monitoring (`/monitoring`)**:
   - Multi-camera selector grid.
   - **Simulated CCTV Feed** player with live canvas rendering of AI bounding boxes (`Person Detected`, `Discarded Waste`, `Restricted Zone A`).
   - Live detection telemetry sidebar.
   - **Simulate Dumping Event** button for instant demo triggers (`POST /api/detection/simulate`).

3. **Incident Management (`/incidents`)**:
   - Filter by status (`Pending Review`, `Verified`, `Resolved`, `False Alert`), severity (`Low`, `Medium`, `High`, `Critical`).
   - Search by Incident ID, location, or camera ID.
   - Sort by newest, oldest, confidence, and severity.

4. **Incident Details (`/incidents/:id`)**:
   - High-res CCTV evidence frame snapshot view served via FastAPI static mount.
   - AI automated heuristics breakdown panel.
   - Municipal Authority Action Buttons: **Verify Incident**, **Mark False Alert**, **Mark Resolved** (persists changes to backend database instantly).
   - Ethical safeguard disclaimer notice.

5. **Cameras (`/cameras`)**:
   - Grid of monitored CCTV nodes with status badges (Online/Offline), last active time, and toggle AI monitoring on/off.

6. **Analytics (`/analytics`)**:
   - Dumping hotspot ranking.
   - Estimated waste type classification (Salon waste, poultry offal, plastic packaging, construction debris).
   - Time of day dumping distribution.
   - Automated data-driven suggestion banner.

7. **Settings (`/settings`)**:
   - Detection confidence slider, simulation engine controls, and system architecture specifications.

---

## 5. Local Setup & Execution Guide

### Prerequisites
- Python 3.9+
- Node.js v18+ and npm

### 1. Backend Setup & Execution
```bash
cd backend

# Create Python virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run Database Seed Script (Populates 4 cameras, 20 sample incidents, static evidence frames)
python3 -m app.seed

# Start FastAPI Backend Server
PYTHONPATH=. uvicorn app.main:app --host 0.0.0.0 --port 8000
```
- API Base URL: `http://localhost:8000/api`
- Interactive Swagger Documentation: `http://localhost:8000/docs`

### 2. Running Pytest Suite
```bash
cd backend
PYTHONPATH=. venv/bin/pytest tests/ -v
```

### 3. Frontend Setup & Execution
```bash
cd frontend

# Install npm dependencies
npm install

# Start Vite Development Server
npm run dev
```
- Frontend UI URL: `http://localhost:5173/`

---

## 6. Environment Variables

### Backend (`backend/.env`)
```env
DATABASE_URL=sqlite:///./lakeguard.db
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000
```

### Frontend (`frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:8000
```

---

## 7. Production Build & Deployment

### Production Frontend Build
```bash
cd frontend
npm run build
```
The optimized static bundle will be generated in `frontend/dist`. Can be deployed to Vercel, Netlify, or AWS CloudFront.

### Production Backend Deployment
```bash
cd backend
PYTHONPATH=. uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```
Can be deployed to Render, Railway, DigitalOcean, or AWS EC2. Replace SQLite with PostgreSQL URL in `DATABASE_URL` for high concurrency production deployments.

---

## 8. Demonstration Workflow (Step-by-Step)

1. Open **Dashboard** at `http://localhost:5173/`. Observe initial KPIs (22 Incidents, 7 Pending Review, 7 Resolved).
2. Open **Live Monitoring** (`/monitoring`). Observe the simulated CCTV canvas stream with live AI bounding box overlays.
3. Click **Simulate Detection** (or the header **Simulate Detection** button).
4. System displays red alert banner: `🚨 SUSPECTED DUMPING DETECTED`.
5. Backend creates new incident (e.g. `INC-0023`).
6. Open **Incidents** (`/incidents`). Confirm `INC-0023` appears at the top.
7. Click `INC-0023` to open **Incident Details**. Observe evidence frame snapshot and AI telemetry.
8. Click **Verify Incident** -> Status updates to `Verified`.
9. Click **Mark Resolved** -> Status updates to `Resolved`.
10. Return to **Dashboard** -> Observe total incidents count incremented to 23 and Resolved count updated to 8.

---

## 9. Ethical & Privacy Safeguards
* No facial recognition or biometric identification.
* Frames are labeled as "Suspected Dumping Event".
* Final verification and administrative action require human authority authorization.
