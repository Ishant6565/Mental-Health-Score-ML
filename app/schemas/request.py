from typing import Literal, List
from pydantic import BaseModel, Field, ConfigDict

class StudentDataInput(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        json_schema_extra={
            "example": {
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
        }
    )

    age: int = Field(..., ge=10, le=100, description="Age of the student (10–100 years)")
    gender: Literal["Male", "Female"] = Field(..., description="Self-reported gender")
    country: str = Field(..., min_length=1, max_length=100, description="Country of residence")
    academic_level: Literal["High School", "Undergraduate", "Graduate"] = Field(
        ..., description="Current educational attainment level"
    )
    most_used_platform: Literal[
        "Facebook", "Instagram", "Snapchat", "Twitter", "YouTube",
        "TikTok", "LinkedIn", "LINE", "KakaoTalk", "VKontakte", "WhatsApp", "WeChat"
    ] = Field(..., description="Primary social media platform used")
    purpose_of_use: Literal["Networking", "Education", "Entertainment", "News"] = Field(
        ..., description="Main reason for digital platform engagement"
    )
    avg_daily_usage_hours: float = Field(
        ..., ge=0.0, le=24.0, description="Average daily screen time on social platforms (0–24 hours)"
    )
    daily_unlocks: int = Field(..., ge=0, le=2000, description="Estimated total phone unlocks per day")
    study_hours: float = Field(..., ge=0.0, le=24.0, description="Daily hours dedicated to study (0–24 hours)")
    physical_activity_hours: float = Field(
        ..., ge=0.0, le=24.0, description="Daily hours of physical activity or exercise (0–24 hours)"
    )
    sleep_hours_per_night: float = Field(
        ..., ge=0.0, le=24.0, description="Average hours of sleep per night (0–24 hours)"
    )
    stress_level: Literal["Low", "Medium", "High", "Very High"] = Field(
        ..., description="Subjective perceived stress level"
    )

class BatchPredictionInput(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "records": [
                    {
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
                    },
                    {
                        "age": 23,
                        "gender": "Male",
                        "country": "USA",
                        "academic_level": "Graduate",
                        "most_used_platform": "YouTube",
                        "purpose_of_use": "Education",
                        "avg_daily_usage_hours": 2.0,
                        "daily_unlocks": 70,
                        "study_hours": 6.0,
                        "physical_activity_hours": 2.0,
                        "sleep_hours_per_night": 8.0,
                        "stress_level": "Low"
                    }
                ]
            }
        }
    )
    records: List[StudentDataInput] = Field(..., min_length=1, max_length=500, description="List of student habit records")
