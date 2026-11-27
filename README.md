# AI Grain Spoilage Detection

A learning project that detects and predicts post-harvest grain spoilage from images, storage conditions, and batch metadata.

The browser talks only to a Java Spring Boot API. Spring Boot stores data in MySQL and asks a separate Python service for image analysis and predictions. Python does not own users, batches, or the database.

## Architecture

```
React (Vite)  -->  Spring Boot  -->  MySQL
                       |
                       +-->  FastAPI (PyTorch, OpenCV, scikit-learn)
```

| Part | Responsibility |
| --- | --- |
| `frontend/` | Dashboard, forms, charts, image preview |
| `backend/` | Login, batches, sensor readings, reports, calls to the AI service |
| `ai-service/` | Image processing, prediction, uncertainty, explanations |

Risk labels are **Healthy**, **At-Risk**, and **Spoiled**. A prediction also returns a probability, an uncertainty score, a short explanation, and suggested actions.

Until a real dataset is trained and evaluated, the AI service will expose a **demonstration pipeline**. That pipeline is labelled as a demo. It is not described as a trained model and it does not report a made-up accuracy.

## Folder layout

```
frontend/       React app (created in Phase 2)
backend/        Spring Boot app (created in Phase 4)
ai-service/     FastAPI app (created in Phase 7)
.env.example    Variable names only; copy to .env locally
PROJECT_PLAN.md Phase list, installs, and data model
```

Application code is added one phase at a time. See `PROJECT_PLAN.md`.

## What you need installed

Already on this machine:

- Node.js 22 and npm
- JDK 24 (`java` and `javac`)
- Python 3.14 and pip
- Git

Still required before later phases:

- Maven (Phase 4), or the Maven Wrapper that Spring Initializr includes
- MySQL 8 (Phase 5)
- A Python virtual environment inside `ai-service/` (Phase 7)

Microsoft OpenJDK 25 LTS is installed and the backend targets Java 25. Set `JAVA_HOME` to the JDK 25 installation before running Maven commands.

## Run (after the matching phase exists)

Each service starts on its own:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080`
- AI service: `http://localhost:8000`

Do not put database passwords or JWT secrets in source files. Copy `.env.example` to `.env` and fill in local values.

### Start the frontend

From the `frontend/` folder:

```bash
npm install
npm run dev
```

Open http://localhost:5173. Sign in with any email and a password of at least 6 characters. The pages use sample data in the browser.

---

### Start the backend

> **Prerequisites**: JDK 25 installed. No global Maven required — the Maven Wrapper is included.

**Step 1 — Set JAVA_HOME** (required because the system `JAVA_HOME` may point to an old JDK):

```powershell
# PowerShell (Windows)
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-25.0.5.21-hotspot"
```

**Step 2 — Start the server:**

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

The first run downloads Maven 3.10.0 and all Spring Boot JARs (~100 MB total). Subsequent runs start in under 10 seconds.

**Step 3 — Verify it is running:**

| URL | Expected response |
|-----|-------------------|
| `http://localhost:8080/api/health` | `{"status":"UP","service":"grain-spoilage-backend",...}` |
| `http://localhost:8080/actuator/health` | `{"status":"UP","components":{...}}` |

**Run tests only (no server):**

```powershell
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-25.0.5.21-hotspot"
cd backend
.\mvnw.cmd "-Dspring.profiles.active=test" test
```

Expected: `Tests run: 16, Failures: 0, Errors: 0, Skipped: 0` — BUILD SUCCESS.

**Build a deployable JAR:**

```powershell
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-25.0.5.21-hotspot"
cd backend
.\mvnw.cmd package -DskipTests
& "$env:JAVA_HOME\bin\java.exe" -jar target\backend-0.0.1-SNAPSHOT.jar
```

---

### Start the Python AI Service

> **Prerequisites**: Python 3.11+ installed.

**Step 1 — Navigate to the AI service directory and activate virtual environment:**

```powershell
cd ai-service

# If virtual environment is not yet created:
py -3.14 -m venv .venv

# Activate in PowerShell:
.\.venv\Scripts\Activate.ps1
# (or call python directly: .\.venv\Scripts\python.exe)
```

