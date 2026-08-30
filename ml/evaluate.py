import os
import sys
import json
import logging

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import pandas as pd
import numpy as np
import joblib
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import (
    mean_absolute_error,
    root_mean_squared_error,
    r2_score,
    explained_variance_score,
    median_absolute_error
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

MODELS_DIR = os.path.join("models", "latest")
PROCESSED_DIR = os.path.join("data", "processed")

def evaluate_model():
    model_path = os.path.join(MODELS_DIR, "model.joblib")
    test_path = os.path.join(PROCESSED_DIR, "test.csv")
    
    if not os.path.exists(model_path) or not os.path.exists(test_path):
        logger.error("Model or test data missing. Run ml/train.py first.")
        return
    
    logger.info("Loading model and test dataset for evaluation...")
    pipeline = joblib.load(model_path)
    test_df = pd.read_csv(test_path)
    
    X_test = test_df.drop(columns=["Mental_Health_Score"])
    y_test = test_df["Mental_Health_Score"]
    
    y_pred = pipeline.predict(X_test)
    residuals = y_test - y_pred
    
    mae = float(mean_absolute_error(y_test, y_pred))
    rmse = float(root_mean_squared_error(y_test, y_pred))
    r2 = float(r2_score(y_test, y_pred))
    exp_var = float(explained_variance_score(y_test, y_pred))
    med_ae = float(median_absolute_error(y_test, y_pred))
    
    # Residual analysis
    res_mean = float(np.mean(residuals))
    res_std = float(np.std(residuals))
    res_max = float(np.max(np.abs(residuals)))
    
    # Error analysis: identify worst 5 residual samples
    worst_idx = np.argsort(np.abs(residuals))[-5:][::-1]
    worst_cases = []
    for idx in worst_idx:
        row = test_df.iloc[idx].to_dict()
        worst_cases.append({
            "actual_score": float(row["Mental_Health_Score"]),
            "predicted_score": round(float(y_pred[idx]), 3),
            "residual": round(float(residuals.iloc[idx]), 3),
            "screen_time": float(row.get("Avg_Daily_Usage_Hours", 0)),
            "sleep_hours": float(row.get("Sleep_Hours_Per_Night", 0)),
            "stress_level": str(row.get("Stress_Level", ""))
        })
    
    report = {
        "metrics": {
            "r2_score": round(r2, 4),
            "root_mean_squared_error": round(rmse, 4),
            "mean_absolute_error": round(mae, 4),
            "median_absolute_error": round(med_ae, 4),
            "explained_variance": round(exp_var, 4)
        },
        "residual_distribution": {
            "mean_residual": round(res_mean, 4),
            "residual_std": round(res_std, 4),
            "max_absolute_error": round(res_max, 4),
            "residuals_within_0_5_pts_pct": round(float(np.mean(np.abs(residuals) <= 0.5) * 100), 2),
            "residuals_within_1_0_pts_pct": round(float(np.mean(np.abs(residuals) <= 1.0) * 100), 2)
        },
        "worst_prediction_cases": worst_cases
    }
    
    report_path = os.path.join(MODELS_DIR, "evaluation_report.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    logger.info(f"Evaluation report written to: {report_path}")
    
    # Generate diagnostic plots
    try:
        sns.set_theme(style="darkgrid")
        
        # 1. Prediction vs Actual Scatter
        plt.figure(figsize=(7, 6))
        plt.scatter(y_test, y_pred, alpha=0.4, color="#4C9A78", edgecolors="none")
        plt.plot([y_test.min(), y_test.max()], [y_test.min(), y_test.max()], "r--", lw=2, label="Perfect Fit (y=x)")
        plt.title(f"Predicted vs. Actual Mental Health Score (R² = {r2:.4f})", fontsize=12, pad=12)
        plt.xlabel("Actual Score", fontsize=10)
        plt.ylabel("Predicted Score", fontsize=10)
        plt.legend()
        plt.tight_layout()
        plt.savefig(os.path.join(MODELS_DIR, "actual_vs_predicted.png"), dpi=200)
        plt.close()
        
        # 2. Residual Distribution Plot
        plt.figure(figsize=(7, 5))
        sns.histplot(residuals, kde=True, color="#3B82F6", bins=30)
        plt.axvline(0, color="red", linestyle="--", lw=1.5)
        plt.title(f"Residual Distribution (Mean={res_mean:.4f}, Std={res_std:.4f})", fontsize=12, pad=12)
        plt.xlabel("Residual (Actual - Predicted)", fontsize=10)
        plt.ylabel("Density / Count", fontsize=10)
        plt.tight_layout()
        plt.savefig(os.path.join(MODELS_DIR, "residuals_distribution.png"), dpi=200)
        plt.close()
        
        logger.info("Diagnostic plots generated in models/latest/")
    except Exception as e:
        logger.warning(f"Plot generation skipped or failed: {e}")

if __name__ == "__main__":
    evaluate_model()
