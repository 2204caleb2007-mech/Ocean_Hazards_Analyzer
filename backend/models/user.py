"""
User database model for Ocean Hazards Analyzer.
Supports role-based access control and user management.
"""

from sqlalchemy import Column, String, Boolean, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

from backend.database import Base, GUID

class User(Base):
    """User model with role-based access control."""
    
    __tablename__ = "users"
    
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255))
    organization = Column(String(255))
    
    # Role: public, researcher, coastal_manager, admin
    role = Column(String(50), nullable=False, default="public")
    
    # Account status
    is_active = Column(Boolean, default=True)
    email_verified = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime)
    
    # Notification preferences (JSON)
    notification_preferences = Column(
        JSON,
        default={"email_alerts": True, "push_notifications": False}
    )
    
    # Relationships
    saved_analyses = relationship("UserSavedAnalyses", back_populates="user", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<User {self.email} ({self.role})>"
    
    def to_dict(self):
        """Convert user to dictionary (excludes password)."""
        return {
            "id": str(self.id),
            "email": self.email,
            "full_name": self.full_name,
            "organization": self.organization,
            "role": self.role,
            "is_active": self.is_active,
            "email_verified": self.email_verified,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "last_login": self.last_login.isoformat() if self.last_login else None,
            "notification_preferences": self.notification_preferences,
        }
