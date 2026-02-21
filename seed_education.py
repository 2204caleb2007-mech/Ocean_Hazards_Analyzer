import sys
import os
sys.path.append(os.getcwd())
from backend.database import SessionLocal
from backend.models.education import EducationalContent
from backend.models.user import User

def seed():
    db = SessionLocal()
    admin = db.query(User).filter(User.role == 'admin').first()
    if not admin:
        print("No admin user found. Run setup_sqlite.py first.")
        return

    content_items = [
        {
            "title": "Introduction to Ocean Hazards",
            "content_type": "articles",
            "hazard_type": None,
            "content": "Coastal regions face various hazards including tsunamis, storm surges, and rip currents...",
            "difficulty_level": "beginner"
        },
        {
            "title": "Tsunami Warning Systems",
            "content_type": "articles",
            "hazard_type": "tsunami",
            "content": "Modern tsunami warning systems utilize seismic stations and DART buoys to detect sea-level changes...",
            "difficulty_level": "intermediate"
        },
        {
            "title": "Identifying Rip Currents",
            "content_type": "videos",
            "hazard_type": "rip_current",
            "content": "A visual guide to spotting dangerous rip currents from the shore using water color and wave patterns.",
            "difficulty_level": "beginner"
        },
        {
            "title": "Ocean Guardian Quiz",
            "content_type": "quizzes",
            "hazard_type": None,
            "content": "Test your knowledge on marine ecosystems and coastal safety protocols.",
            "difficulty_level": "intermediate"
        }
    ]

    for item in content_items:
        exists = db.query(EducationalContent).filter(EducationalContent.title == item["title"]).first()
        if not exists:
            print(f"Adding: {item['title']}")
            new_item = EducationalContent(
                **item,
                author_id=admin.id,
                media_urls=[]
            )
            db.add(new_item)
    
    db.commit()
    db.close()
    print("Seeding complete.")

if __name__ == "__main__":
    seed()
