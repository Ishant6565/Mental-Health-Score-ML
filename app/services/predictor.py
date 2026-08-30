import os
import json
import time
import uuid
from typing import List, Dict, Any, Tuple
import pandas as pd
import numpy as np
import joblib

from app.config import settings
from app.utils.logger import logger
from app.schemas.request import StudentDataInput
from app.schemas.response import (
    PredictionResponse,
    BatchPredictionResponse,
    ExplainResponse,
    ModelInfoResponse
)
from app.services.explainer import ModelExplainer

BAND_INTERPRETATIONS = {
    "Resilient": "Your habits reflect a well-balanced lifestyle with sufficient restorative sleep and manageable digital consumption.",
    "Balanced": "Your daily rhythm appears steady, with a moderate digital footprint and healthy baseline recovery capacity.",
    "Strained": "Elevated digital engagement and higher perceived stress or sleep deficits indicate opportunities for habit recalibration."
}

def determine_band(score: float) -> Tuple[str, str]:
    if score >= 7.0:
        return "Resilient", BAND_INTERPRETATIONS["Resilient"]
    elif score >= 4.5:
        return "Balanced", BAND_INTERPRETATIONS["Balanced"]
    else:
        return "Strained", BAND_INTERPRETATIONS["Strained"]

class MentalHealthPredictor:
    def __init__(self):
        self.model = None
        self.metadata = {}
        self.explainer = None
        self._load_artifacts()

    def _load_artifacts(self):
        model_path = settings.model_path
        metadata_path = settings.metadata_path

        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Trained model not found at: {model_path}. Please run ml/train.py first.")
        
        logger.info(f"Loading pipeline from: {model_path}")
        self.model = joblib.load(model_path)
        
        if os.path.exists(metadata_path):
            with open(metadata_path, "r", encoding="utf-8") as f:
                self.metadata = json.load(f)
        else:
            self.metadata = {
                "model_name": "RandomForestRegressor",
                "version": settings.app_version,
                "disclaimer": "Behavioral analytics model."
            }
            
        self.explainer = ModelExplainer(self.metadata)
        logger.info("Predictor service initialized successfully.")

    def _input_to_dataframe(self, records: List[StudentDataInput]) -> pd.DataFrame:
        rows = []
        for r in records:
            d = r.model_dump()
            rows.append({
                "Age": d["age"],
                "Gender": d["gender"],
                "Country": d["country"],
                "Academic_Level": d["academic_level"],
                "Most_Used_Platform": d["most_used_platform"],
                "Purpose_Of_Use": d["purpose_of_use"],
                "Avg_Daily_Usage_Hours": d["avg_daily_usage_hours"],
                "Daily_Unlocks": d["daily_unlocks"],
                "Study_Hours": d["study_hours"],
                "Physical_Activity_Hours": d["physical_activity_hours"],
                "Sleep_Hours_Per_Night": d["sleep_hours_per_night"],
                "Stress_Level": d["stress_level"]
            })
        return pd.DataFrame(rows)

    def _compute_confidence_interval(self, df_input: pd.DataFrame, mean_pred: float) -> List[float]:
        try:
            # Extract tree predictions if the underlying estimator is RandomForestRegressor
            preprocessor = self.model.named_steps["preprocessor"]
            feature_eng = self.model.named_steps["feature_engineer"]
            country_grp = self.model.named_steps["country_grouper"]
            rf = self.model.named_steps["model"]
            
            X_trans = country_grp.transform(df_input)
            X_trans = feature_eng.transform(X_trans)
            X_proc = preprocessor.transform(X_trans)
            
            tree_preds = [tree.predict(X_proc)[0] for tree in rf.estimators_]
            std_err = np.std(tree_preds)
            lower = max(0.0, mean_pred - 1.645 * std_err)
            upper = min(10.0, mean_pred + 1.645 * std_err)
            return [round(float(lower), 2), round(float(upper), 2)]
        except Exception:
            # Fallback default ±0.5 margin
            return [round(max(0.0, mean_pred - 0.5), 2), round(min(10.0, mean_pred + 0.5), 2)]

    def predict_single(self, input_data: StudentDataInput) -> PredictionResponse:
        df = self._input_to_dataframe([input_data])
        raw_score = float(self.model.predict(df)[0])
        score = round(float(np.clip(raw_score, 0.0, 10.0)), 2)
        
        band, interpretation = determine_band(score)
        conf_interval = self._compute_confidence_interval(df, score)
        
        _, top_pos, top_neg = self.explainer.explain_instance(input_data.model_dump(), score)
        
        return PredictionResponse(
            predicted_mental_health_score=score,
            score_band=band,
            interpretation=interpretation,
            confidence_interval=conf_interval,
            model_version=self.metadata.get("version", settings.app_version),
            top_positive_contributors=top_pos,
            top_negative_contributors=top_neg,
            request_id=str(uuid.uuid4())[:8]
        )

    def predict_batch(self, batch_data: List[StudentDataInput]) -> BatchPredictionResponse:
        start_time = time.perf_counter()
        df = self._input_to_dataframe(batch_data)
        raw_scores = self.model.predict(df)
        
        predictions = []
        for r, raw in zip(batch_data, raw_scores):
            score = round(float(np.clip(raw, 0.0, 10.0)), 2)
            band, interp = determine_band(score)
            conf_int = [round(max(0.0, score - 0.45), 2), round(min(10.0, score + 0.45), 2)]
            _, pos, neg = self.explainer.explain_instance(r.model_dump(), score)
            
            predictions.append(
                PredictionResponse(
                    predicted_mental_health_score=score,
                    score_band=band,
                    interpretation=interp,
                    confidence_interval=conf_int,
                    model_version=self.metadata.get("version", settings.app_version),
                    top_positive_contributors=pos,
                    top_negative_contributors=neg
                )
            )
            
        latency = (time.perf_counter() - start_time) * 1000.0
        return BatchPredictionResponse(
            predictions=predictions,
            total_count=len(predictions),
            latency_ms=round(latency, 2),
            model_version=self.metadata.get("version", settings.app_version),
            request_id=str(uuid.uuid4())[:8]
        )

    def explain(self, input_data: StudentDataInput) -> ExplainResponse:
        df = self._input_to_dataframe([input_data])
        raw_score = float(self.model.predict(df)[0])
        score = round(float(np.clip(raw_score, 0.0, 10.0)), 2)
        
        all_contribs, _, _ = self.explainer.explain_instance(input_data.model_dump(), score)
        base = self.metadata.get("dataset", {}).get("target_mean", 6.23)
        
        return ExplainResponse(
            predicted_score=score,
            population_baseline_score=round(base, 2),
            contributions=all_contribs,
            model_version=self.metadata.get("version", settings.app_version)
        )

    def get_model_info(self) -> ModelInfoResponse:
        return ModelInfoResponse(
            model_name=self.metadata.get("model_name", "RandomForestRegressor"),
            version=self.metadata.get("version", settings.app_version),
            training_date=self.metadata.get("training_date", ""),
            dataset=self.metadata.get("dataset", {}),
            metrics=self.metadata.get("metrics", {}),
            hyperparameters=self.metadata.get("hyperparameters", {}),
            top_features=self.metadata.get("top_features", []),
            disclaimer=self.metadata.get("disclaimer", "Research prototype.")
        )
