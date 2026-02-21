"""
Database model for analysis regions.
Used for saving specific coastal areas for monitoring and analysis.
"""

from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
import uuid

from backend.database import Base, GUID, SpatialType


class AnalysisRegion(Base):
    """Model for saved analysis regions (polygons)."""
    
    __tablename__ = "analysis_regions"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    
    # Polygon defining the region
    boundary = Column(SpatialType('POLYGON', srid=4326), nullable=False)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    created_by = Column(GUID(), ForeignKey("users.id"), nullable=True)
    
    def to_dict(self):
        return {
            "id": str(self.id),
            "name": self.name,
            "description": self.description,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "created_by": str(self.created_by) if self.created_by else None
        }
