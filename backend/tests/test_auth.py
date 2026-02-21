from unittest.mock import MagicMock, patch
import pytest
from backend.models.user import User
from backend.database import get_db
from backend.main import app
from backend.utils.security import get_password_hash
from datetime import datetime
import uuid

# Mock database session
def get_mock_db():
    db = MagicMock()
    return db

@pytest.fixture
def mock_db():
    return MagicMock()

@pytest.fixture(autouse=True)
def override_db_dependency(mock_db):
    app.dependency_overrides[get_db] = lambda: mock_db
    yield
    app.dependency_overrides = {}

def test_admin_login_success(client, mock_db):
    # Setup mock user
    hashed_password = str(get_password_hash("password123"))
    mock_user = User(
        id=uuid.uuid4(),
        email="admin@example.com",
        password_hash=hashed_password,
        role="admin",
        is_active=True,
        email_verified=True,
        created_at=datetime.utcnow(),
        notification_preferences={"email_alerts": True}
    )
    
    # Configure mock query
    # Use fluent mock for robustness
    query_mock = mock_db.query.return_value
    query_mock.filter.return_value = query_mock
    query_mock.first.return_value = mock_user
    
    response = client.post(
        "/api/auth/admin/login",
        json={"email": "admin@example.com", "password": "password123"}
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_admin_login_failure(client, mock_db):
    # Configure mock query to return None (user not found)
    mock_db.query.return_value.filter.return_value.first.return_value = None
    
    response = client.post(
        "/api/auth/admin/login",
        json={"email": "wrong@example.com", "password": "password123"}
    )
    
    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password"

def test_get_me(client, admin_token):
    # Note: verify_token depends on SECRET_KEY etc. 
    # For integration/functional tests with mocked auth, we can override get_current_user too.
    
    from backend.utils.security import get_current_user
    
    mock_user = User(
        id=uuid.uuid4(),
        email="admin@example.com",
        full_name="Admin User",
        role="admin",
        is_active=True,
        email_verified=True,
        created_at=datetime.utcnow(),
        notification_preferences={"email_alerts": True}
    )
    
    app.dependency_overrides[get_current_user] = lambda: mock_user
    
    response = client.get("/api/auth/me")
    
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "admin@example.com"
    assert data["role"] == "admin"
