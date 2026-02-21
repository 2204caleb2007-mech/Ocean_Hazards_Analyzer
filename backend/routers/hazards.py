"""
Hazard data router for Ocean Hazards Analyzer.
Handles real-time monitoring, historical data, and predictions.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from geoalchemy2.functions import ST_AsGeoJSON, ST_Distance, ST_DWithin
from typing import List, Optional
from datetime import datetime, timedelta
import json

from backend.database import get_db
from backend.models.hazard import HazardEvent, HazardPrediction
from backend.schemas.hazard import (
    HazardEventCreate, HazardEventResponse, RealtimeHazardsResponse,
    HazardPredictionRequest, HazardPredictionResponse, HistoricalHazardsQuery
)
from backend.utils.security import get_current_user, require_researcher
from backend.models.user import User

router = APIRouter()


@router.get("/realtime", response_model=RealtimeHazardsResponse)
async def get_realtime_hazards(db: Session = Depends(get_db)):
    """
    Get real-time ocean hazard data aggregated by type.
    Returns active alerts and recent events for all hazard types.
    """
    # Get events from last 24 hours
    since = datetime.utcnow() - timedelta(hours=24)
    
    # Query recent events by type
    recent_events = db.query(HazardEvent).filter(
        HazardEvent.event_time >= since
    ).all()
    
    # Aggregate by hazard type
    tsunami_events = [e for e in recent_events if e.hazard_type == 'tsunami']
    storm_surge_events = [e for e in recent_events if e.hazard_type == 'storm_surge']
    rip_current_events = [e for e in recent_events if e.hazard_type == 'rip_current']
    algal_bloom_events = [e for e in recent_events if e.hazard_type == 'algal_bloom']
    erosion_events = [e for e in recent_events if e.hazard_type == 'coastal_erosion']
    
    # Count active alerts (high severity events from last 6 hours)
    alert_threshold = datetime.utcnow() - timedelta(hours=6)
    
    def get_active_alerts(events):
        return len([e for e in events if e.event_time >= alert_threshold and e.severity in ['high', 'severe']])
    
    def get_warning_level(events):
        high_count = len([e for e in events if e.severity in ['high', 'severe']])
        if high_count >= 3:
            return "red"
        elif high_count >= 1:
            return "orange"
        elif len(events) > 0:
            return "yellow"
        return "green"
    
    return {
        "tsunami": {
            "active_alerts": get_active_alerts(tsunami_events),
            "warning_level": get_warning_level(tsunami_events),
            "latest_events": [e.to_dict() for e in tsunami_events[:5]]
        },
        "storm_surge": {
            "active_alerts": get_active_alerts(storm_surge_events),
            "warning_level": get_warning_level(storm_surge_events),
            "latest_events": [e.to_dict() for e in storm_surge_events[:5]]
        },
        "rip_currents": {
            "active_alerts": get_active_alerts(rip_current_events),
            "warning_level": get_warning_level(rip_current_events),
            "latest_events": [e.to_dict() for e in rip_current_events[:5]]
        },
        "harmful_algal_blooms": {
            "active_alerts": get_active_alerts(algal_bloom_events),
            "warning_level": get_warning_level(algal_bloom_events),
            "latest_events": [e.to_dict() for e in algal_bloom_events[:5]]
        },
        "coastal_erosion": {
            "active_alerts": get_active_alerts(erosion_events),
            "warning_level": get_warning_level(erosion_events),
            "latest_events": [e.to_dict() for e in erosion_events[:5]]
        },
        "last_updated": datetime.utcnow()
    }


@router.get("/historical", response_model=List[HazardEventResponse])
async def get_historical_hazards(
    hazard_type: Optional[str] = Query(None, description="Filter by hazard type"),
    region: Optional[str] = Query(None, description="Filter by region"),
    severity: Optional[str] = Query(None, description="Filter by severity"),
    start_date: Optional[datetime] = Query(None, description="Start date for filtering"),
    end_date: Optional[datetime] = Query(None, description="End date for filtering"),
    limit: int = Query(100, le=1000, description="Maximum number of results"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
    db: Session = Depends(get_db)
):
    """
    Get historical hazard data with filtering and pagination.
    Supports filtering by type, region, severity, and date range.
    """
    query = db.query(HazardEvent)
    
    # Apply filters
    if hazard_type:
        query = query.filter(HazardEvent.hazard_type == hazard_type)
    
    if region:
        query = query.filter(HazardEvent.region.ilike(f"%{region}%"))
    
    if severity:
        query = query.filter(HazardEvent.severity == severity)
    
    if start_date:
        query = query.filter(HazardEvent.event_time >= start_date)
    
    if end_date:
        query = query.filter(HazardEvent.event_time <= end_date)
    
    # Order by most recent first
    query = query.order_by(HazardEvent.event_time.desc())
    
    # Apply pagination
    events = query.offset(offset).limit(limit).all()
    
    return [event.to_dict() for event in events]


@router.get("/{hazard_id}")
async def get_hazard_details(
    hazard_id: str,
    db: Session = Depends(get_db)
):
    """
    Get detailed information about a specific hazard event.
    """
    event = db.query(HazardEvent).filter(HazardEvent.id == hazard_id).first()
    
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hazard event not found"
        )
    
    return event.to_dict()


@router.get("/types/list")
async def get_hazard_types():
    """
    Get list of all supported hazard types.
    """
    return {
        "hazard_types": [
            {
                "id": "tsunami",
                "name": "Tsunami",
                "description": "Large ocean waves caused by underwater earthquakes or landslides"
            },
            {
                "id": "storm_surge",
                "name": "Storm Surge",
                "description": "Abnormal rise in sea level during storms"
            },
            {
                "id": "rip_current",
                "name": "Rip Current",
                "description": "Strong, narrow currents flowing away from shore"
            },
            {
                "id": "algal_bloom",
                "name": "Harmful Algal Bloom",
                "description": "Rapid increase in algae population, potentially toxic"
            },
            {
                "id": "coastal_erosion",
                "name": "Coastal Erosion",
                "description": "Loss of coastal land due to wave action and currents"
            }
        ]
    }


@router.get("/regions/list")
async def get_monitored_regions(db: Session = Depends(get_db)):
    """
    Get list of regions with hazard data.
    """
    # Get distinct regions from hazard events
    regions = db.query(HazardEvent.region).distinct().filter(
        HazardEvent.region.isnot(None)
    ).all()
    
    region_list = [r[0] for r in regions if r[0]]
    
    return {
        "regions": sorted(region_list),
        "count": len(region_list)
    }


@router.post("/predict", response_model=HazardPredictionResponse)
async def predict_hazard(
    prediction_request: HazardPredictionRequest,
    current_user: User = Depends(require_researcher),
    db: Session = Depends(get_db)
):
    """
    Generate ML-based hazard prediction.
    Requires researcher role or higher.
    
    Note: This is a placeholder implementation.
    Actual ML model integration would be implemented here.
    """
    # Parse timeframe
    timeframe_hours = 24
    if prediction_request.timeframe.endswith('h'):
        timeframe_hours = int(prediction_request.timeframe[:-1])
    elif prediction_request.timeframe.endswith('d'):
        timeframe_hours = int(prediction_request.timeframe[:-1]) * 24
    
    prediction_time = datetime.utcnow() + timedelta(hours=timeframe_hours)
    
    # Placeholder prediction logic
    # In production, this would call an actual ML model
    risk_level = "moderate"
    confidence = 0.75
    
    # Get recent events of same type in region
    recent_events = db.query(HazardEvent).filter(
        and_(
            HazardEvent.hazard_type == prediction_request.hazard_type,
            HazardEvent.region.ilike(f"%{prediction_request.region}%"),
            HazardEvent.event_time >= datetime.utcnow() - timedelta(days=30)
        )
    ).count()
    
    if recent_events >= 5:
        risk_level = "high"
        confidence = 0.85
    elif recent_events >= 2:
        risk_level = "moderate"
        confidence = 0.70
    else:
        risk_level = "low"
        confidence = 0.60
    
    # Create prediction response
    return {
        "id": "pred-" + str(datetime.utcnow().timestamp()),
        "hazard_type": prediction_request.hazard_type,
        "prediction_time": prediction_time,
        "predicted_magnitude": 2.5 if risk_level == "high" else 1.5,
        "confidence_interval": [0.5, 3.5] if risk_level == "high" else [0.3, 2.0],
        "risk_level": risk_level,
        "affected_areas": [prediction_request.region],
        "model_version": "v1.0-placeholder",
        "created_at": datetime.utcnow()
    }


@router.post("/", response_model=HazardEventResponse, status_code=status.HTTP_201_CREATED)
async def create_hazard_event(
    hazard_data: HazardEventCreate,
    current_user: User = Depends(require_researcher),
    db: Session = Depends(get_db)
):
    """
    Create a new hazard event.
    Requires researcher role or higher.
    """
    # Create location point
    if settings.DATABASE_URL.startswith("sqlite"):
        location_val = f'POINT({hazard_data.location.longitude} {hazard_data.location.latitude})'
    else:
        from geoalchemy2.elements import WKTElement
        point_wkt = f'POINT({hazard_data.location.longitude} {hazard_data.location.latitude})'
        location_val = WKTElement(point_wkt, srid=4326)
    
    # Create new hazard event
    new_event = HazardEvent(
        hazard_type=hazard_data.hazard_type,
        severity=hazard_data.severity,
        location=location_val,
        region=hazard_data.region,
        magnitude=hazard_data.magnitude,
        event_time=hazard_data.event_time,
        source=hazard_data.source,
        extra_data=hazard_data.extra_data,
        verified=True if current_user.role == "admin" else False
    )
    
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    
    return new_event.to_dict()


@router.get("/nearby/{latitude}/{longitude}")
async def get_nearby_hazards(
    latitude: float,
    longitude: float,
    radius_km: float = Query(50, description="Search radius in kilometers"),
    hazard_type: Optional[str] = Query(None, description="Filter by hazard type"),
    db: Session = Depends(get_db)
):
    """
    Get hazards near a specific location.
    Uses PostGIS spatial queries for efficient searching.
    """
    from geoalchemy2.elements import WKTElement
    
    # Create point for the search location
    search_point = WKTElement(f'POINT({longitude} {latitude})', srid=4326)
    
    # Query hazards within radius (convert km to meters)
    radius_meters = radius_km * 1000
    
    query = db.query(HazardEvent).filter(
        ST_DWithin(
            HazardEvent.location,
            search_point,
            radius_meters
        )
    )
    
    if hazard_type:
        query = query.filter(HazardEvent.hazard_type == hazard_type)
    
    # Order by distance
    query = query.order_by(
        ST_Distance(HazardEvent.location, search_point)
    )
    
    events = query.limit(50).all()
    
    # Convert to response format with distance
    results = []
    for event in events:
        event_dict = event.to_dict()
        
        # Get location
        if event.location:
            location_json = db.scalar(ST_AsGeoJSON(event.location))
            location_data = json.loads(location_json)
            event_dict['location'] = {
                'latitude': location_data['coordinates'][1],
                'longitude': location_data['coordinates'][0]
            }
            
            # Calculate distance in km
            distance_meters = db.scalar(ST_Distance(event.location, search_point))
            event_dict['distance_km'] = round(distance_meters / 1000, 2)
        
        results.append(event_dict)
    
    return {
        "search_location": {"latitude": latitude, "longitude": longitude},
        "radius_km": radius_km,
        "count": len(results),
        "hazards": results
    }
