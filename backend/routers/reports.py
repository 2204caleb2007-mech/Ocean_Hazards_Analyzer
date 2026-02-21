"""
Community reports router for Ocean Hazards Analyzer.
Handles user-submitted hazard reports with verification workflow.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc
from geoalchemy2.functions import ST_AsGeoJSON
from typing import List, Optional
from datetime import datetime, timedelta
import json

from backend.database import get_db
from backend.models.report import CommunityReport
from backend.schemas.report import (
    ReportCreate, ReportResponse, ReportVerification, ReportVote
)
from backend.utils.security import get_current_user, get_current_active_user, require_coastal_manager
from backend.models.user import User

router = APIRouter()


@router.post("/submit", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
async def submit_report(
    report_data: ReportCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_active_user)
):
    """
    Submit a new community hazard report.
    Can be submitted by authenticated users or anonymously.
    """
    # Create location point
    if settings.DATABASE_URL.startswith("sqlite"):
        location_val = f'POINT({report_data.location.longitude} {report_data.location.latitude})'
    else:
        from geoalchemy2.elements import WKTElement
        point_wkt = f'POINT({report_data.location.longitude} {report_data.location.latitude})'
        location_val = WKTElement(point_wkt, srid=4326)
    
    # Create new report
    new_report = CommunityReport(
        user_id=current_user.id if current_user else None,
        hazard_type=report_data.hazard_type,
        location=location_val,
        description=report_data.description,
        severity=report_data.severity,
        media_urls=report_data.media_urls or [],
        status='pending'
    )
    
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    
    # Convert to response format
    report_dict = new_report.to_dict()
    report_dict['location'] = {
        'latitude': report_data.location.latitude,
        'longitude': report_data.location.longitude
    }
    
    return report_dict


@router.get("/feed", response_model=List[ReportResponse])
async def get_reports_feed(
    status_filter: Optional[str] = Query(None, description="Filter by status"),
    hazard_type: Optional[str] = Query(None, description="Filter by hazard type"),
    limit: int = Query(50, le=200, description="Maximum number of results"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
    db: Session = Depends(get_db)
):
    """
    Get community reports feed with filtering and pagination.
    Returns most recent reports first.
    """
    query = db.query(CommunityReport)
    
    # Apply filters
    if status_filter:
        query = query.filter(CommunityReport.status == status_filter)
    else:
        # By default, exclude rejected reports
        query = query.filter(CommunityReport.status != 'rejected')
    
    if hazard_type:
        query = query.filter(CommunityReport.hazard_type == hazard_type)
    
    # Order by most recent first
    query = query.order_by(desc(CommunityReport.created_at))
    
    # Apply pagination
    reports = query.offset(offset).limit(limit).all()
    
    # Prepare results
    results = []
    for report in reports:
        report_dict = report.to_dict()
        
        # Convert location to lat/lon dict
        if report.location:
            try:
                if settings.DATABASE_URL.startswith("sqlite"):
                    location_str = str(report.location)
                    if 'POINT' in location_str:
                        coords = location_str.replace('POINT(', '').replace(')', '').split()
                        lng, lat = float(coords[0]), float(coords[1])
                        report_dict['location'] = {'latitude': lat, 'longitude': lng}
                else:
                    from geoalchemy2.functions import ST_AsGeoJSON
                    import json
                    location_json = db.scalar(ST_AsGeoJSON(report.location))
                    location_data = json.loads(location_json)
                    report_dict['location'] = {
                        'latitude': location_data['coordinates'][1],
                        'longitude': location_data['coordinates'][0]
                    }
            except Exception as e:
                print(f"Error parsing location: {e}")
        
        results.append(report_dict)
    
    return results


@router.get("/{report_id}", response_model=ReportResponse)
async def get_report_details(
    report_id: str,
    db: Session = Depends(get_db)
):
    """
    Get detailed information about a specific report.
    """
    report = db.query(CommunityReport).filter(CommunityReport.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    report_dict = report.to_dict()
    
    # Add location as lat/lon
    if report.location:
        location_json = db.scalar(ST_AsGeoJSON(report.location))
        location_data = json.loads(location_json)
        report_dict['location'] = {
            'latitude': location_data['coordinates'][1],
            'longitude': location_data['coordinates'][0]
        }
    
    return report_dict


@router.post("/verify/{report_id}", response_model=ReportResponse)
async def verify_report(
    report_id: str,
    verification: ReportVerification,
    current_user: User = Depends(require_coastal_manager),
    db: Session = Depends(get_db)
):
    """
    Verify or reject a community report.
    Requires coastal_manager role or higher.
    
    If verified, the report can be incorporated into official hazard data.
    """
    report = db.query(CommunityReport).filter(CommunityReport.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    # Update report status
    report.status = verification.status
    report.verified_by = current_user.id
    report.verification_notes = verification.verification_notes
    
    # If verified and status is 'incorporated', create official hazard event
    if verification.status == 'incorporated':
        from backend.models.hazard import HazardEvent
        
        # Create official hazard event from report
        hazard_event = HazardEvent(
            hazard_type=report.hazard_type,
            severity=report.severity or 'moderate',
            location=report.location,
            event_time=report.created_at,
            source='community_report',
            verified=True,
            metadata={
                'report_id': str(report.id),
                'description': report.description,
                'verified_by': str(current_user.id)
            }
        )
        
        db.add(hazard_event)
    
    db.commit()
    db.refresh(report)
    
    # Convert to response format
    report_dict = report.to_dict()
    
    if report.location:
        location_json = db.scalar(ST_AsGeoJSON(report.location))
        location_data = json.loads(location_json)
        report_dict['location'] = {
            'latitude': location_data['coordinates'][1],
            'longitude': location_data['coordinates'][0]
        }
    
    return report_dict


@router.put("/{report_id}/vote")
async def vote_on_report(
    report_id: str,
    vote: ReportVote,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Vote on a community report (upvote or downvote).
    Requires authentication.
    """
    report = db.query(CommunityReport).filter(CommunityReport.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    # Update vote count
    if vote.vote_type == 'upvote':
        report.upvotes += 1
    else:
        report.downvotes += 1
    
    db.commit()
    
    return {
        "message": f"Successfully {vote.vote_type}d report",
        "upvotes": report.upvotes,
        "downvotes": report.downvotes,
        "score": report.upvotes - report.downvotes
    }


@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_report(
    report_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a report.
    Users can delete their own reports, admins can delete any report.
    """
    report = db.query(CommunityReport).filter(CommunityReport.id == report_id).first()
    
    if not report:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found"
        )
    
    # Check permissions
    if report.user_id != current_user.id and current_user.role != 'admin':
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this report"
        )
    
    db.delete(report)
    db.commit()
    
    return None


@router.get("/stats/summary")
async def get_report_statistics(db: Session = Depends(get_db)):
    """
    Get statistics about community reports.
    """
    total_reports = db.query(CommunityReport).count()
    pending_reports = db.query(CommunityReport).filter(
        CommunityReport.status == 'pending'
    ).count()
    verified_reports = db.query(CommunityReport).filter(
        CommunityReport.status == 'verified'
    ).count()
    incorporated_reports = db.query(CommunityReport).filter(
        CommunityReport.status == 'incorporated'
    ).count()
    
    # Reports by hazard type
    from sqlalchemy import func
    reports_by_type = db.query(
        CommunityReport.hazard_type,
        func.count(CommunityReport.id).label('count')
    ).group_by(CommunityReport.hazard_type).all()
    
    # Recent activity (last 7 days)
    week_ago = datetime.utcnow() - timedelta(days=7)
    recent_reports = db.query(CommunityReport).filter(
        CommunityReport.created_at >= week_ago
    ).count()
    
    return {
        "total_reports": total_reports,
        "pending_reports": pending_reports,
        "verified_reports": verified_reports,
        "incorporated_reports": incorporated_reports,
        "reports_by_type": {r[0]: r[1] for r in reports_by_type},
        "recent_reports_7d": recent_reports,
        "verification_rate": round((verified_reports + incorporated_reports) / total_reports * 100, 2) if total_reports > 0 else 0
    }
