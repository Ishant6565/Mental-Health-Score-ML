from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, ConfigDict

class HealthResponse(BaseModel):
    status: str = Field(..., description="Service health status")
    version: str = Field(..., description="Application version")
    model_loaded: bool = Field(..., description="Whether the ML pipeline is loaded")
    timestamp: str = Field(..., description="UTC timestamp of the check")

class FeatureContribution(BaseModel):
    feature: str = Field(..., description="Feature name")
    display_name: str = Field(..., description="Clean human-readable feature name")
    impact: float = Field(..., description="Attribution score / impact on prediction")
    direction: str = Field(..., description="'positive' (increases score) or 'negative' (decreases score)")
    user_value: Any = Field(..., description="User's input value for this feature")

class PredictionResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    predicted_mental_health_score: float = Field(
        ..., description="Estimated mental health score between 0.00 and 10.00"
    )
    score_band: str = Field(
        ..., description="Categorical wellness interpretation: 'Resilient', 'Balanced', or 'Strained'"
    )
    interpretation: str = Field(
        ..., description="Contextual narrative explanation of the predicted score"
    )
    confidence_interval: List[float] = Field(
        ..., description="Estimated 90% confidence range [lower_bound, upper_bound]"
    )
    model_version: str = Field(..., description="Active model version")
    top_positive_contributors: List[FeatureContribution] = Field(
        default_factory=list, description="Top factors pushing the score upwards (protective)"
    )
    top_negative_contributors: List[FeatureContribution] = Field(
        default_factory=list, description="Top factors pulling the score downwards (strain factors)"
    )
    request_id: Optional[str] = Field(None, description="Unique trace identifier for this prediction")
    disclaimer: str = Field(
        default="This score is an ML research estimate and does NOT constitute medical or psychiatric diagnosis."
    )

class BatchPredictionResponse(BaseModel):
    predictions: List[PredictionResponse] = Field(..., description="List of individual prediction responses")
    total_count: int = Field(..., description="Number of processed records")
    latency_ms: float = Field(..., description="Inference latency in milliseconds")
    model_version: str = Field(..., description="Active model version")
    request_id: Optional[str] = Field(None)

class ExplainResponse(BaseModel):
    predicted_score: float = Field(..., description="Estimated mental health score")
    population_baseline_score: float = Field(
        ..., description="Average baseline score in training dataset (6.23)"
    )
    contributions: List[FeatureContribution] = Field(
        ..., description="Ranked list of all localized feature contributions"
    )
    model_version: str = Field(..., description="Active model version")
    disclaimer: str = Field(
        default="Explanations reflect statistical model behavior, not medical causality."
    )

class ModelInfoResponse(BaseModel):
    model_name: str
    version: str
    training_date: str
    dataset: Dict[str, Any]
    metrics: Dict[str, float]
    hyperparameters: Dict[str, Any]
    top_features: List[Dict[str, Any]]
    disclaimer: str
