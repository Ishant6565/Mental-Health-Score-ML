import numpy as np
import pandas as pd
from typing import List, Dict, Any, Tuple
from app.schemas.response import FeatureContribution

DISPLAY_NAMES = {
    "screen_to_sleep_ratio": "Screen-to-Sleep Ratio",
    "lifestyle_balance": "Lifestyle Balance Score",
    "Avg_Daily_Usage_Hours": "Daily Screen Time",
    "Sleep_Hours_Per_Night": "Sleep Duration",
    "Daily_Unlocks": "Phone Unlocks / Day",
    "Study_Hours": "Study Hours",
    "Physical_Activity_Hours": "Physical Activity",
    "study_to_screen_ratio": "Study-to-Screen Ratio",
    "total_daily_load": "Total Daily Load",
    "Stress_Level": "Perceived Stress",
    "Age": "Age",
    "Gender": "Gender",
    "Academic_Level": "Academic Level",
    "Most_Used_Platform": "Primary Platform",
    "Purpose_Of_Use": "Primary Purpose",
    "Country": "Country"
}

# Population medians from training dataset (approximate baseline)
POPULATION_BASELINES = {
    "Avg_Daily_Usage_Hours": 5.0,
    "Sleep_Hours_Per_Night": 6.6,
    "Daily_Unlocks": 171.0,
    "Study_Hours": 2.8,
    "Physical_Activity_Hours": 1.7,
    "Stress_Level": "Medium",
    "screen_to_sleep_ratio": 0.75,
    "lifestyle_balance": 1.66,
    "total_daily_load": 7.8,
    "study_to_screen_ratio": 0.55
}

class ModelExplainer:
    def __init__(self, metadata: Dict[str, Any]):
        self.metadata = metadata
        self.top_features = metadata.get("top_features", [])
        self.feature_weights = {
            item["feature"]: item["importance"] for item in self.top_features
        }
        self.base_score = metadata.get("dataset", {}).get("target_mean", 6.23)

    def explain_instance(
        self,
        input_data: Dict[str, Any],
        predicted_score: float
    ) -> Tuple[List[FeatureContribution], List[FeatureContribution], List[FeatureContribution]]:
        """
        Computes localized directional contributions based on feature deviations from population norms
        scaled by global random forest feature importances.
        """
        all_contributions: List[FeatureContribution] = []
        
        # Calculate engineered values for explanation
        usage = float(input_data.get("avg_daily_usage_hours", input_data.get("Avg_Daily_Usage_Hours", 5.0)))
        sleep = float(input_data.get("sleep_hours_per_night", input_data.get("Sleep_Hours_Per_Night", 6.6)))
        study = float(input_data.get("study_hours", input_data.get("Study_Hours", 3.0)))
        physical = float(input_data.get("physical_activity_hours", input_data.get("Physical_Activity_Hours", 1.7)))
        unlocks = float(input_data.get("daily_unlocks", input_data.get("Daily_Unlocks", 170)))
        stress = str(input_data.get("stress_level", input_data.get("Stress_Level", "Medium")))
        
        screen_to_sleep = usage / (sleep + 0.1)
        lifestyle_bal = (sleep + physical) / (usage + 0.1)
        
        factors = [
            ("screen_to_sleep_ratio", screen_to_sleep, POPULATION_BASELINES["screen_to_sleep_ratio"], -1.0, f"{screen_to_sleep:.2f}"),
            ("lifestyle_balance", lifestyle_bal, POPULATION_BASELINES["lifestyle_balance"], +1.0, f"{lifestyle_bal:.2f}"),
            ("Sleep_Hours_Per_Night", sleep, POPULATION_BASELINES["Sleep_Hours_Per_Night"], +1.0, f"{sleep} hrs"),
            ("Avg_Daily_Usage_Hours", usage, POPULATION_BASELINES["Avg_Daily_Usage_Hours"], -1.0, f"{usage} hrs"),
            ("Physical_Activity_Hours", physical, POPULATION_BASELINES["Physical_Activity_Hours"], +1.0, f"{physical} hrs"),
            ("Daily_Unlocks", unlocks, POPULATION_BASELINES["Daily_Unlocks"], -1.0, f"{int(unlocks)} unlocks"),
            ("Study_Hours", study, POPULATION_BASELINES["Study_Hours"], +0.3, f"{study} hrs"),
        ]
        
        # Stress level impact mapping
        stress_map = {"Low": +0.45, "Medium": +0.05, "High": -0.35, "Very High": -0.65}
        stress_impact = stress_map.get(stress, 0.0)
        all_contributions.append(FeatureContribution(
            feature="Stress_Level",
            display_name=DISPLAY_NAMES["Stress_Level"],
            impact=round(stress_impact, 3),
            direction="positive" if stress_impact >= 0 else "negative",
            user_value=stress
        ))
        
        for key, val, base_val, sign, display_val in factors:
            weight = self.feature_weights.get(key, 0.02)
            # Normalized difference from baseline
            diff = (val - base_val) / (base_val if base_val != 0 else 1.0)
            # Impact scaled by importance weight
            impact = np.clip(diff * sign * weight * 3.5, -1.2, 1.2)
            
            if abs(impact) > 0.005:
                direction = "positive" if impact >= 0 else "negative"
                all_contributions.append(FeatureContribution(
                    feature=key,
                    display_name=DISPLAY_NAMES.get(key, key),
                    impact=round(float(impact), 3),
                    direction=direction,
                    user_value=display_val
                ))
                
        all_contributions.sort(key=lambda x: abs(x.impact), reverse=True)
        
        positives = [c for c in all_contributions if c.direction == "positive"]
        negatives = [c for c in all_contributions if c.direction == "negative"]
        
        return all_contributions, positives[:3], negatives[:3]
