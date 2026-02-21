"""
Analytics schemas for Ocean Hazards Analyzer.
"""

from pydantic import BaseModel, Field
from typing import Optional, Any, Dict
from datetime import datetime
from uuid import UUID


class SavedAnalysisBase(BaseModel):
    title: str = Field(..., max_length=255)
    analysis_type: str = Field(..., max_length=50)
    parameters: Dict[str, Any]
    results_summary: Optional[Dict[str, Any]] = None


class SavedAnalysisCreate(SavedAnalysisBase):
    pass


class SavedAnalysisResponse(SavedAnalysisBase):
    id: int
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True
