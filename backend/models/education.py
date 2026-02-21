"""
Educational content database model.
Stores articles, videos, quizzes, and safety protocols.
"""

from sqlalchemy import Column, String, DateTime, Text, JSON, ForeignKey, Index
from datetime import datetime
import uuid

from backend.database import Base, GUID


class EducationalContent(Base):
    """Model for educational content."""
    
    __tablename__ = "educational_content"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    
    # Content title
    title = Column(String(255), nullable=False)
    
    # Content type: article, video, infographic, quiz
    content_type = Column(String(50), index=True)
    
    # Related hazard type (optional)
    hazard_type = Column(String(50), index=True)
    
    # Content body (markdown or HTML)
    content = Column(Text)
    
    # Media URLs (images, videos)
    media_urls = Column(JSON)  # Using JSON for compatibility
    
    # Difficulty level: beginner, intermediate, advanced
    difficulty_level = Column(String(20))
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, onupdate=datetime.utcnow)
    
    # Author
    author_id = Column(GUID(), ForeignKey('users.id', ondelete='SET NULL'), nullable=True)
    
    __table_args__ = (
        Index('idx_educational_content_type_hazard', 'content_type', 'hazard_type'),
    )
    
    def __repr__(self):
        return f"<EducationalContent {self.title} ({self.content_type})>"
    
    def to_dict(self):
        """Convert content to dictionary."""
        return {
            "id": str(self.id),
            "title": self.title,
            "content_type": self.content_type,
            "hazard_type": self.hazard_type,
            "content": self.content,
            "media_urls": self.media_urls or [],
            "difficulty_level": self.difficulty_level,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "author_id": str(self.author_id) if self.author_id else None,
        }
