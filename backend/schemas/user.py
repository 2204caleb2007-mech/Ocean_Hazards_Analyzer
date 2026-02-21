"""
Pydantic schemas for user-related requests and responses.
"""

from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, Dict
from datetime import datetime
from uuid import UUID


class UserCreate(BaseModel):
    """Schema for user registration."""
    email: EmailStr
    password: str = Field(..., min_length=8, description="Password must be at least 8 characters")
    full_name: Optional[str] = None
    organization: Optional[str] = None
    role: str = Field(default="public", description="User role: public, researcher, coastal_manager, admin")
    
    @validator('role')
    def validate_role(cls, v):
        allowed_roles = ['public', 'researcher', 'coastal_manager', 'admin']
        if v not in allowed_roles:
            raise ValueError(f'Role must be one of: {", ".join(allowed_roles)}')
        return v


class UserLogin(BaseModel):
    """Schema for user login."""
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    """Schema for updating user profile."""
    full_name: Optional[str] = None
    organization: Optional[str] = None
    notification_preferences: Optional[Dict] = None


class UserResponse(BaseModel):
    """Schema for user response (excludes password)."""
    id: UUID
    email: EmailStr
    full_name: Optional[str]
    organization: Optional[str]
    role: str
    is_active: bool
    email_verified: bool
    created_at: datetime
    last_login: Optional[datetime]
    notification_preferences: Dict
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    expires_in: int  # seconds


class TokenData(BaseModel):
    """Schema for token payload data."""
    email: Optional[str] = None
    user_id: Optional[str] = None
    role: Optional[str] = None


class PasswordChange(BaseModel):
    """Schema for password change."""
    current_password: str
    new_password: str = Field(..., min_length=8)
