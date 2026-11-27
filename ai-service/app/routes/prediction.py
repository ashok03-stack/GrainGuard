from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from typing import Optional
from app.schemas.prediction import PredictionResponse
from app.utils.image_validator import validate_and_process_image
from app.services.prediction_service import demo_prediction_service

router = APIRouter(tags=["Prediction"])


@router.post("/predict", response_model=PredictionResponse)
async def predict_spoilage(
    grain_type: str = Form(..., description="Type of grain: Wheat, Corn, Rice, Barley, etc."),
    temperature: float = Form(..., description="Temperature in Celsius (-10 to 60)"),
    humidity: float = Form(..., description="Relative humidity in percentage (0 to 100)"),
    moisture_content: float = Form(..., description="Grain moisture content percentage (0 to 45)"),
    storage_duration_days: Optional[int] = Form(0, description="Storage duration in days"),
    image: Optional[UploadFile] = File(None, description="Optional uploaded grain photo for visual inspection")
):
    """
    POST /predict - Demonstrative AI Inference Endpoint.
    Accepts multimodal inputs (image file + environmental numbers).
    Validates physical boundaries and returns spoilage probability, risk level,
    uncertainty score, explainability factors, and recommendations.
    """
    # 1. Environmental Input Validations
    if not grain_type or not grain_type.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="grain_type cannot be blank."
        )

    if not (-20.0 <= temperature <= 70.0):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Temperature {temperature}°C is outside realistic boundaries (-20°C to 70°C)."
        )

    if not (0.0 <= humidity <= 100.0):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Relative humidity {humidity}% must be between 0% and 100%."
        )

    if not (0.0 <= moisture_content <= 50.0):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Moisture content {moisture_content}% must be between 0% and 50%."
        )

    if storage_duration_days < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="storage_duration_days cannot be negative."
        )

    # 2. Image Processing & Validation
    image_bytes = None
    image_metadata = None
    if image is not None and image.filename:
        image_bytes, image_metadata = await validate_and_process_image(image)

    # 3. Generate Demonstration Prediction
    result = demo_prediction_service.generate_demo_prediction(
        grain_type=grain_type.strip(),
        temperature=temperature,
        humidity=humidity,
        moisture_content=moisture_content,
        storage_duration_days=storage_duration_days,
        image_bytes=image_bytes,
        image_metadata=image_metadata
    )

    return result
