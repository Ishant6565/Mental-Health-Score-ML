import os
from typing import List
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "KyaHuaBhai Predictive Analytics Service"
    app_version: str = "1.2.0"
    environment: str = Field(default="production")
    debug: bool = Field(default=False)
    
    host: str = Field(default="0.0.0.0")
    port: int = Field(default=8000)
    
    # Strict CORS configuration
    cors_origins: List[str] = Field(
        default=[
            "http://localhost:3000",
            "http://localhost:8000",
            "http://127.0.0.1:3000",
            "http://127.0.0.1:8000"
        ]
    )
    
    model_path: str = Field(default=os.path.join("models", "latest", "model.joblib"))
    metadata_path: str = Field(default=os.path.join("models", "latest", "metadata.json"))
    max_batch_size: int = Field(default=500)
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
