import sys
import os
sys.path.append(os.getcwd())
try:
    from backend.database import SessionLocal
    from backend.models.user import User
    
    db = SessionLocal()
    users = db.query(User).all()
    print(f"Total users in DB: {len(users)}")
    for u in users:
        print(f"User: {u.email}, Role: {u.role}")
    
    target = "2204caleb2007@gmail.com"
    user = db.query(User).filter(User.email == target).first()
    if user:
        print(f"\nTarget user FOUND: {user.email}")
    else:
        print(f"\nTarget user {target} NOT FOUND")
    db.close()
except Exception as e:
    print(f"ERROR: {e}")
