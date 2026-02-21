from unittest.mock import MagicMock
import pytest
from datetime import datetime
from backend.models.hazard import HazardEvent
from backend.models.report import CommunityReport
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

def test_get_statistics(client, mock_db):
    # Make query fluent: query().filter() returns the same query object
    query_mock = mock_db.query.return_value
    query_mock.filter.return_value = query_mock
    query_mock.group_by.return_value = query_mock
    
    # Mock counts
    # The order of count calls in logic:
    # 1. total_hazards -> count()
    # 2. recent_hazards -> filter().count() -> calls count() on same object
    # 3. active_alerts -> filter().count()
    # 4. total_reports -> count()
    # 5. pending_reports -> filter().count()
    query_mock.count.side_effect = [100, 5, 2, 50, 10]
    
    # Mock all() for lists
    # 1. hazards_by_type -> group_by().all()
    # 2. data_sources -> group_by().all()
    query_mock.all.side_effect = [
        [("tsunami", 10), ("storm_surge", 20)], # hazards_by_type
        [("noaa", 80), ("usgs", 20)] # data_sources
    ]

    response = client.get("/api/analytics/statistics")
    
    assert response.status_code == 200
    data = response.json()
    assert data["total_hazard_events"] == 100
    assert data["hazards_by_type"]["tsunami"] == 10
    
def test_get_hazard_trends(client, mock_db):
    # Setup mock events
    event1 = MagicMock(spec=HazardEvent)
    event1.event_time = datetime.utcnow()
    event1.severity = "high"
    
    event2 = MagicMock(spec=HazardEvent)
    event2.event_time = datetime.utcnow()
    event2.severity = "low"
    
    # Mock query 1: current period events
    mock_db.query.return_value.filter.return_value.all.return_value = [event1, event2]
    
    # Mock query 2: previous period count (for trend calc)
    # Note: the code does db.query(...).filter(...).filter(...).count()
    # It constructs a new query for previous period
    
    # To handle multiple queries, we can set side_effect on the final method of the chain if possible, 
    # but since the chain differs (.all vs .count), we might need to be careful.
    # However, usually db.query() returns a new mock object each time if configured or the same one.
    # If it returns the same one, we need to handle the sequence.
    
    # Let's try to make it work by checking how many times query is called.
    # .all() is called first. Then .count() is called on a separate query.
    
    # Simplified mock approach:
    # 1. First query returns the events
    # 2. Second query returns the count
    
    # But db.query() is called twice.
    # We can use side_effect on db.query
    
    q1 = MagicMock()
    q1.filter.return_value.all.return_value = [event1, event2]
    
    q2 = MagicMock()
    # Code uses one filter() call with and_()
    q2.filter.return_value.count.return_value = 1 # 1 event previously
    
    mock_db.query.side_effect = [q1, q2]
    
    response = client.get("/api/analytics/trends?days=30")
    
    assert response.status_code == 200
    data = response.json()
    assert data["total_events"] == 2
    assert data["trend"] == "increasing" # 1 -> 2 is 100% increase
