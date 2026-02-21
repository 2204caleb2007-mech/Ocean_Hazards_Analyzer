from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid

class LocationCoord(BaseModel):
    latitude: float
    longitude: float

class AnalysisRegionBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    # List of coordinates defining the polygon boundary
    boundary: List[LocationCoord]

class AnalysisRegionCreate(AnalysisRegionBase):
    pass

class AnalysisRegionResponse(BaseModel):
    id: uuid.UUID
    name: str
    description: Optional[str]
    boundary: List[LocationCoord]
    created_at: datetime
    created_by: Optional[uuid.UUID]

    class Config:
        from_attributes = True
