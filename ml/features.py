import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin
from typing import List, Optional

TOP_COUNTRIES_DEFAULT = [
    "Other", "India", "USA", "Canada", "Australia",
    "UK", "Germany", "Mexico", "Turkey", "France"
]

class CountryGrouper(BaseEstimator, TransformerMixin):
    """
    Groups low-frequency country categories into 'Other' to prevent high-cardinality sparse explosions.
    Learns top N countries from the training set during fit to avoid data leakage.
    """
    def __init__(self, top_n: int = 10, country_col: str = "Country", output_col: str = "Grouped_country"):
        self.top_n = top_n
        self.country_col = country_col
        self.output_col = output_col
        self.top_countries_: List[str] = []

    def fit(self, X: pd.DataFrame, y=None):
        if isinstance(X, pd.DataFrame) and self.country_col in X.columns:
            counts = X[self.country_col].value_counts()
            top = counts.index[:self.top_n].tolist()
            if "Other" not in top:
                top.append("Other")
            self.top_countries_ = top
        else:
            self.top_countries_ = TOP_COUNTRIES_DEFAULT
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:
        X_out = X.copy()
        if self.country_col in X_out.columns:
            top_set = set(self.top_countries_)
            X_out[self.output_col] = X_out[self.country_col].apply(
                lambda c: str(c).strip() if str(c).strip() in top_set else "Other"
            )
        else:
            if self.output_col not in X_out.columns:
                X_out[self.output_col] = "Other"
        return X_out


class LifestyleFeatureEngineer(BaseEstimator, TransformerMixin):
    """
    Constructs domain-meaningful lifestyle and digital interaction features with safety bounds.
    - screen_to_sleep_ratio: Avg_Daily_Usage_Hours / (Sleep_Hours_Per_Night + 0.1)
    - study_to_screen_ratio: Study_Hours / (Avg_Daily_Usage_Hours + 0.1)
    - total_daily_load: Avg_Daily_Usage_Hours + Study_Hours
    - lifestyle_balance: (Sleep_Hours_Per_Night + Physical_Activity_Hours) / (Avg_Daily_Usage_Hours + 0.1)
    """
    def __init__(self, epsilon: float = 0.1):
        self.epsilon = epsilon

    def fit(self, X: pd.DataFrame, y=None):
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:
        X_out = X.copy()
        
        usage = pd.to_numeric(X_out.get("Avg_Daily_Usage_Hours", 0), errors="coerce").fillna(0.0)
        sleep = pd.to_numeric(X_out.get("Sleep_Hours_Per_Night", 0), errors="coerce").fillna(0.0)
        study = pd.to_numeric(X_out.get("Study_Hours", 0), errors="coerce").fillna(0.0)
        physical = pd.to_numeric(X_out.get("Physical_Activity_Hours", 0), errors="coerce").fillna(0.0)
        
        X_out["screen_to_sleep_ratio"] = usage / (sleep + self.epsilon)
        X_out["study_to_screen_ratio"] = study / (usage + self.epsilon)
        X_out["total_daily_load"] = usage + study
        X_out["lifestyle_balance"] = (sleep + physical) / (usage + self.epsilon)
        
        return X_out
