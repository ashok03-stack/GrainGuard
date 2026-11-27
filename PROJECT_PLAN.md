# Project plan

Phase 1 only. Later phases add code. Do not skip ahead inside a single change.

## 1. Architecture

Three processes on one machine:

1. **React** renders the dashboard and sends JSON to Spring Boot.
2. **Spring Boot** checks the JWT, validates input, reads and writes MySQL, and calls the AI service over HTTP.
3. **FastAPI** accepts an image plus environmental numbers and returns a prediction. It does not talk to MySQL.

Why Java stays in the middle: authentication, roles, and stored batch history belong in one place. The Python process can be replaced or retrained without moving user accounts.

A prediction response will look like this once Phase 12 exists (shape only, not a live API yet):

```json
{
  "probability": 0.0,
  "riskLevel": "HEALTHY",
  "uncertainty": 0.0,
  "reliability": "demonstration",
  "factors": [],
  "actions": [],
  "pipeline": "demo"
}
```

`probability` is the model's spoilage score. `uncertainty` is a separate number that says how unstable that score is. They are not the same thing. `pipeline` is `demo` until a model has actually been trained and evaluated.

## 2. Folder structure

Created now:

```
frontend/
backend/
ai-service/
.env.example
.gitignore
README.md
PROJECT_PLAN.md
```

Created later, inside those folders, not as empty trees today:

```
frontend/src/
  components/     shared cards, tables, risk badges
  pages/          Login, Dashboard, Detection, Batches, Monitoring, Predictions, History, Reports
  api/            functions that call Spring Boot

backend/src/main/java/.../
  controller/     HTTP endpoints
  service/        business rules
  repository/     database access
  entity/         tables: User, GrainBatch, SensorReading, GrainImage, SpoilagePrediction, PredictionExplanation
  security/       JWT filter and roles ADMIN, STORAGE_MANAGER

ai-service/app/
  demo/           labelled demonstration pipeline
  training/       real training code, kept separate from demo
  inference/      image, environment, and combined prediction
```

Planned tables (Phase 5). One row belongs to one parent. No extra lookup tables until a real need appears.

| Entity | Holds | Belongs to |
| --- | --- | --- |
| User | email, password hash, role | — |
| GrainBatch | batch code, grain type, location, storage date | User (created by) |
| SensorReading | temperature, humidity, moisture, duration | GrainBatch |
| GrainImage | file path, original filename, content type | GrainBatch |
| SpoilagePrediction | probability, risk, uncertainty, pipeline name | GrainBatch |
| PredictionExplanation | factor name, contribution, recommended action | SpoilagePrediction |

Each table gets an id, `created_at`, and `updated_at`.

## 3. Installations and dependencies

### Already installed

| Tool | Found version | Used for |
| --- | --- | --- |
| Node.js | 22.11.0 | Frontend |
| npm | 10.9.0 | Frontend packages |
| JDK | 25.0.5 (`javac` present) | Backend |
| Python | 3.14.4 | AI service |
| pip | 26.0.1 | Python packages |
| Git | 2.53.0 | Version control |

### Install before the phase that needs them

| Tool | Needed in | Notes |
| --- | --- | --- |
| Maven 3.9+ | Phase 4 | `mvn` is not on PATH. Spring Initializr can also add `mvnw` so Maven does not have to be installed globally. |
| MySQL Server 8 | Phase 5 | `mysql` is not on PATH. Create database `grain_spoilage` and a user. Password goes in `.env` only. |
| JDK 25 LTS | Installed | Backend targets Java 25. |

Python 3.14 has PyTorch wheels (2.10 and later). Use a virtual environment in `ai-service/.venv` so these packages stay out of the global Python install.

### Dependencies, added in the phase that first needs them

Frontend (Phase 2): `react`, `react-dom`, `vite`, `tailwindcss`, `recharts`, `react-router-dom`.

Backend (Phase 4–6, 14–15): Spring Boot 3.5+ with Spring Web, Spring Data JPA, Validation, Security. MySQL driver. A small JWT library (added in Phase 14, not before). OpenPDF or a similar library for PDF reports (Phase 15 only).

AI service (Phase 7 onward): `fastapi`, `uvicorn`, `python-multipart`, `pillow`, `opencv-python-headless`, `numpy`, `scikit-learn`, `torch`, `shap`. Grad-CAM is added only when a real CNN exists (Phase 11). No package is installed in Phase 1.

## 4. Roadmap

| Phase | Outcome | Starts when |
| --- | --- | --- |
| 1 | This plan and the three folders | Done |
| 2 | Vite + React + Tailwind shell and the eight pages with sample data | Done |
| 3 | Java backend learning guide and domain model preparation | Done |
| 4 | Spring Boot project, health endpoint, error handling | Done |
| 5 | MySQL, JPA entities, repositories | Done |
| 6 | Batch, sensor, and image-metadata APIs | Done |
| 7 | FastAPI app with a `/health` route | Done |
| 8 | Image checks and a documented demo dataset folder | ✅ Done – pipeline built, auto-downloader implemented, 5 datasets documented (CC BY 4.0 / CC0); images pending internet access |
| 9 | A small trainable baseline, evaluated only if data exists | Separate from the demo pipeline |
| 10 | One prediction function that accepts image features plus environment numbers | — |
| 11 | SHAP on tabular inputs; Grad-CAM only for a real CNN; uncertainty score | — |
| 12 | Spring Boot calls FastAPI and stores the result | — |
| 13 | React pages call Spring Boot instead of sample data | — |
| 14 | Register, login, logout, JWT, two roles | — |
| 15 | History filters and PDF download | — |
| 16 | Tests, basic run instructions, what is still a demo | — |

Phase 3 is taught inside the backend phases. A class is explained when it is added: what the class is for, why Controller / Service / Repository are split, and what each Spring annotation does. Basic syntax is not repeated every phase.

## 5. Rules that stay in force

- Inputs are validated on the API that receives them.
- Errors return a clear JSON body and an HTTP status. Stack traces stay in the server log.
- Credentials live in environment variables. `.env.example` lists names only.
- The demo pipeline stays in `ai-service/app/demo`. Training code stays in `ai-service/app/training`.
- A factor such as "visible mould" is returned only when the active pipeline actually produced that factor.
- One frontend, one backend, one AI service. No extra services.

## 6. Suggested local ports

| Service | Port |
| --- | --- |
| Vite | 5173 |
| Spring Boot | 8080 |
| FastAPI | 8000 |
| MySQL | 3306 |

This folder sits in OneDrive. That can lock `node_modules` and Maven `target` while they sync. If installs fail with file-in-use errors, pause OneDrive for this folder or move the repo outside OneDrive.
