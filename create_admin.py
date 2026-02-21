import sys
import os
from sqlalchemy.orm import Session

# Add current directory to path so we can find backend
sys.path.append(os.getcwd())

try:
    from backend.database import SessionLocal
    from backend.models.user import User
    from backend.utils.security import get_password_hash
except ImportError as e:
    print(f"Import Error: {e}")
    sys.exit(1)

def create_user(email, password, full_name, organization, role):
    db: Session = SessionLocal()
    try:
        # Check if user exists
        user = db.query(User).filter(User.email == email).first()
        if user:
            print(f"User {email} already exists.")
            return
        
        hashed_password = get_password_hash(password)
        new_user = User(
            email=email,
            password_hash=hashed_password,
            full_name=full_name,
            organization=organization,
            role=role,
            email_verified=True
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        print(f"User {email} created successfully with role {role}.")
    except Exception as e:
        print(f"Error creating user: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    create_user(
        email="2204caleb2007@gmail.com",
        password="12345678",
        full_name="Caleb Administrator",
        organization="Coastal Hazards Management",
        role="admin"
    )
