import sys
from sqlalchemy import create_engine, text
import uuid
from datetime import datetime

# Try to find a way to hash password without importing the whole backend
try:
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    hash_fn = pwd_context.hash
except ImportError:
    try:
        import bcrypt
        hash_fn = lambda p: bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()
    except ImportError:
        print("Required libraries (passlib or bcrypt) not found.")
        sys.exit(1)

db_url = "postgresql://admin:ocean2025@localhost:5432/ocean_hazards"

try:
    engine = create_engine(db_url)
    hashed = hash_fn("12345678")
    user_id = str(uuid.uuid4())

    with engine.connect() as conn:
        conn.execute(text("""
            INSERT INTO users (id, email, password_hash, full_name, organization, role, is_active, email_verified, created_at)
            VALUES (:id, :email, :pw, :name, :org, :role, :active, :verified, :now)
            ON CONFLICT (email) DO NOTHING
        """), {
            "id": user_id,
            "email": "2204caleb2007@gmail.com",
            "pw": hashed,
            "name": "Caleb Admin",
            "org": "Ocean Hazards Network",
            "role": "admin",
            "active": True,
            "verified": True,
            "now": datetime.utcnow()
        })
        conn.commit()
    print("User account created/verified successfully.")
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