**Step 2 — Install dependencies:**

```powershell
.\.venv\Scripts\pip.exe install -r requirements.txt
```

**Step 3 — Run the FastAPI server:**

```powershell
.\.venv\Scripts\uvicorn.exe app.main:app --host 0.0.0.0 --port 8000 --reload
```

The service will be live at `http://localhost:8000`:
- Interactive Swagger API docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`
- Prediction endpoint: `http://localhost:8000/predict` (POST multipart/form-data)

**Run Python test suite:**

```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

---

### Run the Dataset Pipeline (Phase 8)

> **Prerequisites**: Python virtual environment set up (`ai-service/.venv`).

**One-command pipeline** (download + preprocess + report):

```powershell
cd ai-service
.venv\Scripts\activate

# Full pipeline: auto-download datasets, preprocess, generate reports
python -m app.utils.run_phase8_pipeline
```

This script:
1. Attempts to download grain datasets from Zenodo (CC BY 4.0, no login required) and GitHub automatically.
2. Validates, deduplicates, and resizes all images to 224×224.
3. Creates a reproducible stratified 70/15/15 train/validation/test split.
4. Generates `datasets/reports/dataset_summary.csv` and `class_distribution.png`.

**If internet is unavailable**, place images manually:
- Healthy grain images → `ai-service/datasets/raw/healthy/`
- Spoiled grain images → `ai-service/datasets/raw/spoiled/`

Then run:
```powershell
python -m app.utils.dataset_preprocessor
```

**Verify tests:**
```powershell
python -m pytest tests/ -v
```
Expected: `4 passed` (pipeline unit tests) + `6 passed` (API tests).

---

## Current status

- **Phase 1 (Planning & Architecture)**: ✅ Complete.
- **Phase 2 (Frontend Development)**: ✅ Complete. Fully interactive React + Vite + Tailwind CSS dashboard with dark green sidebar, Lucide React icons, Recharts visualizations, and all 8 pages operating with realistic demonstration data.
- **Phase 3 (Java Preparation & Learning Guide)**: ✅ Complete. Created `JAVA_LEARNING_GUIDE.md` and `JAVA_PRACTICE.md` covering core Java, OOP, Collections, Streams, REST/Spring Boot architecture, and domain entity models.
- **Phase 4 (Spring Boot Initialization)**: ✅ Complete. Spring Boot 3.5.16 backend running on port 8080. `GET /api/health` verified. Global exception handler (400/404/500).
- **Phase 5 (MySQL & JPA Entities)**: ✅ Complete. Created all entities (`User`, `GrainBatch`, `SensorReading`, `GrainImage`, `SpoilagePrediction`), bi-directional relationships with cascading, 5 Spring Data `JpaRepository` interfaces, environment variable-driven MySQL profile, and zero-configuration `dev-h2` fallback.
- **Phase 6 (Java REST API Development)**: ✅ Complete. Built comprehensive Controller-Service-Repository architecture with DTOs, Bean Validation, pagination, search queries, and custom exception handling. Implemented and tested all endpoints for Batch, Sensor, Image, and Prediction operations. 16/16 test cases passing.
- **Phase 7 (Python FastAPI Service Initialization)**: ✅ Complete. Created FastAPI application with clean modular structure (`routes`, `services`, `schemas`, `utils`, `core`). Implemented `GET /health` and multimodal demonstration `POST /predict`. Input validation for image files and environmental metrics. Full CORS configuration and 6/6 pytest test cases passing.
- **Phase 8 (Dataset Preparation & Preprocessing Pipeline)**: ✅ Complete. Full preprocessing pipeline implemented in `ai-service/app/utils/`. Automatic dataset downloader targets 5 legally-licensed open datasets (Zenodo ×2, GitHub, Kaggle, Mendeley — all CC BY 4.0 or CC0). Pipeline performs SHA-256 deduplication, image validation, 224×224 resize, stratified 70/15/15 split with cross-split leakage verification. 4/4 unit tests passing. All report files generated. Dataset images pending — run `python -m app.utils.run_phase8_pipeline` on a machine with internet access to complete ingestion automatically.
