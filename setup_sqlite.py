import sys
import os
import uuid
from datetime import datetime

# Add project root to path
sys.path.append(os.getcwd())

from backend.database import SessionLocal, init_db, engine
from backend.models.user import User
from backend.utils.security import get_password_hash

def setup():
    print("Initializing SQLite database...")
    init_db()
    
    db = SessionLocal()
    try:
        # Check if user exists
        email = "2204caleb2007@gmail.com"
        password = "12345678"
        
        user = db.query(User).filter(User.email == email).first()
        if not user:
            print(f"Creating premade account: {email}")
            new_user = User(
                email=email,
                password_hash=get_password_hash(password),
                full_name="Caleb Administrator",
                organization="Ocean Hazards Management",
                role="admin",
                is_active=True,
                email_verified=True,
                created_at=datetime.utcnow()
            )
            db.add(new_user)
            db.commit()
            print("✓ Account created successfully.")
        else:
            print(f"Account {email} already exists.")
            
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    setup()
