"""
Hazard event database models for Ocean Hazards Analyzer.
Stores ocean hazard data from various sources with geospatial support.
"""

from sqlalchemy import Column, String, DateTime, Numeric, Boolean, JSON, Index
from datetime import datetime
import uuid

from backend.database import Base, GUID, SpatialType


class HazardEvent(Base):
    """Model for ocean hazard events."""
    
    __tablename__ = "hazard_events"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    
    # Hazard type: tsunami, storm_surge, rip_current, algal_bloom, coastal_erosion
    hazard_type = Column(String(50), nullable=False, index=True)
    
    # Severity: low, moderate, high, severe
    severity = Column(String(20), index=True)
    
    # Geospatial location
    location = Column(SpatialType('POINT', srid=4326), nullable=False)
    
    # Region name for easier querying
    region = Column(String(100), index=True)
    
    # Magnitude/intensity (varies by hazard type)
    magnitude = Column(Numeric)
    
    # Event timestamp
    event_time = Column(DateTime, nullable=False, index=True)
    
    # When this event was detected/recorded
    detected_at = Column(DateTime, default=datetime.utcnow)
    
    # Data source: noaa, usgs, nasa, user_report, etc.
    source = Column(String(100), index=True)
    
    # Confidence score (0-1) for ML predictions
    confidence_score = Column(Numeric)
    
    # Additional metadata (JSON)
    extra_data = Column(JSON)
    
    # Verification status
    verified = Column(Boolean, default=False)
    
    # Spatial index
    __table_args__ = (
        Index('idx_hazard_events_type_time', 'hazard_type', 'event_time'),
    )
    
    def __repr__(self):
        return f"<HazardEvent {self.hazard_type} at {self.region} ({self.severity})>"
    
    def to_dict(self, db=None):
        """Convert hazard event to dictionary."""
        d = {
            "id": str(self.id),
            "hazard_type": self.hazard_type,
            "severity": self.severity,
            "region": self.region,
            "magnitude": float(self.magnitude) if self.magnitude else None,
            "event_time": self.event_time.isoformat() if self.event_time else None,
            "detected_at": self.detected_at.isoformat() if self.detected_at else None,
            "source": self.source,
            "confidence_score": float(self.confidence_score) if self.confidence_score else None,
            "extra_data": self.extra_data or {},
            "verified": self.verified or False,
        }
        
        # Handle location serialization
        if self.location:
            try:
                location_str = str(self.location)
                if 'POINT' in location_str:
                    coords = location_str.replace('POINT(', '').replace(')', '').split()
                    d['location'] = {
                        'longitude': float(coords[0]),
                        'latitude': float(coords[1])
                    }
                elif hasattr(self.location, 'x') and hasattr(self.location, 'y'):
                    d['location'] = {
                        'longitude': self.location.x,
                        'latitude': self.location.y
                    }
            except Exception:
                pass
        return d


class HazardPrediction(Base):
    """Model for ML-based hazard predictions."""
    
    __tablename__ = "hazard_predictions"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    
    # Hazard type being predicted
    hazard_type = Column(String(50), nullable=False)
    
    # Predicted area
    location = Column(SpatialType('POLYGON', srid=4326), nullable=False)
    
    # When the hazard is predicted to occur
    prediction_time = Column(DateTime)
    
    # Confidence interval [lower, upper]
    confidence_interval = Column(JSON)
    
    # Predicted magnitude
    predicted_magnitude = Column(Numeric)
    
    # ML model version used
    model_version = Column(String(50))
    
    # Model parameters and inputs
    parameters = Column(JSON)
    
    # When prediction was created
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f"<HazardPrediction {self.hazard_type} at {self.prediction_time}>"
