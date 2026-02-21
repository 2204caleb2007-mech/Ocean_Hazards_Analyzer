"""
Geospatial utility functions for Ocean Hazards Analyzer.
Handles coordinate conversions, bounding box calculations, and GeoJSON formatting.
"""

from typing import Dict, List, Tuple, Any
from geoalchemy2.elements import WKTElement
import math

def coords_to_wkt(lat: float, lon: float) -> str:
    """Convert latitude and longitude to Well-Known Text (WKT) point."""
    return f'POINT({lon} {lat})'

def get_point_element(lat: float, lon: float) -> WKTElement:
    """Create a GeoAlchemy2 WKTElement for a point."""
    return WKTElement(coords_to_wkt(lat, lon), srid=4326)

def bbox_to_polygon_wkt(min_lat: float, min_lon: float, max_lat: float, max_lon: float) -> str:
    """Convert bounding box coordinates to WKT Polygon."""
    return f'POLYGON(({min_lon} {min_lat}, {max_lon} {min_lat}, {max_lon} {max_lat}, {min_lon} {max_lat}, {min_lon} {min_lat}))'

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the Haversine distance between two points on the earth (in km).
    """
    R = 6371.0 # Earth radius in km

    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    distance = R * c

    return distance

def to_geojson_feature(properties: Dict[str, Any], geometry: Dict[str, Any]) -> Dict[str, Any]:
    """Format data as a GeoJSON Feature."""
    return {
        "type": "Feature",
        "geometry": geometry,
        "properties": properties
    }

def to_geojson_feature_collection(features: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Format a list of GeoJSON Features as a FeatureCollection."""
    return {
        "type": "FeatureCollection",
        "features": features
    }
def parse_wkt_to_geojson(wkt_str: str) -> Dict[str, Any]:
    """Parse WKT string to GeoJSON geometry dictionary."""
    if not wkt_str:
        return None
    
    wkt_str = str(wkt_str).upper()
    
    if wkt_str.startswith('POINT'):
        # Parse 'POINT(lon lat)'
        coords = wkt_str.replace('POINT(', '').replace(')', '').strip().split()
        return {
            "type": "Point",
            "coordinates": [float(coords[0]), float(coords[1])]
        }
    elif wkt_str.startswith('POLYGON'):
        # Parse 'POLYGON((lon1 lat1, lon2 lat2, ...))'
        content = wkt_str.replace('POLYGON((', '').replace('))', '').strip()
        points = content.split(',')
        coords = []
        for p in points:
            lon_lat = p.strip().split()
            coords.append([float(lon_lat[0]), float(lon_lat[1])])
        return {
            "type": "Polygon",
            "coordinates": [coords]
        }
    return None
