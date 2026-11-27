from fastapi import APIRouter
from app.schemas.prediction import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse)
async def get_health():
    """
    Health check endpoint for the FastAPI AI Service.
    Returns status, version, and clear indication of demo pipeline status.
    """
    return HealthResponse(
        status="UP",
        service="grainguard-ai-service",
        version="0.1.0-alpha",
        model_status="Demonstration Pipeline"
    )
