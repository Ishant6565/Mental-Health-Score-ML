import numpy as np
import pandas as pd
from typing import Optional, List, Any
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder, OrdinalEncoder, FunctionTransformer
from sklearn.ensemble import RandomForestRegressor
from ml.features import CountryGrouper, LifestyleFeatureEngineer

SKEWED_FEATURES = ["Study_Hours"]
NUMERIC_FEATURES = [
    "Age",
    "Avg_Daily_Usage_Hours",
    "Daily_Unlocks",
    "Physical_Activity_Hours",
    "Sleep_Hours_Per_Night",
    "screen_to_sleep_ratio",
    "study_to_screen_ratio",
    "total_daily_load",
    "lifestyle_balance"
]
ORDINAL_FEATURES = ["Stress_Level"]
STRESS_CATEGORIES = [["Low", "Medium", "High", "Very High"]]
CATEGORICAL_FEATURES = [
    "Gender",
    "Academic_Level",
    "Most_Used_Platform",
    "Purpose_Of_Use",
    "Grouped_country"
]

def build_preprocessor() -> ColumnTransformer:
    """
    Constructs the ColumnTransformer for transforming engineered numeric,
    skewed, ordinal, and categorical feature subspaces.
    """
    skewed_transformer = Pipeline([
        ("log1p", FunctionTransformer(np.log1p, validate=False)),
        ("scale", StandardScaler())
    ])
    
    preprocessor = ColumnTransformer(
        transformers=[
            ("skewed", skewed_transformer, SKEWED_FEATURES),
            ("num", StandardScaler(), NUMERIC_FEATURES),
            ("ord", OrdinalEncoder(categories=STRESS_CATEGORIES), ORDINAL_FEATURES),
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), CATEGORICAL_FEATURES)
        ],
        remainder="drop"
    )
    return preprocessor

def build_full_pipeline(estimator: Optional[Any] = None) -> Pipeline:
    """
    Builds the end-to-end composite pipeline:
    CountryGrouper -> LifestyleFeatureEngineer -> ColumnTransformer -> Estimator
    """
    if estimator is None:
        estimator = RandomForestRegressor(
            n_estimators=150,
            max_depth=None,
            min_samples_split=2,
            min_samples_leaf=1,
            max_features=1.0,
            random_state=42,
            n_jobs=-1
        )
    
    preprocessor = build_preprocessor()
    
    full_pipeline = Pipeline([
        ("country_grouper", CountryGrouper()),
        ("feature_engineer", LifestyleFeatureEngineer()),
        ("preprocessor", preprocessor),
        ("model", estimator)
    ])
    return full_pipeline

def get_transformed_feature_names(fitted_pipeline: Pipeline) -> List[str]:
    """
    Extracts human-readable feature names post-ColumnTransformer encoding.
    """
    preprocessor = fitted_pipeline.named_steps["preprocessor"]
    cat_encoder = preprocessor.named_transformers_["cat"]
    cat_feature_names = cat_encoder.get_feature_names_out(CATEGORICAL_FEATURES).tolist()
    
    all_names = (
        SKEWED_FEATURES +
        NUMERIC_FEATURES +
        ORDINAL_FEATURES +
        cat_feature_names
    )
    return all_names
