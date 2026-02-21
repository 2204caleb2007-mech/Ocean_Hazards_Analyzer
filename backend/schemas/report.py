"""
Pydantic schemas for community report requests and responses.
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime
from uuid import UUID


class LocationPoint(BaseModel):
    """Schema for geographic point location."""
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)


class ReportCreate(BaseModel):
    """Schema for creating a community report."""
    hazard_type: str = Field(..., description="Type of hazard being reported")
    location: LocationPoint
    description: str = Field(..., min_length=10, max_length=2000)
    severity: Optional[str] = Field(None, description="Perceived severity")
    media_urls: Optional[List[str]] = Field(default=[], description="URLs to photos/videos")
    
    @validator('hazard_type')
    def validate_hazard_type(cls, v):
        allowed_types = ['tsunami', 'storm_surge', 'rip_current', 'algal_bloom', 'coastal_erosion', 'other']
        if v not in allowed_types:
            raise ValueError(f'Hazard type must be one of: {", ".join(allowed_types)}')
        return v
    
    @validator('severity')
    def validate_severity(cls, v):
        if v is None:
            return v
        allowed_severities = ['low', 'moderate', 'high', 'severe']
        if v not in allowed_severities:
            raise ValueError(f'Severity must be one of: {", ".join(allowed_severities)}')
        return v


class ReportResponse(BaseModel):
    """Schema for community report response."""
    id: UUID
    user_id: Optional[UUID]
    hazard_type: str
    location: dict
    description: str
    severity: Optional[str]
    media_urls: List[str]
    status: str
    created_at: datetime
    verified_by: Optional[UUID]
    verification_notes: Optional[str]
    upvotes: int
    downvotes: int
    
    class Config:
        from_attributes = True


class ReportVerification(BaseModel):
    """Schema for verifying a report."""
    status: str = Field(..., description="New status: verified, rejected, or incorporated")
    verification_notes: Optional[str] = Field(None, description="Admin notes on verification")
    
    @validator('status')
    def validate_status(cls, v):
        allowed_statuses = ['verified', 'rejected', 'incorporated']
        if v not in allowed_statuses:
            raise ValueError(f'Status must be one of: {", ".join(allowed_statuses)}')
        return v


class ReportVote(BaseModel):
    """Schema for voting on a report."""
    vote_type: str = Field(..., description="Vote type: upvote or downvote")
    
    @validator('vote_type')
    def validate_vote_type(cls, v):
        if v not in ['upvote', 'downvote']:
            raise ValueError('Vote type must be either upvote or downvote')
        return v
