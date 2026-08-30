import pandas as pd
import numpy as np
from ml.features import CountryGrouper, LifestyleFeatureEngineer
from ml.pipeline import build_preprocessor

def test_country_grouper_fit_transform():
    df = pd.DataFrame({
        "Country": ["India", "USA", "Germany", "Atlantis", "Elbonia", "India", "USA"]
    })
    grouper = CountryGrouper(top_n=2)
    grouper.fit(df)
    transformed = grouper.transform(df)
    
    assert "Grouped_country" in transformed.columns
    assert "India" in transformed["Grouped_country"].values
    assert "USA" in transformed["Grouped_country"].values
    assert transformed.loc[df["Country"] == "Atlantis", "Grouped_country"].iloc[0] == "Other"

def test_lifestyle_feature_engineer_calculations():
    df = pd.DataFrame({
        "Avg_Daily_Usage_Hours": [4.0, 0.0],
        "Sleep_Hours_Per_Night": [8.0, 0.0],
        "Study_Hours": [2.0, 5.0],
        "Physical_Activity_Hours": [1.0, 0.0]
    })
    engineer = LifestyleFeatureEngineer(epsilon=0.1)
    out = engineer.transform(df)
    
    # 4.0 / (8.0 + 0.1) = 4.0 / 8.1 ≈ 0.4938
    assert np.isclose(out["screen_to_sleep_ratio"].iloc[0], 4.0 / 8.1)
    # Total daily load = 4.0 + 2.0 = 6.0
    assert out["total_daily_load"].iloc[0] == 6.0
    # Zero division protection: 0.0 / (0.0 + 0.1) = 0.0
    assert np.isfinite(out["screen_to_sleep_ratio"].iloc[1])
    assert out["screen_to_sleep_ratio"].iloc[1] == 0.0

def test_preprocessor_transformation_shape():
    df = pd.DataFrame([{
        "Age": 21,
        "Gender": "Female",
        "Grouped_country": "India",
        "Academic_Level": "Undergraduate",
        "Most_Used_Platform": "Instagram",
        "Purpose_Of_Use": "Entertainment",
        "Avg_Daily_Usage_Hours": 4.5,
        "Daily_Unlocks": 140,
        "Study_Hours": 3.5,
        "Physical_Activity_Hours": 1.5,
        "Sleep_Hours_Per_Night": 7.0,
        "Stress_Level": "Medium",
        "screen_to_sleep_ratio": 0.63,
        "study_to_screen_ratio": 0.76,
        "total_daily_load": 8.0,
        "lifestyle_balance": 1.88
    }])
    preprocessor = build_preprocessor()
    preprocessor.fit(df)
    X_proc = preprocessor.transform(df)
    
    assert X_proc.shape[0] == 1
    assert X_proc.shape[1] > 10
    assert not np.isnan(X_proc).any()
