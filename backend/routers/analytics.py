"""
Analytics router for Ocean Hazards Analyzer.
Provides trend analysis, statistics, and data visualization endpoints.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import Optional, List
from datetime import datetime, timedelta

from backend.database import get_db
from backend.models.hazard import HazardEvent
from backend.models.report import CommunityReport
from backend.models.user import User
from backend.models.analytics import UserSavedAnalyses
from backend.schemas.analytics import SavedAnalysisCreate, SavedAnalysisResponse
from backend.utils.security import get_current_user

router = APIRouter()


@router.get("/trends")
async def get_hazard_trends(
    hazard_type: Optional[str] = Query(None, description="Filter by hazard type"),
    days: int = Query(30, description="Number of days to analyze"),
    db: Session = Depends(get_db)
):
    """
    Get hazard trends over time.
    Analyzes frequency and severity patterns.
    """
    start_date = datetime.utcnow() - timedelta(days=days)
    
    query = db.query(HazardEvent).filter(HazardEvent.event_time >= start_date)
    
    if hazard_type:
        query = query.filter(HazardEvent.hazard_type == hazard_type)
    
    events = query.all()
    
    # Group by day
    daily_counts = {}
    severity_distribution = {'low': 0, 'moderate': 0, 'high': 0, 'severe': 0}
    
    for event in events:
        day_key = event.event_time.date().isoformat()
        daily_counts[day_key] = daily_counts.get(day_key, 0) + 1
        
        if event.severity:
            severity_distribution[event.severity] = severity_distribution.get(event.severity, 0) + 1
    
    # Calculate trend
    total_events = len(events)
    avg_per_day = total_events / days if days > 0 else 0
    
    # Get comparison with previous period
    prev_start = start_date - timedelta(days=days)
    prev_query = db.query(HazardEvent).filter(
        and_(
            HazardEvent.event_time >= prev_start,
            HazardEvent.event_time < start_date
        )
    )
    
    if hazard_type:
        prev_query = prev_query.filter(HazardEvent.hazard_type == hazard_type)
    
    prev_count = prev_query.count()
    
    change_percent = ((total_events - prev_count) / prev_count * 100) if prev_count > 0 else 0
    
    return {
        "period_days": days,
        "total_events": total_events,
        "average_per_day": round(avg_per_day, 2),
        "change_from_previous_period": round(change_percent, 2),
        "daily_counts": daily_counts,
        "severity_distribution": severity_distribution,
        "trend": "increasing" if change_percent > 10 else "decreasing" if change_percent < -10 else "stable"
    }


@router.get("/statistics")
async def get_statistics(db: Session = Depends(get_db)):
    """
    Get overall system statistics.
    """
    # Total hazard events
    total_hazards = db.query(HazardEvent).count()
    
    # Hazards by type
    hazards_by_type = db.query(
        HazardEvent.hazard_type,
        func.count(HazardEvent.id).label('count')
    ).group_by(HazardEvent.hazard_type).all()
    
    # Recent activity (last 24 hours)
    day_ago = datetime.utcnow() - timedelta(hours=24)
    recent_hazards = db.query(HazardEvent).filter(
        HazardEvent.event_time >= day_ago
    ).count()
    
    # Active alerts (high severity in last 6 hours)
    alert_threshold = datetime.utcnow() - timedelta(hours=6)
    active_alerts = db.query(HazardEvent).filter(
        and_(
            HazardEvent.event_time >= alert_threshold,
            HazardEvent.severity.in_(['high', 'severe'])
        )
    ).count()
    
    # Community reports
    total_reports = db.query(CommunityReport).count()
    pending_reports = db.query(CommunityReport).filter(
        CommunityReport.status == 'pending'
    ).count()
    
    # Data sources
    sources = db.query(
        HazardEvent.source,
        func.count(HazardEvent.id).label('count')
    ).group_by(HazardEvent.source).all()
    
    return {
        "total_hazard_events": total_hazards,
        "hazards_by_type": {h[0]: h[1] for h in hazards_by_type},
        "recent_hazards_24h": recent_hazards,
        "active_alerts": active_alerts,
        "community_reports": {
            "total": total_reports,
            "pending": pending_reports
        },
        "data_sources": {s[0]: s[1] for s in sources},
        "last_updated": datetime.utcnow().isoformat()
    }


@router.get("/heatmap")
async def get_hazard_heatmap(
    hazard_type: Optional[str] = Query(None, description="Filter by hazard type"),
    days: int = Query(30, description="Number of days to analyze"),
    db: Session = Depends(get_db)
):
    start_date = datetime.utcnow() - timedelta(days=days)
    
    query = db.query(HazardEvent).filter(HazardEvent.event_time >= start_date)
    
    if hazard_type:
        query = query.filter(HazardEvent.hazard_type == hazard_type)
    
    events = query.limit(500).all()  # Limit for performance
    
    # Convert to heatmap points
    heatmap_points = []
    
    for event in events:
        if event.location:
            try:
                if settings.DATABASE_URL.startswith("sqlite"):
                    # For SQLite, location is stored as a WKT string or simple coordinates
                    location_str = str(event.location)
                    if 'POINT' in location_str:
                        # Parse 'POINT(lon lat)'
                        coords = location_str.replace('POINT(', '').replace(')', '').split()
                        lng, lat = float(coords[0]), float(coords[1])
                    else:
                        # Fallback or other format
                        continue
                else:
                    from geoalchemy2.functions import ST_AsGeoJSON
                    import json
                    location_json = db.scalar(ST_AsGeoJSON(event.location))
                    location_data = json.loads(location_json)
                    lng, lat = location_data['coordinates'][0], location_data['coordinates'][1]
                
                # Weight by severity
                weight = 1
                if event.severity == 'moderate':
                    weight = 2
                elif event.severity == 'high':
                    weight = 3
                elif event.severity == 'severe':
                    weight = 4
                
                heatmap_points.append({
                    'lat': lat,
                    'lng': lng,
                    'weight': weight,
                    'hazard_type': event.hazard_type,
                    'severity': event.severity
                })
            except Exception as e:
                print(f"Error parsing location: {e}")
                continue
    
    return {
        "points": heatmap_points,
        "count": len(heatmap_points),
        "period_days": days,
        "hazard_type": hazard_type or "all"
    }


@router.post("/custom-chart")
async def create_custom_chart(
    chart_type: str = Query(..., description="Chart type: line, bar, pie"),
    metric: str = Query(..., description="Metric to chart: count, severity, type"),
    hazard_type: Optional[str] = Query(None),
    days: int = Query(30),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generate custom chart data based on user parameters.
    Requires authentication.
    """
    start_date = datetime.utcnow() - timedelta(days=days)
    
    query = db.query(HazardEvent).filter(HazardEvent.event_time >= start_date)
    
    if hazard_type:
        query = query.filter(HazardEvent.hazard_type == hazard_type)
    
    events = query.all()
    
    chart_data = {
        "chart_type": chart_type,
        "metric": metric,
        "labels": [],
        "data": [],
        "title": f"Hazard {metric.title()} Analysis"
    }
    
    if metric == "count":
        # Count by day
        daily_counts = {}
        for event in events:
            day = event.event_time.date().isoformat()
            daily_counts[day] = daily_counts.get(day, 0) + 1
        
        chart_data["labels"] = list(daily_counts.keys())
        chart_data["data"] = list(daily_counts.values())
    
    elif metric == "type":
        # Count by hazard type
        type_counts = {}
        for event in events:
            type_counts[event.hazard_type] = type_counts.get(event.hazard_type, 0) + 1
        
        chart_data["labels"] = list(type_counts.keys())
        chart_data["data"] = list(type_counts.values())
    
    elif metric == "severity":
        # Count by severity
        severity_counts = {'low': 0, 'moderate': 0, 'high': 0, 'severe': 0}
        for event in events:
            if event.severity:
                severity_counts[event.severity] += 1
        
        chart_data["labels"] = list(severity_counts.keys())
        chart_data["data"] = list(severity_counts.values())
    
    return chart_data


