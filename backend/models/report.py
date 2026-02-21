"""
Community report database model.
Stores user-submitted hazard reports with verification workflow.
"""

from sqlalchemy import Column, String, DateTime, Integer, Boolean, ForeignKey, Text, JSON, Index
from datetime import datetime
import uuid

from backend.database import Base, GUID, SpatialType


class CommunityReport(Base):
    """Model for user-submitted hazard reports."""
    
    __tablename__ = "community_reports"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    
    # User who submitted the report (nullable for anonymous reports)
    user_id = Column(GUID(), ForeignKey('users.id', ondelete='SET NULL'), nullable=True)
    
    # Hazard type
    hazard_type = Column(String(50), nullable=False, index=True)
    
    # Location
    location = Column(SpatialType('POINT', srid=4326), nullable=False)
    
    # Report description
    description = Column(Text)
    
    # Severity: low, moderate, high, severe
    severity = Column(String(20))
    
    # Media URLs (photos/videos)
    media_urls = Column(JSON)  # Using JSON for compatibility
    
    # Status: pending, verified, rejected, incorporated
    status = Column(String(20), default='pending', index=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Verification
    verified_by = Column(GUID(), ForeignKey('users.id', ondelete='SET NULL'), nullable=True)
    verification_notes = Column(Text)
    
    # Community voting
    upvotes = Column(Integer, default=0)
    downvotes = Column(Integer, default=0)
    
    # Metadata for external sources (e.g., Instagram ID, HTML embed)
    extra_data = Column(JSON, nullable=True)
    
    # Spatial index
    __table_args__ = (
        Index('idx_community_reports_status_time', 'status', 'created_at'),
    )
    
    def __repr__(self):
        return f"<CommunityReport {self.hazard_type} ({self.status})>"
    
    def to_dict(self):
        """Convert report to dictionary."""
        return {
            "id": str(self.id),
            "user_id": str(self.user_id) if self.user_id else None,
            "hazard_type": self.hazard_type,
            "description": self.description,
            "severity": self.severity,
            "media_urls": self.media_urls or [],
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "verified_by": str(self.verified_by) if self.verified_by else None,
            "verification_notes": self.verification_notes,
            "upvotes": self.upvotes or 0,
            "downvotes": self.downvotes or 0,
            "extra_data": self.extra_data or {},
        }
