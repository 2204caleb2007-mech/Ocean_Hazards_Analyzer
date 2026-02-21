"""
Pydantic schemas for hazard-related requests and responses.
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, List
from datetime import datetime
from uuid import UUID


class LocationPoint(BaseModel):
    """Schema for geographic point location."""
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)


class HazardEventCreate(BaseModel):
    """Schema for creating a new hazard event."""
    hazard_type: str = Field(..., description="Type of hazard")
    severity: str = Field(..., description="Severity level")
    location: LocationPoint
    region: Optional[str] = None
    magnitude: Optional[float] = None
    event_time: datetime
    source: str = "manual"
    extra_data: Optional[Dict] = None
    
    @validator('hazard_type')
    def validate_hazard_type(cls, v):
        allowed_types = ['tsunami', 'storm_surge', 'rip_current', 'algal_bloom', 'coastal_erosion']
        if v not in allowed_types:
            raise ValueError(f'Hazard type must be one of: {", ".join(allowed_types)}')
        return v
    
    @validator('severity')
    def validate_severity(cls, v):
        allowed_severities = ['low', 'moderate', 'high', 'severe']
        if v not in allowed_severities:
            raise ValueError(f'Severity must be one of: {", ".join(allowed_severities)}')
        return v


class HazardEventResponse(BaseModel):
    """Schema for hazard event response."""
    id: UUID
    hazard_type: str
    severity: str
    location: Dict  # Will contain lat/lon
    region: Optional[str]
    magnitude: Optional[float]
    event_time: datetime
    detected_at: datetime
    source: str
    confidence_score: Optional[float]
    extra_data: Optional[Dict]
    verified: bool
    
    class Config:
        from_attributes = True


class RealtimeHazardsResponse(BaseModel):
    """Schema for real-time hazards aggregated response."""
    tsunami: Dict
    storm_surge: Dict
    rip_currents: Dict
    harmful_algal_blooms: Dict
    coastal_erosion: Dict
    last_updated: datetime


class HazardPredictionRequest(BaseModel):
    """Schema for hazard prediction request."""
    region: str
    hazard_type: str
    timeframe: str = Field(..., description="Prediction timeframe, e.g., '24h', '72h'")
    parameters: Optional[Dict] = None


class HazardPredictionResponse(BaseModel):
    """Schema for hazard prediction response."""
    id: UUID
    hazard_type: str
    prediction_time: datetime
    predicted_magnitude: Optional[float]
    confidence_interval: Optional[List[float]]
    risk_level: str
    affected_areas: List[str]
    model_version: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class HistoricalHazardsQuery(BaseModel):
    """Schema for historical hazards query parameters."""
    hazard_type: Optional[str] = None
    region: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    severity: Optional[str] = None
    limit: int = Field(default=100, le=1000)
    offset: int = Field(default=0, ge=0)
