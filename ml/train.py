import os
import sys
import json
import logging
from datetime import datetime, timezone

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split, cross_val_score, RandomizedSearchCV
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from xgboost import XGBRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

from ml.pipeline import build_full_pipeline, get_transformed_feature_names
from ml.tracker import ExperimentTracker

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

DATA_PATH = os.path.join("data", "raw", "Student Social Media And Mental Health Impact.csv")
MODELS_DIR = os.path.join("models", "latest")
PROCESSED_DIR = os.path.join("data", "processed")

def load_and_clean_data(file_path: str) -> pd.DataFrame:
    if not os.path.exists(file_path):
        # Fallback to local root if needed
        file_path = "Student Social Media And Mental Health Impact.csv"
    
    logger.info(f"Loading dataset from: {file_path}")
    df = pd.read_csv(file_path)
    logger.info(f"Raw shape: {df.shape}")
    
    # 1. Deduplicate
    initial_len = len(df)
    df = df.drop_duplicates().reset_index(drop=True)
    logger.info(f"Removed {initial_len - len(df)} duplicate records. Clean shape: {df.shape}")
    
    # 2. Basic range sanitization
    df["Avg_Daily_Usage_Hours"] = df["Avg_Daily_Usage_Hours"].clip(0.0, 24.0)
    df["Study_Hours"] = df["Study_Hours"].clip(0.0, 24.0)
    df["Physical_Activity_Hours"] = df["Physical_Activity_Hours"].clip(0.0, 24.0)
    df["Sleep_Hours_Per_Night"] = df["Sleep_Hours_Per_Night"].clip(0.0, 24.0)
    df["Daily_Unlocks"] = df["Daily_Unlocks"].clip(lower=0)
    
    return df

def run_benchmarks(X_train: pd.DataFrame, y_train: pd.Series, X_test: pd.DataFrame, y_test: pd.Series) -> pd.DataFrame:
    candidate_models = {
        "Linear Regression": LinearRegression(),
        "Ridge Regressor": Ridge(alpha=1.0),
        "Random Forest (Default)": RandomForestRegressor(n_estimators=150, max_depth=12, random_state=42, n_jobs=-1),
        "Gradient Boosting": GradientBoostingRegressor(n_estimators=150, max_depth=4, learning_rate=0.08, random_state=42),
        "XGBoost": XGBRegressor(n_estimators=150, max_depth=4, learning_rate=0.08, random_state=42, n_jobs=-1)
    }
    
    logger.info("Executing 5-model cross-validation benchmark...")
    records = []
    
    for name, estimator in candidate_models.items():
        pipeline = build_full_pipeline(estimator=estimator)
        
        # 5-fold CV on training set
        cv_scores = cross_val_score(pipeline, X_train, y_train, cv=5, scoring="r2", n_jobs=-1)
        
        # Fit and test
        pipeline.fit(X_train, y_train)
        preds = pipeline.predict(X_test)
        
        mae = mean_absolute_error(y_test, preds)
        rmse = root_mean_squared_error(y_test, preds)
        r2 = r2_score(y_test, preds)
        
        records.append({
            "Model": name,
            "Test_MAE": round(float(mae), 4),
            "Test_RMSE": round(float(rmse), 4),
            "Test_R2": round(float(r2), 4),
            "CV_R2_Mean": round(float(cv_scores.mean()), 4),
            "CV_R2_Std": round(float(cv_scores.std()), 4)
        })
        logger.info(f"{name:25} -> Test R2: {r2:.4f} | RMSE: {rmse:.4f} | MAE: {mae:.4f} | CV R2: {cv_scores.mean():.4f}")
        
    benchmark_df = pd.DataFrame(records)
    return benchmark_df

def tune_random_forest(X_train: pd.DataFrame, y_train: pd.Series) -> RandomizedSearchCV:
    logger.info("Starting hyperparameter tuning for Random Forest...")
    pipeline = build_full_pipeline(estimator=RandomForestRegressor(random_state=42, n_jobs=-1))
    
    param_dist = {
        "model__n_estimators": [100, 150, 200, 250],
        "model__max_depth": [8, 12, 16, 20, None],
        "model__min_samples_split": [2, 5, 10],
        "model__min_samples_leaf": [1, 2, 4],
        "model__max_features": ["sqrt", 1.0, 0.8]
    }
    
    search = RandomizedSearchCV(
        pipeline,
        param_distributions=param_dist,
        n_iter=20,
        cv=5,
        scoring="r2",
        random_state=42,
        n_jobs=-1,
        verbose=1
    )
    search.fit(X_train, y_train)
    logger.info(f"Tuning complete. Best CV R2: {search.best_score_:.4f}")
    logger.info(f"Best Params: {search.best_params_}")
    return search

