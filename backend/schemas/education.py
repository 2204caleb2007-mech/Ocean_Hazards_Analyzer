"""
Pydantic schemas for educational content.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID


class EducationContentCreate(BaseModel):
    """Schema for creating educational content."""
    title: str = Field(..., min_length=5, max_length=255)
    content_type: str = Field(..., description="Type: article, video, infographic, quiz")
    hazard_type: Optional[str] = Field(None, description="Related hazard type")
    content: str = Field(..., description="Content body (markdown or HTML)")
    media_urls: Optional[List[str]] = Field(default=[], description="Media URLs")
    difficulty_level: Optional[str] = Field("beginner", description="Difficulty level")


class EducationContentResponse(BaseModel):
    """Schema for educational content response."""
    id: UUID
    title: str
    content_type: str
    hazard_type: Optional[str]
    content: str
    media_urls: List[str]
    difficulty_level: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    author_id: Optional[UUID]
    
    class Config:
        from_attributes = True


class QuizSubmission(BaseModel):
    """Schema for quiz submission."""
    content_id: UUID
    answers: dict = Field(..., description="User's answers")


class QuizResult(BaseModel):
    """Schema for quiz result."""
    score: int
    total_questions: int
    percentage: float
    passed: bool
    feedback: str
