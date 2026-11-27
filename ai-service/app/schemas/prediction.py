from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone


def current_utc_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class HealthResponse(BaseModel):
    status: str = Field(default="UP", description="Health status of AI service")
    service: str = Field(default="grainguard-ai-service", description="Service identifier")
    version: str = Field(default="0.1.0-alpha", description="Release version")
    model_status: str = Field(default="Demonstration Pipeline", description="Trained model status")
    timestamp: str = Field(default_factory=current_utc_iso)


class FactorContribution(BaseModel):
    factor: str = Field(description="Name of contributing environmental or visual factor")
    impact_score: float = Field(description="Relative impact contribution from -1.0 to +1.0")
    direction: str = Field(description="'increases_risk' or 'decreases_risk'")


class PredictionResponse(BaseModel):
    pipeline_type: str = Field(
        default="demonstration",
        description="Explicit identifier indicating whether output is from a demonstration baseline or trained neural net"
    )
    is_trained_model: bool = Field(
        default=False,
        description="Boolean flag truthfully indicating that models are in baseline/demo state until trained in Phase 9-11"
    )
    grain_type: str = Field(description="Grain type evaluated")
    spoilage_probability: float = Field(
        description="Estimated probability of spoilage between 0.0 (healthy) and 1.0 (spoiled)"
    )
    condition_label: str = Field(description="Classified condition: 'Healthy', 'At-Risk', or 'Spoiled'")
    risk_level: str = Field(description="Risk classification: 'LOW', 'MEDIUM', 'HIGH', or 'CRITICAL'")
    uncertainty_score: float = Field(
        description="Quantified uncertainty estimate (0.0 = high confidence, 1.0 = maximum uncertainty)"
    )
    confidence_score: float = Field(description="1.0 - uncertainty_score")
    image_analyzed: bool = Field(description="Whether a valid grain image was supplied and processed")
    image_metadata: Optional[Dict[str, Any]] = Field(default=None, description="Image dimensions and format details")
    contributing_factors: List[FactorContribution] = Field(
        default_factory=list,
        description="Explainable breakdown of factors driving the prediction"
    )
    recommended_actions: List[str] = Field(
        default_factory=list,
        description="Actionable storage management recommendations"
    )
    predicted_at: str = Field(default_factory=current_utc_iso)
