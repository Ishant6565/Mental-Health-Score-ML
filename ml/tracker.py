import os
import json
import time
import hashlib
from typing import Dict, Any, Optional
from datetime import datetime, timezone

class ExperimentTracker:
    """
    Lightweight, dependency-free experiment tracker with optional MLflow fallback.
    Logs run parameters, validation metrics, test metrics, dataset hashes, and model artifacts.
    """
    def __init__(self, log_dir: str = "models/experiments"):
        self.log_dir = log_dir
        os.makedirs(self.log_dir, exist_ok=True)
        self.runs_file = os.path.join(self.log_dir, "runs.json")

    def _compute_dataset_hash(self, file_path: str) -> str:
        if not os.path.exists(file_path):
            return "unknown"
        hasher = hashlib.sha256()
        with open(file_path, "rb") as f:
            while chunk := f.read(8192):
                hasher.update(chunk)
        return hasher.hexdigest()[:12]

    def log_run(
        self,
        model_name: str,
        hyperparameters: Dict[str, Any],
        metrics: Dict[str, float],
        dataset_path: str,
        notes: Optional[str] = None
    ) -> Dict[str, Any]:
        run_id = f"run_{int(time.time())}_{model_name.lower().replace(' ', '_')}"
        run_record = {
            "run_id": run_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "model_name": model_name,
            "dataset_hash": self._compute_dataset_hash(dataset_path),
            "dataset_path": dataset_path,
            "hyperparameters": hyperparameters,
            "metrics": metrics,
            "notes": notes or ""
        }

        # Save to individual run file
        run_path = os.path.join(self.log_dir, f"{run_id}.json")
        with open(run_path, "w", encoding="utf-8") as f:
            json.dump(run_record, f, indent=2)

        # Update collective runs.json
        runs = []
        if os.path.exists(self.runs_file):
            try:
                with open(self.runs_file, "r", encoding="utf-8") as f:
                    runs = json.load(f)
            except Exception:
                runs = []
        runs.append(run_record)
        with open(self.runs_file, "w", encoding="utf-8") as f:
            json.dump(runs, f, indent=2)

        # Optional MLflow tracking if available
        try:
            import mlflow
            with mlflow.start_run(run_name=run_id):
                mlflow.log_params(hyperparameters)
                mlflow.log_metrics(metrics)
                mlflow.set_tag("model_name", model_name)
        except Exception:
            pass

        return run_record
