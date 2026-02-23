"""
Configuration management for Ocean Hazards Analyzer backend.
Uses Pydantic Settings for environment variable management.
"""

from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import List, Union
import os


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Application
    APP_NAME: str = "Ocean Hazards Analyzer API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # Database
    DATABASE_URL: str = "sqlite:///./ocean_hazards.db"
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379"
    USE_REDIS: bool = False
    
    # JWT Authentication
    JWT_SECRET_KEY: str = "your-super-secret-jwt-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # CORS
    CORS_ORIGINS: Union[str, List[str]] = [
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8000",
    ]
    
    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, (list, str)):
            return v
        raise ValueError(v)
    
    # External API Keys
    NOAA_API_KEY: str = ""
    NASA_API_KEY: str = ""
    USGS_API_KEY: str = ""
    GOOGLE_MAPS_API_KEY: str = ""
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    INSTAGRAM_APP_ID: str = ""
    INSTAGRAM_APP_SECRET: str = ""
    INSTAGRAM_ACCESS_TOKEN: str = ""
    INSTAGRAM_TARGET_USERNAME: str = ""
    
    # External API Endpoints
    NOAA_TSUNAMI_URL: str = "https://www.tsunami.gov/events.xml"
    NOAA_TIDES_URL: str = "https://api.tidesandcurrents.noaa.gov/api/prod"
    INSTAGRAM_OEMBED_URL: str = "https://graph.facebook.com/v22.0/instagram_oembed"
    USGS_EARTHQUAKE_URL: str = "https://earthquake.usgs.gov/fdsnws/event/1/query"
    NASA_OCEAN_COLOR_URL: str = "https://oceancolor.gsfc.nasa.gov/api"
    
    # Rate Limiting
    RATE_LIMIT_PUBLIC: str = "100/hour"
    RATE_LIMIT_AUTHENTICATED: str = "1000/hour"
    RATE_LIMIT_RESEARCHER: str = "5000/hour"
    RATE_LIMIT_ADMIN: str = "10000/hour"
    
    # Email/SMTP (for alerts)
    SMTP_SERVER: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = ""
    
    # Background Tasks
    DATA_INGESTION_INTERVAL_MINUTES: int = 15
    CLEANUP_INTERVAL_HOURS: int = 24
    
    # Sentry (Error Tracking)
    SENTRY_DSN: str = ""
    ENVIRONMENT: str = "development"
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# Global settings instance
settings = Settings()
