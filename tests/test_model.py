import os
import json
import joblib
import pandas as pd
import numpy as np
from app.config import settings
from app.services.predictor import MentalHealthPredictor, determine_band
from app.schemas.request import StudentDataInput

def test_model_artifact_exists():
    assert os.path.exists(settings.model_path), f"Model not found at {settings.model_path}"
    assert os.path.exists(settings.metadata_path), f"Metadata not found at {settings.metadata_path}"

def test_model_loading_and_pipeline():
    pipeline = joblib.load(settings.model_path)
    assert hasattr(pipeline, "predict")
    assert "country_grouper" in pipeline.named_steps
    assert "feature_engineer" in pipeline.named_steps
    assert "preprocessor" in pipeline.named_steps
    assert "model" in pipeline.named_steps

def test_metadata_content():
    with open(settings.metadata_path, "r", encoding="utf-8") as f:
        meta = json.load(f)
    assert meta["model_name"] == "RandomForestRegressor"
    assert "metrics" in meta
    assert meta["metrics"]["test_r2"] > 0.8
    assert "top_features" in meta
    assert len(meta["top_features"]) >= 5

def test_predictor_service_inference(sample_valid_payload):
    predictor = MentalHealthPredictor()
    input_obj = StudentDataInput(**sample_valid_payload)
    resp = predictor.predict_single(input_obj)
    
    assert 0.0 <= resp.predicted_mental_health_score <= 10.0
    assert resp.score_band in ["Resilient", "Balanced", "Strained"]
    assert len(resp.confidence_interval) == 2
    assert resp.confidence_interval[0] <= resp.predicted_mental_health_score <= resp.confidence_interval[1]
    assert len(resp.top_positive_contributors) > 0 or len(resp.top_negative_contributors) > 0

def test_determine_band_logic():
    assert determine_band(8.5)[0] == "Resilient"
    assert determine_band(5.5)[0] == "Balanced"
    assert determine_band(3.8)[0] == "Strained"
