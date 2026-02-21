"""
Maps and GIS router for Ocean Hazards Analyzer.
Provides GeoJSON layers and management for analysis regions.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from geoalchemy2.functions import ST_AsGeoJSON
from typing import List, Optional, Dict, Any
import json
from datetime import datetime, timedelta

from backend.database import get_db
from backend.models.hazard import HazardEvent
from backend.models.report import CommunityReport
from backend.models.map import AnalysisRegion
from backend.schemas.map import AnalysisRegionCreate, AnalysisRegionResponse, LocationCoord
from backend.utils.security import get_current_user, require_researcher
from backend.models.user import User
from backend.utils.geo import get_point_element, parse_wkt_to_geojson
from backend.config import settings

router = APIRouter()

@router.get("/layer/hazards")
async def get_hazard_layer(
    hazard_type: Optional[str] = Query(None),
    days: int = Query(7, ge=1, le=30),
    db: Session = Depends(get_db)
):
    """
    Get hazard events as a GeoJSON FeatureCollection for map display.
    """
    since = datetime.utcnow() - timedelta(days=days)
    query = db.query(HazardEvent).filter(HazardEvent.event_time >= since)
    
    if hazard_type:
        query = query.filter(HazardEvent.hazard_type == hazard_type)
        
    events = query.all()
    
    features = []
    for event in events:
        if event.location is not None:
            if settings.DATABASE_URL.startswith("sqlite"):
                geom_json = parse_wkt_to_geojson(event.location)
            else:
                geom_json = json.loads(db.scalar(ST_AsGeoJSON(event.location)))
            
            if geom_json:
                features.append({
                    "type": "Feature",
                    "geometry": geom_json,
                "properties": {
                    "id": str(event.id),
                    "type": event.hazard_type,
                    "severity": event.severity,
                    "magnitude": float(event.magnitude) if event.magnitude else None,
                    "time": event.event_time.isoformat()
                }
            })
            
    return {
        "type": "FeatureCollection",
        "features": features
    }

@router.get("/layer/reports")
async def get_report_layer(
    hazard_type: Optional[str] = Query(None),
    verified_only: bool = Query(False),
    db: Session = Depends(get_db)
):
    """
    Get community reports as a GeoJSON FeatureCollection.
    """
    query = db.query(CommunityReport).filter(CommunityReport.status != 'rejected')
    
    if hazard_type:
        query = query.filter(CommunityReport.hazard_type == hazard_type)
    if verified_only:
        query = query.filter(CommunityReport.status == 'verified')
        
    reports = query.all()
    
    features = []
    for report in reports:
        if report.location is not None:
            if settings.DATABASE_URL.startswith("sqlite"):
                geom_json = parse_wkt_to_geojson(report.location)
            else:
                geom_json = json.loads(db.scalar(ST_AsGeoJSON(report.location)))
            
            if geom_json:
                features.append({
                    "type": "Feature",
                    "geometry": geom_json,
                "properties": {
                    "id": str(report.id),
                    "type": report.hazard_type,
                    "severity": report.severity,
                    "status": report.status,
                    "upvotes": report.upvotes,
                    "time": report.created_at.isoformat()
                }
            })
            
    return {
        "type": "FeatureCollection",
        "features": features
    }

@router.post("/analysis-region", response_model=AnalysisRegionResponse)
async def create_analysis_region(
    region_data: AnalysisRegionCreate,
    current_user: User = Depends(require_researcher),
    db: Session = Depends(get_db)
):
    """
    Save a new analysis region (polygon).
    Requires researcher role.
    """
    # Construct WKT Polygon
    # Need to close the ring if not closed
    coords = region_data.boundary
    if coords[0] != coords[-1]:
        coords.append(coords[0])
        
    wkt_coords = ", ".join([f"{c.longitude} {c.latitude}" for c in coords])
    wkt_poly = f"POLYGON(({wkt_coords}))"
    
    if settings.DATABASE_URL.startswith("sqlite"):
        boundary_val = wkt_poly
    else:
        from geoalchemy2.elements import WKTElement
        boundary_val = WKTElement(wkt_poly, srid=4326)
    
    new_region = AnalysisRegion(
        name=region_data.name,
        description=region_data.description,
        boundary=boundary_val,
        created_by=current_user.id
    )
    
    db.add(new_region)
    db.commit()
    db.refresh(new_region)
    
    # Format response
    return {
        "id": new_region.id,
        "name": new_region.name,
        "description": new_region.description,
        "boundary": region_data.boundary,
        "created_at": new_region.created_at,
        "created_by": new_region.created_by
    }

@router.get("/analysis-regions", response_model=List[AnalysisRegionResponse])
async def list_analysis_regions(db: Session = Depends(get_db)):
    """
    List all saved analysis regions.
    """
    regions = db.query(AnalysisRegion).all()
    results = []
    
    for region in regions:
        # Convert geometry back to points
        if settings.DATABASE_URL.startswith("sqlite"):
            geom_json = parse_wkt_to_geojson(region.boundary)
        else:
            geom_json = json.loads(db.scalar(ST_AsGeoJSON(region.boundary)))
            
        # geom_json['coordinates'][0] is the exterior ring
        boundary_coords = []
        if geom_json and 'coordinates' in geom_json:
            boundary_coords = [
                {"longitude": c[0], "latitude": c[1]} 
                for c in geom_json['coordinates'][0]
            ]
        
        results.append({
            "id": region.id,
            "name": region.name,
            "description": region.description,
            "boundary": boundary_coords,
            "created_at": region.created_at,
            "created_by": region.created_by
        })
        
    return results

@router.get("/geocode")
async def geocode_placeholder(address: str = Query(...)):
    """
    Placeholder for geocoding service.
    In production, this would use Google Maps or OpenStreetMap API.
    """
    return {
        "address": address,
        "results": [
            {
                "formatted_address": f"{address}, Coastal Region, India",
                "location": {"lat": 13.0827, "lng": 80.2707}, # Chennai default
                "source": "placeholder"
            }
        ]
    }
