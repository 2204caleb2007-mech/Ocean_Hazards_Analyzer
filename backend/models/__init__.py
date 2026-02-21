"""
Package initialization for models.
Imports all models for easy access and Alembic autogeneration.
"""

from backend.models.user import User
from backend.models.hazard import HazardEvent, HazardPrediction
from backend.models.report import CommunityReport
from backend.models.education import EducationalContent
from backend.models.map import AnalysisRegion
from backend.models.analytics import UserSavedAnalyses

__all__ = [
    "User",
    "HazardEvent",
    "HazardPrediction",
    "CommunityReport",
    "EducationalContent",
    "AnalysisRegion",
    "UserSavedAnalyses",
]
