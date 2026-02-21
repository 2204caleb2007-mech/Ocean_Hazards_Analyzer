import sys
import os
from datetime import datetime, timedelta
import random

sys.path.append(os.getcwd())
from backend.database import SessionLocal, settings
from backend.models.hazard import HazardEvent
from backend.models.user import User

def seed():
    db = SessionLocal()
    
    # Hazard types and regions for diversity
    hazard_types = ['tsunami', 'storm_surge', 'rip_current', 'algal_bloom', 'coastal_erosion']
    regions = ['Mumbai, MH', 'Chennai, TN', 'Kochi, KL', 'Visakhapatnam, AP', 'Goa', 'Andaman & Nicobar']
    severities = ['low', 'moderate', 'high', 'severe']
    
    print("Seeding hazard events for the last 14 days...")
    
    # Generate ~50 events
    for i in range(50):
        # Random time within last 14 days
        hours_ago = random.randint(0, 24 * 14)
        event_time = datetime.utcnow() - timedelta(hours=hours_ago)
        
        hazard_type = random.choice(hazard_types)
        region = random.choice(regions)
        severity = random.choice(severities)
        
        # Coordinates roughly around Indian coasts
        # Simple bounding box logic for diversity
        lat = random.uniform(8.0, 22.0)
        lon = random.uniform(68.0, 85.0)
        
        location_val = None
        if settings.DATABASE_URL.startswith("sqlite"):
            location_val = f'POINT({lon} {lat})'
        else:
            from geoalchemy2.elements import WKTElement
            location_val = WKTElement(f'POINT({lon} {lat})', srid=4326)
            
        new_event = HazardEvent(
            hazard_type=hazard_type,
            severity=severity,
            location=location_val,
            region=region,
            magnitude=random.uniform(1.0, 8.5),
            event_time=event_time,
            source='Satellite Monitoring v4.0',
            verified=True,
            extra_data={'description': f'Automated detection of {hazard_type} anomaly in {region} sector.'}
        )
        db.add(new_event)
        
    db.commit()
    db.close()
    print("✓ Seeding hazards complete.")

if __name__ == "__main__":
    seed()
