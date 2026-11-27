import io
import numpy as np
from PIL import Image
from typing import Dict, Any, List
from app.schemas.prediction import PredictionResponse, FactorContribution


def calculate_risk_level(probability: float) -> str:
    """
    Standard risk classification as specified in Phase 16:
    Low Risk: 0 - 30%
    Medium Risk: Above 30% to 60%
    High Risk: Above 60% to 80%
    Critical Risk: Above 80% to 100%
    """
    if probability <= 0.30:
        return "LOW"
    elif probability <= 0.60:
        return "MEDIUM"
    elif probability <= 0.80:
        return "HIGH"
    else:
        return "CRITICAL"


def determine_condition_label(risk_level: str) -> str:
    if risk_level == "LOW":
        return "Healthy"
    elif risk_level in ["MEDIUM", "HIGH"]:
        return "At-Risk"
    else:
        return "Spoiled"


class DemoPredictionService:
    """
    Demonstration baseline prediction service (Phase 7).
    Transparently labelled as a demonstration baseline until PyTorch CNN
    and tabular models are trained in Phases 9 through 11.
    """

    def generate_demo_prediction(
        self,
        grain_type: str,
        temperature: float,
        humidity: float,
        moisture_content: float,
        storage_duration_days: int = 0,
        image_bytes: bytes = None,
        image_metadata: Dict[str, Any] = None
    ) -> PredictionResponse:
        factors: List[FactorContribution] = []
        actions: List[str] = []

        # 1. Environmental risk component calculation
        # Optimal storage baseline: Temp < 20°C, Humidity < 65%, Moisture < 14%
        temp_factor = max(0.0, (temperature - 20.0) / 25.0)  # normalized 0..1
        humidity_factor = max(0.0, (humidity - 60.0) / 40.0)
        moisture_factor = max(0.0, (moisture_content - 13.5) / 10.0)
        duration_factor = min(1.0, storage_duration_days / 180.0)

        # Baseline weighted contribution
        env_score = (
            0.35 * moisture_factor +
            0.30 * humidity_factor +
            0.25 * temp_factor +
            0.10 * duration_factor
        )

        # 2. Image heuristic component (if image supplied)
        img_score = 0.0
        if image_bytes:
            try:
                with Image.open(io.BytesIO(image_bytes)) as img:
                    img_rgb = img.convert("RGB").resize((64, 64))
                    arr = np.array(img_rgb)
                    # Simple color variance & darkness indicator (placeholder for CNN embeddings)
                    mean_val = float(np.mean(arr))
                    std_val = float(np.std(arr))
                    # Stained / discolored grains typically have higher color variance
                    img_score = min(1.0, max(0.0, (std_val - 25.0) / 40.0))
            except Exception:
                img_score = 0.2

            factors.append(FactorContribution(
                factor="Grain Surface Visual Color Variance",
                impact_score=round(img_score * 0.3, 3),
                direction="increases_risk" if img_score > 0.4 else "decreases_risk"
            ))

        # Combined spoilage probability
        if image_bytes:
            raw_prob = (0.60 * env_score) + (0.40 * img_score)
        else:
            raw_prob = env_score

        spoilage_prob = float(np.clip(raw_prob, 0.05, 0.98))
        spoilage_prob = round(spoilage_prob, 4)

        # Explainable factors
        if moisture_content > 14.5:
            factors.append(FactorContribution(
                factor="High Grain Moisture Content",
                impact_score=round(moisture_factor * 0.4, 3),
                direction="increases_risk"
            ))
            actions.append(f"Initiate mechanical grain aeration to reduce moisture below 13.5% (current: {moisture_content}%).")

        if humidity > 70.0:
            factors.append(FactorContribution(
                factor="Elevated Storage Relative Humidity",
                impact_score=round(humidity_factor * 0.3, 3),
                direction="increases_risk"
            ))
            actions.append("Inspect ventilation shafts and reduce storage ambient humidity.")

        if temperature > 28.0:
            factors.append(FactorContribution(
                factor="Storage High Temperature Zone",
                impact_score=round(temp_factor * 0.25, 3),
                direction="increases_risk"
            ))
            actions.append("Activate cooling fans to lower core silo temperature below 22°C.")

        if not actions:
            actions.append("Maintain routine monitoring schedule. Environmental metrics within safe thresholds.")

        risk_level = calculate_risk_level(spoilage_prob)
        condition_label = determine_condition_label(risk_level)

        # Uncertainty estimation (baseline heuristic before Monte Carlo Dropout in Phase 11)
        # Predictions near the 0.5 decision boundary have inherently higher uncertainty
        boundary_distance = abs(spoilage_prob - 0.5)
        uncertainty = round(float(np.clip(0.40 - (boundary_distance * 0.5), 0.05, 0.45)), 3)
        confidence = round(1.0 - uncertainty, 3)

        return PredictionResponse(
            pipeline_type="demonstration",
            is_trained_model=False,
            grain_type=grain_type,
            spoilage_probability=spoilage_prob,
            condition_label=condition_label,
            risk_level=risk_level,
            uncertainty_score=uncertainty,
            confidence_score=confidence,
            image_analyzed=image_bytes is not None,
            image_metadata=image_metadata,
            contributing_factors=factors,
            recommended_actions=actions
        )


demo_prediction_service = DemoPredictionService()
