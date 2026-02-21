from unittest.mock import MagicMock
import pytest
from datetime import datetime
from backend.models.hazard import HazardEvent
from backend.database import get_db
from backend.main import app

@pytest.fixture
def mock_db():
    return MagicMock()

@pytest.fixture(autouse=True)
def override_db_dependency(mock_db):
    app.dependency_overrides[get_db] = lambda: mock_db
    yield
    app.dependency_overrides = {}

def test_get_hazard_types(client):
    response = client.get("/api/hazards/types/list")
    assert response.status_code == 200
    data = response.json()
    assert "hazard_types" in data
    assert len(data["hazard_types"]) > 0

def test_get_realtime_hazards(client, mock_db):
    # Setup mock events
    event1 = MagicMock(spec=HazardEvent)
    event1.hazard_type = 'tsunami'
    event1.severity = 'high'
    event1.event_time = datetime.utcnow()
    event1.to_dict.return_value = {
        "id": "1", 
        "hazard_type": "tsunami",
        "severity": "high",
        "event_time": event1.event_time.isoformat()
    }
    
    event2 = MagicMock(spec=HazardEvent)
    event2.hazard_type = 'storm_surge'
    event2.severity = 'medium'
    event2.event_time = datetime.utcnow()
    event2.to_dict.return_value = {
        "id": "2", 
        "hazard_type": "storm_surge",
        "severity": "medium",
        "event_time": event2.event_time.isoformat()
    }

    # Fluent mock
    query_mock = mock_db.query.return_value
    query_mock.filter.return_value = query_mock
    query_mock.all.return_value = [event1, event2]
    
    response = client.get("/api/hazards/realtime")
    
    assert response.status_code == 200
    data = response.json()
    assert "tsunami" in data
    assert "storm_surge" in data
    assert data["tsunami"]["active_alerts"] > 0

def test_get_historical_hazards(client, mock_db):
    # Setup mock event
    event = MagicMock(spec=HazardEvent)
    now = datetime.utcnow()
    event.to_dict.return_value = {
        "id": "00000000-0000-0000-0000-000000000001", 
        "hazard_type": "tsunami",
        "severity": "high",
        "region": "Testing",
        "magnitude": 5.0,
        "event_time": now.isoformat(),
        "detected_at": now.isoformat(),
        "source": "manual",
        "confidence_score": 0.9,
        "extra_data": {},
        "verified": True
    }
    event.location = "POINT(80.2 13.5)"
    
    # Fluent mock
    query_mock = mock_db.query.return_value
    query_mock.filter.return_value = query_mock
    query_mock.order_by.return_value = query_mock
    query_mock.offset.return_value = query_mock
    query_mock.limit.return_value = query_mock
    query_mock.all.return_value = [event]
    
    # Mock scalar for PostGIS
    mock_db.scalar.return_value = '{"coordinates": [80.2, 13.5]}'
    
    response = client.get("/api/hazards/historical?limit=10")
    
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) == 1
    assert data[0]["location"]["latitude"] == 13.5
    assert data[0]["location"]["longitude"] == 80.2
