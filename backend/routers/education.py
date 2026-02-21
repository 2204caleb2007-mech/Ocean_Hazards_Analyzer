"""
Educational content router for Ocean Hazards Analyzer.
Provides safety protocols, articles, videos, and quizzes.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from backend.database import get_db
from backend.models.education import EducationalContent
from backend.schemas.education import (
    EducationContentCreate, EducationContentResponse,
    QuizSubmission, QuizResult
)
from backend.utils.security import get_current_user, require_admin
from backend.models.user import User

router = APIRouter()


@router.get("/articles", response_model=List[EducationContentResponse])
async def get_articles(
    hazard_type: Optional[str] = Query(None, description="Filter by hazard type"),
    content_type: Optional[str] = Query(None, description="Filter by content type"),
    difficulty_level: Optional[str] = Query(None, description="Filter by difficulty"),
    limit: int = Query(50, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """
    Get educational articles and content.
    Supports filtering by hazard type, content type, and difficulty.
    """
    query = db.query(EducationalContent)
    
    if hazard_type:
        query = query.filter(EducationalContent.hazard_type == hazard_type)
    
    if content_type:
        query = query.filter(EducationalContent.content_type == content_type)
    
    if difficulty_level:
        query = query.filter(EducationalContent.difficulty_level == difficulty_level)
    
    # Order by most recent first
    query = query.order_by(EducationalContent.created_at.desc())
    
    articles = query.offset(offset).limit(limit).all()
    
    return articles


@router.get("/articles/{article_id}", response_model=EducationContentResponse)
async def get_article(
    article_id: str,
    db: Session = Depends(get_db)
):
    """
    Get a specific educational article by ID.
    """
    article = db.query(EducationalContent).filter(
        EducationalContent.id == article_id
    ).first()
    
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Article not found"
        )
    
    return article


@router.post("/articles", response_model=EducationContentResponse, status_code=status.HTTP_201_CREATED)
async def create_article(
    article_data: EducationContentCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """
    Create new educational content.
    Requires admin role.
    """
    new_article = EducationalContent(
        title=article_data.title,
        content_type=article_data.content_type,
        hazard_type=article_data.hazard_type,
        content=article_data.content,
        media_urls=article_data.media_urls or [],
        difficulty_level=article_data.difficulty_level,
        author_id=current_user.id
    )
    
    db.add(new_article)
    db.commit()
    db.refresh(new_article)
    
    return new_article


@router.get("/safety-protocols/{hazard_type}")
async def get_safety_protocol(
    hazard_type: str,
    db: Session = Depends(get_db)
):
    """
    Get safety protocol for a specific hazard type.
    Returns step-by-step safety instructions.
    """
    # Query for safety protocol articles
    protocol = db.query(EducationalContent).filter(
        EducationalContent.hazard_type == hazard_type,
        EducationalContent.title.ilike('%safety%')
    ).first()
    
    if protocol:
        return {
            "hazard_type": hazard_type,
            "protocol": protocol.to_dict()
        }
    
    # Return default safety protocols if not found in database
    default_protocols = {
        "tsunami": {
            "title": "Tsunami Safety Protocol",
            "steps": [
                "Move to higher ground immediately",
                "Stay away from beaches and coastal areas",
                "Listen to emergency broadcasts",
                "Do not return until authorities declare it safe",
                "If caught in water, grab onto floating debris"
            ],
            "preparation": [
                "Know evacuation routes",
                "Have emergency kit ready",
                "Practice evacuation drills",
                "Identify safe zones"
            ]
        },
        "rip_current": {
            "title": "Rip Current Safety",
            "steps": [
                "Don't fight the current",
                "Swim parallel to shore",
                "Once free, swim at angle toward shore",
                "If unable to escape, float and signal for help",
                "Never swim alone"
            ],
            "prevention": [
                "Swim near lifeguards",
                "Check beach conditions",
                "Learn to identify rip currents",
                "Avoid swimming in rough conditions"
            ]
        },
        "storm_surge": {
            "title": "Storm Surge Safety",
            "steps": [
                "Evacuate if ordered by authorities",
                "Move to higher ground",
                "Avoid flooded areas",
                "Stay indoors during storm",
                "Monitor weather updates"
            ],
            "preparation": [
                "Know evacuation routes",
                "Secure property",
                "Stock emergency supplies",
                "Have communication plan"
            ]
        },
        "algal_bloom": {
            "title": "Harmful Algal Bloom Safety",
            "steps": [
                "Avoid contact with discolored water",
                "Don't consume local seafood",
                "Keep pets away from affected areas",
                "Rinse with fresh water if exposed",
                "Seek medical attention if symptoms occur"
            ],
            "symptoms": [
                "Skin rashes",
                "Respiratory irritation",
                "Nausea",
                "Dizziness"
            ]
        },
        "coastal_erosion": {
            "title": "Coastal Erosion Safety",
            "steps": [
                "Stay away from eroding cliffs",
                "Avoid building near unstable areas",
                "Report significant erosion",
                "Follow local advisories",
                "Don't attempt to stabilize alone"
            ],
            "prevention": [
                "Support coastal protection measures",
                "Avoid disturbing vegetation",
                "Report illegal activities",
                "Follow building codes"
            ]
        }
    }
    
    if hazard_type in default_protocols:
        return {
            "hazard_type": hazard_type,
            "protocol": default_protocols[hazard_type]
        }
    
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=f"No safety protocol found for hazard type: {hazard_type}"
    )


@router.post("/quiz/submit", response_model=QuizResult)
async def submit_quiz(
    submission: QuizSubmission,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Submit quiz answers and get results.
    Requires authentication.
    """
    # Get quiz content
    quiz = db.query(EducationalContent).filter(
        EducationalContent.id == submission.content_id,
        EducationalContent.content_type == 'quiz'
    ).first()
    
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    # Placeholder quiz grading logic
    # In production, quiz questions and answers would be stored in metadata
    total_questions = len(submission.answers)
    correct_answers = 0
    
    # Simple grading (would be more sophisticated in production)
    for question_id, answer in submission.answers.items():
        # Placeholder: assume 70% correct
        if hash(question_id) % 10 < 7:
            correct_answers += 1
    
    percentage = (correct_answers / total_questions * 100) if total_questions > 0 else 0
    passed = percentage >= 70
    
    feedback = "Excellent work!" if percentage >= 90 else \
               "Good job!" if percentage >= 70 else \
               "Keep studying and try again!"
    
    return {
        "score": correct_answers,
        "total_questions": total_questions,
        "percentage": round(percentage, 2),
        "passed": passed,
        "feedback": feedback
    }


@router.get("/categories")
async def get_content_categories(db: Session = Depends(get_db)):
    """
    Get available content categories and counts.
    """
    from sqlalchemy import func
    
    # Count by content type
    by_type = db.query(
        EducationalContent.content_type,
        func.count(EducationalContent.id).label('count')
    ).group_by(EducationalContent.content_type).all()
    
    # Count by hazard type
    by_hazard = db.query(
        EducationalContent.hazard_type,
        func.count(EducationalContent.id).label('count')
    ).filter(
        EducationalContent.hazard_type.isnot(None)
    ).group_by(EducationalContent.hazard_type).all()
    
    # Count by difficulty
    by_difficulty = db.query(
        EducationalContent.difficulty_level,
        func.count(EducationalContent.id).label('count')
    ).group_by(EducationalContent.difficulty_level).all()
    
    return {
        "by_content_type": {t[0]: t[1] for t in by_type},
        "by_hazard_type": {h[0]: h[1] for h in by_hazard},
        "by_difficulty": {d[0]: d[1] for d in by_difficulty},
        "total_content": db.query(EducationalContent).count()
    }
