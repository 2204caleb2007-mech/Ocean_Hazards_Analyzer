from unittest.mock import MagicMock
import pytest
from backend.models.report import CommunityReport
from backend.models.user import User
from backend.database import get_db
from backend.main import app
from backend.utils.security import get_current_active_user, get_current_user
from datetime import datetime

@pytest.fixture
def mock_db():
    return MagicMock()

@pytest.fixture(autouse=True)
def override_db_dependency(mock_db):
    app.dependency_overrides[get_db] = lambda: mock_db
    yield
    app.dependency_overrides = {}

def test_submit_report(client, mock_db):
    # Mock current user for submit
    mock_user = User(id=1, email="user@example.com", is_active=True, role="user")
    app.dependency_overrides[get_current_active_user] = lambda: mock_user
    
    # Mock new report creation/return logic
    mock_db.scalar.return_value = '{"coordinates": [80.2, 13.5]}'
    
    payload = {
        "hazard_type": "other",
        "description": "Oil spill spotted",
        "severity": "high",
        "location": {"latitude": 13.5, "longitude": 80.2}
    }
    
    response = client.post("/api/reports/submit", json=payload)
    
    assert response.status_code == 201
    data = response.json()
    assert data["hazard_type"] == "other"
    # Note: to_dict/serialization usually doesn't include location if it's WKT in the mock unless initialized cleanly, 
    # but the router manually reconstructs 'location' key from request data in response?
    # Checking code: yes, it constructs response dict using report_data.location
    assert data["location"]["latitude"] == 13.5

def test_get_reports_feed(client, mock_db):
    mock_report = MagicMock(spec=CommunityReport)
    report_id = "00000000-0000-0000-0000-000000000001"
    mock_report.id = report_id
    mock_report.hazard_type = "other"
    mock_report.to_dict.return_value = {
        "id": report_id,
        "hazard_type": "other",
        "status": "pending",
        "description": "test",
        "severity": "low",
        "media_urls": [],
        "created_at": datetime.utcnow().isoformat(),
        "upvotes": 0,
        "downvotes": 0,
        "verified_by": None,
        "verification_notes": None,
        "user_id": None
    }
    mock_report.location = "POINT(80.2 13.5)"

    # Fluent mock
    query_mock = mock_db.query.return_value
    query_mock.filter.return_value = query_mock
    query_mock.order_by.return_value = query_mock
    query_mock.offset.return_value = query_mock
    query_mock.limit.return_value = query_mock
    query_mock.all.return_value = [mock_report]
    
    # Mock scalar for ST_AsGeoJSON
    mock_db.scalar.return_value = '{"coordinates": [80.2, 13.5]}'
    
    response = client.get("/api/reports/feed")
    
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["id"] == report_id

def test_delete_report_success(client, mock_db):
    # Mock admin user
    mock_admin = User(id=1, email="admin@example.com", role="admin")
    app.dependency_overrides[get_current_user] = lambda: mock_admin
    
    mock_report = MagicMock(spec=CommunityReport)
    mock_report.id = "123"
    mock_report.user_id = 2 # Different user
    
    mock_db.query.return_value.filter.return_value.first.return_value = mock_report
    
    response = client.delete("/api/reports/123")
    assert response.status_code == 204

def test_delete_report_forbidden(client, mock_db):
    # Mock normal user trying to delete another's report
    mock_user = User(id=2, email="user@example.com", role="user")
    app.dependency_overrides[get_current_user] = lambda: mock_user
    
    mock_report = MagicMock(spec=CommunityReport)
    mock_report.id = "123"
    mock_report.user_id = 3 # Belongs to user 3
    
    mock_db.query.return_value.filter.return_value.first.return_value = mock_report
    
    response = client.delete("/api/reports/123")
    assert response.status_code == 403
