"""
Analytics models for Ocean Hazards Analyzer.
Includes support for saved user analyses and custom reports.
"""

from sqlalchemy import Column, Integer, String, JSON, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from backend.database import Base, GUID


class UserSavedAnalyses(Base):
    """Model for storing user-saved analysis parameters and summaries."""
    
    __tablename__ = "user_saved_analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(GUID(), ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    analysis_type = Column(String(50), nullable=False)  # e.g., 'trend', 'regional', 'heatmap'
    parameters = Column(JSON, nullable=False)  # Query parameters used
    results_summary = Column(JSON, nullable=True)  # Cached summary of results
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="saved_analyses")
