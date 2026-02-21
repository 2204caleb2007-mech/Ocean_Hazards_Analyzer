import pytest
from unittest.mock import patch, MagicMock, AsyncMock
from datetime import datetime
from backend.services.scheduler import ingest_noaa_data, ingest_usgs_data
from backend.models.hazard import HazardEvent

@pytest.mark.asyncio
async def test_ingest_noaa_data_success():
    mock_alerts = [
        {'title': 'Tsunami Warning', 'description': 'Huge wave', 'published': 'now'}
    ]
    
    with patch('backend.services.noaa_service.noaa_service.fetch_tsunami_alerts', new_callable=AsyncMock) as mock_fetch:
        mock_fetch.return_value = mock_alerts
        
        with patch('backend.database.SessionLocal') as mock_session_cls:
            mock_session = MagicMock()
            mock_session_cls.return_value = mock_session
            mock_session.query.return_value.filter.return_value.first.return_value = None
            
            await ingest_noaa_data()
            
            # Verify database add was called
            assert mock_session.add.called
            hazard = mock_session.add.call_args[0][0]
            assert isinstance(hazard, HazardEvent)
            assert hazard.hazard_type == 'tsunami'
            assert hazard.source == 'noaa_tsunami'
            assert mock_session.commit.called

@pytest.mark.asyncio
async def test_ingest_usgs_data_success():
    mock_features = [
        {
            "id": "us12345",
            "properties": {"mag": 7.0, "place": "Pacific Ocean", "time": 1729512000000},
            "geometry": {"coordinates": [100.0, 0.0]}
        }
    ]
    
    with patch('backend.services.usgs_service.usgs_service.fetch_earthquakes', new_callable=AsyncMock) as mock_fetch:
        mock_fetch.return_value = mock_features
        
        with patch('backend.database.SessionLocal') as mock_session_cls:
            mock_session = MagicMock()
            mock_session_cls.return_value = mock_session
            mock_session.query.return_value.filter.return_value.first.return_value = None
            
            await ingest_usgs_data()
            
            assert mock_session.add.called
            hazard = mock_session.add.call_args[0][0]
            assert hazard.hazard_type == 'earthquake'
            assert hazard.magnitude == 7.0
            assert mock_session.commit.called
