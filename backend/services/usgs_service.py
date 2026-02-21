"""
USGS API integration service.
Fetches earthquake data and coastal hazard information.
"""

import aiohttp
import logging
from typing import Dict, List, Optional
from datetime import datetime, timedelta

from backend.config import settings

logger = logging.getLogger(__name__)


class USGSService:
    """Service for interacting with USGS APIs."""
    
    def __init__(self):
        self.api_key = settings.USGS_API_KEY
        self.earthquake_url = settings.USGS_EARTHQUAKE_URL
    
    async def fetch_earthquakes(
        self,
        min_magnitude: float = 4.0,
        start_time: Optional[datetime] = None,
        end_time: Optional[datetime] = None,
        max_latitude: float = 25.0,
        min_latitude: float = 5.0,
        max_longitude: float = 95.0,
        min_longitude: float = 65.0
    ) -> List[Dict]:
        """
        Fetch earthquake data from USGS.
        Defaults to monitoring the Indian Ocean / coastal India region.
        
        Args:
            min_magnitude: Minimum earthquake magnitude
            start_time: Start time for data
            end_time: End time for data
            max_latitude, min_latitude, max_longitude, min_longitude: Geographic bounds
            
        Returns:
            List of earthquake feature dictionaries
        """
        if not start_time:
            start_time = datetime.utcnow() - timedelta(days=1)
        if not end_time:
            end_time = datetime.utcnow()
            
        params = {
            'format': 'geojson',
            'starttime': start_time.isoformat(),
            'endtime': end_time.isoformat(),
            'minmagnitude': str(min_magnitude),
            'maxlatitude': str(max_latitude),
            'minlatitude': str(min_latitude),
            'maxlongitude': str(max_longitude),
            'minlongitude': str(min_longitude),
            'orderby': 'time'
        }
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(self.earthquake_url, params=params, timeout=10) as response:
                    if response.status == 200:
                        data = await response.json()
                        return data.get('features', [])
                    else:
                        logger.error(f"USGS earthquake API returned status {response.status}")
                        return []
        except Exception as e:
            logger.error(f"Error fetching USGS earthquake data: {e}")
            return []
            
    async def fetch_coastal_erosion_data(self, region: str) -> Dict:
        """
        Fetch coastal erosion data/risks.
        
        Note: USGS provides various coastal change hazards data.
        This is a placeholder for a more complex integration.
        
        Args:
            region: Geographic region
            
        Returns:
            Coastal erosion risk data
        """
        logger.info(f"Fetching coastal erosion data for {region}")
        
        # Placeholder for real USGS Coastal Change Hazards Portal API integration
        return {
            'region': region,
            'risk_level': 'medium',
            'last_assessment': datetime.utcnow().isoformat(),
            'source': 'usgs_coastal_hazards',
            'notes': 'Increasing erosion observed in southern coastal sectors.'
        }


# Global service instance
usgs_service = USGSService()
