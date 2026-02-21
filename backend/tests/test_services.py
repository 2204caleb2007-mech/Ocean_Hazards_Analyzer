import pytest
from unittest.mock import patch, MagicMock, AsyncMock
from datetime import datetime
from backend.services.noaa_service import noaa_service
from backend.services.usgs_service import usgs_service
from backend.services.nasa_service import nasa_service

@pytest.mark.asyncio
async def test_noaa_fetch_tsunami_alerts():
    mock_xml = """<rss version="2.0">
        <channel>
            <item>
                <title>Tsunami Warning</title>
                <description>A major tsunami is expected.</description>
                <pubDate>Mon, 21 Oct 2024 12:00:00 GMT</pubDate>
            </item>
        </channel>
    </rss>"""
    
    with patch('aiohttp.ClientSession.get') as mock_get:
        mock_response = AsyncMock()
        mock_response.status = 200
        mock_response.text.return_value = mock_xml
        mock_get.return_value.__aenter__.return_value = mock_response
        
        alerts = await noaa_service.fetch_tsunami_alerts()
        
        assert len(alerts) == 1
        assert alerts[0]['title'] == "Tsunami Warning"
        assert "major tsunami" in alerts[0]['description']

@pytest.mark.asyncio
async def test_usgs_fetch_earthquakes():
    mock_json = {
        "features": [
            {
                "id": "us12345",
                "properties": {"mag": 6.5, "place": "Near Coast of India", "time": 1729512000000},
                "geometry": {"coordinates": [80.5, 12.5]}
            }
        ]
    }
    
    with patch('aiohttp.ClientSession.get') as mock_get:
        mock_response = AsyncMock()
        mock_response.status = 200
        mock_response.json.return_value = mock_json
        mock_get.return_value.__aenter__.return_value = mock_response
        
        earthquakes = await usgs_service.fetch_earthquakes()
        
        assert len(earthquakes) == 1
        assert earthquakes[0]['id'] == "us12345"
        assert earthquakes[0]['properties']['mag'] == 6.5

@pytest.mark.asyncio
async def test_nasa_fetch_algal_bloom_data():
    # NASA service currently has a placeholder, so we test that it returns the expected mock format
    blooms = await nasa_service.fetch_algal_bloom_data()
    
    assert len(blooms) > 0
    assert blooms[0]['type'] == 'algal_bloom'
    assert 'location' in blooms[0]
