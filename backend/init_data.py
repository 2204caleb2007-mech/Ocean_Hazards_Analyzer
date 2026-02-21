"""
Database initialization and seeding script.
Creates initial admin user and sample data.
"""

import sys
import os
from datetime import datetime, timedelta
from getpass import getpass

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database import SessionLocal, init_db
from backend.models.user import User
from backend.models.hazard import HazardEvent
from backend.models.education import EducationalContent
from backend.utils.security import get_password_hash
from geoalchemy2.elements import WKTElement


def create_admin_user(db):
    """Create initial admin user."""
    print("\n=== Creating Admin User ===")
    
    # Check if admin already exists
    existing_admin = db.query(User).filter(User.role == "admin").first()
    if existing_admin:
        print(f"Admin user already exists: {existing_admin.email}")
        return existing_admin
    
    # Get admin details
    email = input("Admin email: ").strip()
    if not email:
        email = "admin@oceanhazards.com"
    
    password = getpass("Admin password (min 8 characters): ")
    if not password or len(password) < 8:
        password = "admin123"  # Default for development only!
        print("Using default password: admin123 (CHANGE THIS IN PRODUCTION!)")
    
    full_name = input("Full name (optional): ").strip() or "System Administrator"
    
    # Create admin user
    admin = User(
        email=email,
        password_hash=get_password_hash(password),
        full_name=full_name,
        organization="Ocean Hazards Analyzer",
        role="admin",
        is_active=True,
        email_verified=True
    )
    
    db.add(admin)
    db.commit()
    db.refresh(admin)
    
    print(f"✓ Admin user created: {admin.email}")
    return admin


def create_sample_hazards(db):
    """Create sample hazard events."""
    print("\n=== Creating Sample Hazard Data ===")
    
    # Check if hazards already exist
    existing_count = db.query(HazardEvent).count()
    if existing_count > 0:
        print(f"Sample hazards already exist ({existing_count} events)")
        return
    
    sample_hazards = [
        {
            "hazard_type": "rip_current",
            "severity": "high",
            "location": WKTElement('POINT(80.2707 13.0827)', srid=4326),  # Chennai, India
            "region": "Marina Beach, Chennai",
            "magnitude": 3.5,
            "event_time": datetime.utcnow() - timedelta(hours=2),
            "source": "noaa",
            "verified": True,
            "metadata": {"description": "Strong rip currents detected"}
        },
        {
            "hazard_type": "algal_bloom",
            "severity": "medium",
            "location": WKTElement('POINT(85.8245 20.2961)', srid=4326),  # Bay of Bengal
            "region": "Bay of Bengal",
            "magnitude": 2.0,
            "event_time": datetime.utcnow() - timedelta(hours=5),
            "source": "nasa",
            "verified": True,
            "metadata": {"description": "Red tide detected via satellite"}
        },
        {
            "hazard_type": "tsunami",
            "severity": "high",
            "location": WKTElement('POINT(76.9366 8.5241)', srid=4326),  # Kerala coast
            "region": "Thiruvananthapuram Coast",
            "magnitude": 7.2,
            "event_time": datetime.utcnow() - timedelta(minutes=30),
            "source": "usgs",
            "verified": True,
            "confidence_score": 0.85,
            "metadata": {"description": "Earthquake-triggered tsunami watch"}
        },
        {
            "hazard_type": "storm_surge",
            "severity": "medium",
            "location": WKTElement('POINT(79.8083 11.9416)', srid=4326),  # Puducherry
            "region": "Puducherry Coast",
            "magnitude": 1.8,
            "event_time": datetime.utcnow() - timedelta(days=1),
            "source": "noaa",
            "verified": True,
            "metadata": {"description": "Cyclone-related surge"}
        }
    ]
    
    for hazard_data in sample_hazards:
        hazard = HazardEvent(**hazard_data)
        db.add(hazard)
    
    db.commit()
    print(f"✓ Created {len(sample_hazards)} sample hazard events")


def create_sample_education(db, admin_id):
    """Create sample educational content."""
    print("\n=== Creating Sample Educational Content ===")
    
    # Check if content already exists
    existing_count = db.query(EducationalContent).count()
    if existing_count > 0:
        print(f"Sample content already exists ({existing_count} items)")
        return
    
    sample_content = [
        {
            "title": "What to Do During a Tsunami Warning",
            "content_type": "article",
            "hazard_type": "tsunami",
            "content": """
# Tsunami Safety Protocol

## Immediate Actions:
1. Move to higher ground immediately
2. Stay away from the beach and coastal areas
3. Listen to emergency broadcasts
4. Do not return until authorities declare it safe

## Preparation:
- Know evacuation routes
- Have an emergency kit ready
- Practice evacuation drills
            """,
            "difficulty_level": "beginner",
            "author_id": admin_id
        },
        {
            "title": "Understanding Rip Currents",
            "content_type": "article",
            "hazard_type": "rip_current",
            "content": """
# Rip Current Safety

## What is a Rip Current?
A powerful, narrow channel of fast-moving water that flows away from shore.

## How to Escape:
1. Don't fight the current
2. Swim parallel to the shore
3. Once free, swim at an angle toward shore
4. If unable to escape, float and signal for help

## Prevention:
- Swim near lifeguards
- Check beach conditions
- Never swim alone
            """,
            "difficulty_level": "beginner",
            "author_id": admin_id
        },
        {
            "title": "Harmful Algal Blooms: Health Risks",
            "content_type": "article",
            "hazard_type": "algal_bloom",
            "content": """
# Harmful Algal Blooms (HABs)

## Health Risks:
- Respiratory irritation
- Skin rashes
- Contaminated seafood
- Water quality issues

## Safety Measures:
- Avoid contact with discolored water
- Don't consume local seafood during blooms
- Keep pets away from affected areas
- Seek medical attention if exposed

## Reporting:
Report suspected blooms to local authorities
            """,
            "difficulty_level": "intermediate",
            "author_id": admin_id
        }
    ]
    
    for content_data in sample_content:
        content = EducationalContent(**content_data)
        db.add(content)
    
    db.commit()
    print(f"✓ Created {len(sample_content)} educational articles")


def main():
    """Main initialization function."""
    print("=" * 60)
    print("Ocean Hazards Analyzer - Database Initialization")
    print("=" * 60)
    
    # Initialize database tables
    print("\n=== Initializing Database Tables ===")
    init_db()
    print("✓ Database tables created/verified")
    
    # Create database session
    db = SessionLocal()
    
    try:
        # Create admin user
        admin = create_admin_user(db)
        
        # Create sample data
        create_sample_hazards(db)
        create_sample_education(db, admin.id)
        
        print("\n" + "=" * 60)
        print("✓ Database initialization complete!")
        print("=" * 60)
        print(f"\nAdmin Login:")
        print(f"  Email: {admin.email}")
        print(f"  Password: [as entered]")
        print(f"\nAPI Documentation: http://localhost:8000/docs")
        print("=" * 60)
        
    except Exception as e:
        print(f"\n✗ Error during initialization: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