def train_and_serialize() -> None:
    os.makedirs(MODELS_DIR, exist_ok=True)
    os.makedirs(PROCESSED_DIR, exist_ok=True)
    tracker = ExperimentTracker()
    
    df = load_and_clean_data(DATA_PATH)
    
    X = df.drop(columns=["Mental_Health_Score"])
    y = df["Mental_Health_Score"]
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    
    # Save processed splits for reproducibility
    train_df = pd.concat([X_train, y_train], axis=1)
    test_df = pd.concat([X_test, y_test], axis=1)
    train_df.to_csv(os.path.join(PROCESSED_DIR, "train.csv"), index=False)
    test_df.to_csv(os.path.join(PROCESSED_DIR, "test.csv"), index=False)
    logger.info("Saved train.csv and test.csv to data/processed/")
    
    # 1. Benchmarking
    benchmark_df = run_benchmarks(X_train, y_train, X_test, y_test)
    benchmark_path = os.path.join(MODELS_DIR, "benchmark_comparison.csv")
    benchmark_df.to_csv(benchmark_path, index=False)
    
    # 2. Hyperparameter Tuning on best architecture
    search = tune_random_forest(X_train, y_train)
    best_pipeline = search.best_estimator_
    
    # 3. Final Evaluation
    y_pred = best_pipeline.predict(X_test)
    final_mae = float(mean_absolute_error(y_test, y_pred))
    final_rmse = float(root_mean_squared_error(y_test, y_pred))
    final_r2 = float(r2_score(y_test, y_pred))
    
    logger.info(f"Final Tuned Test Performance: R2={final_r2:.4f}, RMSE={final_rmse:.4f}, MAE={final_mae:.4f}")
    
    # 4. Feature Importance Extraction
    model_step = best_pipeline.named_steps["model"]
    feature_names = get_transformed_feature_names(best_pipeline)
    importances = model_step.feature_importances_.tolist()
    
    feat_importance_list = [
        {"feature": name, "importance": round(float(imp), 5)}
        for name, imp in zip(feature_names, importances)
    ]
    feat_importance_list.sort(key=lambda x: x["importance"], reverse=True)
    
    # 5. Model Serialization
    model_save_path = os.path.join(MODELS_DIR, "model.joblib")
    joblib.dump(best_pipeline, model_save_path, compress=3)
    logger.info(f"Model successfully serialized to: {model_save_path}")
    
    # 6. Metadata Serialization
    metadata = {
        "model_name": "RandomForestRegressor",
        "version": "1.2.0",
        "training_date": datetime.now(timezone.utc).isoformat(),
        "dataset": {
            "name": "Student Social Media and Mental Health Impact",
            "total_records": len(df),
            "train_records": len(X_train),
            "test_records": len(X_test),
            "target_variable": "Mental_Health_Score",
            "target_range": [float(y.min()), float(y.max())],
            "target_mean": round(float(y.mean()), 3),
            "target_std": round(float(y.std()), 3)
        },
        "metrics": {
            "test_r2": round(final_r2, 4),
            "test_rmse": round(final_rmse, 4),
            "test_mae": round(final_mae, 4),
            "best_cv_r2": round(float(search.best_score_), 4)
        },
        "hyperparameters": {
            k.replace("model__", ""): v for k, v in search.best_params_.items()
        },
        "top_features": feat_importance_list[:10],
        "input_features": list(X.columns),
        "engineered_features": [
            "screen_to_sleep_ratio",
            "study_to_screen_ratio",
            "total_daily_load",
            "lifestyle_balance",
            "Grouped_country"
        ],
        "disclaimer": "This model is a behavioral research prototype and is NOT a medical diagnosis tool."
    }
    
    metadata_save_path = os.path.join(MODELS_DIR, "metadata.json")
    with open(metadata_save_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)
    logger.info(f"Metadata serialized to: {metadata_save_path}")
    
    # Log to experiment tracker
    tracker.log_run(
        model_name="RandomForestRegressor_Tuned_v1.2",
        hyperparameters=metadata["hyperparameters"],
        metrics=metadata["metrics"],
        dataset_path=DATA_PATH,
        notes="Tuned composite Random Forest with engineered lifestyle ratios and group encoding."
    )
    logger.info("Training and experiment logging pipeline completed successfully!")

if __name__ == "__main__":
    train_and_serialize()
