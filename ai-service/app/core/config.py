import os
from typing import List


class Settings:
    PROJECT_NAME: str = "GrainGuard AI Service"
    PROJECT_VERSION: str = "0.1.0-alpha"
    HOST: str = os.getenv("AI_SERVICE_HOST", "0.0.0.0")
    PORT: int = int(os.getenv("AI_SERVICE_PORT", "8000"))
    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"

    # CORS settings allowing both React frontend (5173/5174) and Java backend (8080)
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
        "http://localhost:8080",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:8080",
        "*"
    ]


settings = Settings()