@router.get("/regional-analysis/{region}")
async def get_regional_analysis(
    region: str,
    days: int = Query(90, description="Number of days to analyze"),
    db: Session = Depends(get_db)
):
    """
    Get detailed analysis for a specific region.
    """
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Get events in region
    events = db.query(HazardEvent).filter(
        and_(
            HazardEvent.region.ilike(f"%{region}%"),
            HazardEvent.event_time >= start_date
        )
    ).all()
    
    # Analyze by type
    type_distribution = {}
    severity_distribution = {'low': 0, 'moderate': 0, 'high': 0, 'severe': 0}
    
    for event in events:
        type_distribution[event.hazard_type] = type_distribution.get(event.hazard_type, 0) + 1
        if event.severity:
            severity_distribution[event.severity] += 1
    
    # Find most common hazard
    most_common = max(type_distribution.items(), key=lambda x: x[1]) if type_distribution else (None, 0)
    
    # Calculate risk score (0-100)
    risk_score = min(100, len(events) * 2 + severity_distribution['severe'] * 10 + severity_distribution['high'] * 5)
    
    return {
        "region": region,
        "period_days": days,
        "total_events": len(events),
        "hazard_distribution": type_distribution,
        "severity_distribution": severity_distribution,
        "most_common_hazard": most_common[0],
        "risk_score": risk_score,
        "risk_level": "high" if risk_score > 70 else "moderate" if risk_score > 40 else "low"
    }


@router.post("/saved", response_model=SavedAnalysisResponse)
async def save_analysis(
    analysis: SavedAnalysisCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Save a new analysis to the user's profile.
    """
    db_analysis = UserSavedAnalyses(
        **analysis.dict(),
        user_id=current_user.id
    )
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    return db_analysis


@router.get("/saved", response_model=List[SavedAnalysisResponse])
async def list_saved_analyses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    List all saved analyses for the current user.
    """
    return db.query(UserSavedAnalyses).filter(
        UserSavedAnalyses.user_id == current_user.id
    ).order_by(UserSavedAnalyses.created_at.desc()).all()


@router.delete("/saved/{id}")
async def delete_saved_analysis(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a saved analysis.
    """
    analysis = db.query(UserSavedAnalyses).filter(
        and_(
            UserSavedAnalyses.id == id,
            UserSavedAnalyses.user_id == current_user.id
        )
    ).first()
    
    if not analysis:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    db.delete(analysis)
    db.commit()
    return {"message": "Analysis deleted successfully"}
