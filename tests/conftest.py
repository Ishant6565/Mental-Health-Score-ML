import os
import sys
import pytest

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app

@pytest.fixture
def client():
    return TestClient(app)

@pytest.fixture
def sample_valid_payload():
    return {
        "age": 21,
        "gender": "Female",
        "country": "India",
        "academic_level": "Undergraduate",
        "most_used_platform": "Instagram",
        "purpose_of_use": "Entertainment",
        "avg_daily_usage_hours": 4.5,
        "daily_unlocks": 140,
        "study_hours": 3.5,
        "physical_activity_hours": 1.5,
        "sleep_hours_per_night": 7.0,
        "stress_level": "Medium"
    }

@pytest.fixture
def sample_batch_payload(sample_valid_payload):
    record2 = sample_valid_payload.copy()
    record2["avg_daily_usage_hours"] = 2.0
    record2["sleep_hours_per_night"] = 8.5
    record2["stress_level"] = "Low"
    return {"records": [sample_valid_payload, record2]}
