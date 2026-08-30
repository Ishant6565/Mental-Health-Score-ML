from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from app.config import settings
from app.api.deps import get_predictor
from app.services.predictor import MentalHealthPredictor
from app.schemas.request import StudentDataInput, BatchPredictionInput
from app.schemas.response import (
    HealthResponse,
    ModelInfoResponse,
    PredictionResponse,
    BatchPredictionResponse,
    ExplainResponse
)

router = APIRouter()

@router.get("/health", response_model=HealthResponse, tags=["Monitoring"])
def health_check(predictor: MentalHealthPredictor = Depends(get_predictor)):
    """
    Returns service health status and model readiness.
    """
    return HealthResponse(
        status="healthy",
        version=settings.app_version,
        model_loaded=predictor.model is not None,
        timestamp=datetime.now(timezone.utc).isoformat()
    )

@router.get("/model-info", response_model=ModelInfoResponse, tags=["Metadata"])
def get_model_metadata(predictor: MentalHealthPredictor = Depends(get_predictor)):
    """
    Returns active model version, training metrics, top features, and hyperparameters.
    """
    try:
        return predictor.get_model_info()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve model metadata: {str(e)}"
        )

@router.post("/predict", response_model=PredictionResponse, tags=["Inference"])
def predict_score(
    payload: StudentDataInput,
    predictor: MentalHealthPredictor = Depends(get_predictor)
):
    """
    Predicts a student mental-health wellness score (0–10), confidence interval,
    and top positive/negative contributing factors.
    """
    try:
        return predictor.predict_single(payload)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(e)}"
        )

@router.post("/batch-predict", response_model=BatchPredictionResponse, tags=["Inference"])
def batch_predict_scores(
    payload: BatchPredictionInput,
    predictor: MentalHealthPredictor = Depends(get_predictor)
):
    """
    Batch predicts scores and factors for up to 500 records in a single request.
    """
    if len(payload.records) > settings.max_batch_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Batch size exceeds maximum limit of {settings.max_batch_size} records."
        )
    try:
        return predictor.predict_batch(payload.records)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Batch prediction failed: {str(e)}"
        )

@router.post("/explain", response_model=ExplainResponse, tags=["Explainability"])
def explain_prediction(
    payload: StudentDataInput,
    predictor: MentalHealthPredictor = Depends(get_predictor)
):
    """
    Returns detailed feature attribution breakdown relative to population norms.
    """
    try:
        return predictor.explain(payload)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Explanation generation failed: {str(e)}"
        )
