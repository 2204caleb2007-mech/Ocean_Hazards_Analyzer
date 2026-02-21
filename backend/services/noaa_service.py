"""
NOAA API integration service.
Fetches tsunami alerts, storm surge data, and sea level information.
"""

import aiohttp
import logging
from typing import Dict, List, Optional
from datetime import datetime, timedelta
from xml.etree import ElementTree as ET

from backend.config import settings

logger = logging.getLogger(__name__)


class NOAAService:
    """Service for interacting with NOAA APIs."""
    
    def __init__(self):
        self.api_key = settings.NOAA_API_KEY
        self.tsunami_url = settings.NOAA_TSUNAMI_URL
        self.tides_url = settings.NOAA_TIDES_URL
    
    async def fetch_tsunami_alerts(self) -> List[Dict]:
        """
        Fetch active tsunami alerts from NOAA.
        
        Returns:
            List of tsunami alert dictionaries
        """
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(self.tsunami_url, timeout=10) as response:
                    if response.status == 200:
                        xml_content = await response.text()
                        return self._parse_tsunami_xml(xml_content)
                    else:
                        logger.error(f"NOAA tsunami API returned status {response.status}")
                        return []
        except Exception as e:
            logger.error(f"Error fetching NOAA tsunami data: {e}")
            return []
    
    def _parse_tsunami_xml(self, xml_content: str) -> List[Dict]:
        """Parse NOAA tsunami XML feed."""
        alerts = []
        
        try:
            root = ET.fromstring(xml_content)
            
            # Parse tsunami events (simplified - actual format may vary)
            for item in root.findall('.//item'):
                title = item.find('title')
                description = item.find('description')
                pub_date = item.find('pubDate')
                
                if title is not None:
                    alerts.append({
                        'title': title.text,
                        'description': description.text if description is not None else '',
                        'published': pub_date.text if pub_date is not None else '',
                        'source': 'noaa_tsunami'
                    })
        
        except Exception as e:
            logger.error(f"Error parsing tsunami XML: {e}")
        
        return alerts
    
    async def fetch_tides_data(
        self,
        station_id: str,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None
    ) -> Dict:
        """
        Fetch tides and currents data from NOAA.
        
        Args:
            station_id: NOAA station ID
            start_date: Start date for data
            end_date: End date for data
            
        Returns:
            Dictionary with tides data
        """
        if not start_date:
            start_date = datetime.utcnow() - timedelta(days=1)
        if not end_date:
            end_date = datetime.utcnow()
        
        params = {
            'station': station_id,
            'begin_date': start_date.strftime('%Y%m%d'),
            'end_date': end_date.strftime('%Y%m%d'),
            'product': 'water_level',
            'datum': 'MLLW',
            'units': 'metric',
            'time_zone': 'gmt',
            'format': 'json',
            'application': 'ocean_hazards_analyzer'
        }
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(
                    f"{self.tides_url}/datagetter",
                    params=params,
                    timeout=10
                ) as response:
                    if response.status == 200:
                        return await response.json()
                    else:
                        logger.error(f"NOAA tides API returned status {response.status}")
                        return {}
        except Exception as e:
            logger.error(f"Error fetching NOAA tides data: {e}")
            return {}
    
    async def fetch_storm_surge_forecast(self, region: str) -> Dict:
        """
        Fetch storm surge forecast data.
        
        Note: This is a placeholder. Actual implementation would use
        NOAA's storm surge models and forecasts.
        
        Args:
            region: Geographic region
            
        Returns:
            Storm surge forecast data
        """
        # Placeholder implementation
        logger.info(f"Fetching storm surge forecast for {region}")
        
        return {
            'region': region,
            'forecast': 'No active storm surge warnings',
            'risk_level': 'low',
            'source': 'noaa_storm_surge',
            'timestamp': datetime.utcnow().isoformat()
        }


# Global service instance
noaa_service = NOAAService()
