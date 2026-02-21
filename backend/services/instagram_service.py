import httpx
import logging
from typing import List, Dict, Optional
from datetime import datetime
from backend.config import settings

logger = logging.getLogger(__name__)

class InstagramService:
    """Service for interacting with Instagram Basic Display API."""

    def __init__(self):
        self.access_token = settings.INSTAGRAM_ACCESS_TOKEN
        self.base_url = "https://graph.instagram.com"
        self.oembed_url = "https://graph.facebook.com/v22.0/instagram_oembed"

    async def fetch_recent_media(self) -> List[Dict]:
        """
        Fetch recent media posts from the authenticated Instagram account.
        """
        if not self.access_token or self.access_token == "your_access_token_here":
            logger.warning("Instagram access token not configured. Skipping automated import.")
            return []

        try:
            async with httpx.AsyncClient() as client:
                # 1. Fetch media IDs and types
                response = await client.get(
                    f"{self.base_url}/me/media",
                    params={
                        "fields": "id,caption,media_type,media_url,permalink,thumbnail_url,timestamp",
                        "access_token": self.access_token
                    },
                    timeout=10.0
                )

                if response.status_code != 200:
                    logger.error(f"Instagram API error: {response.text}")
                    return []

                media_list = response.json().get("data", [])
                logger.info(f"Fetched {len(media_list)} media items from Instagram")
                return media_list

        except Exception as e:
            logger.error(f"Error fetching Instagram media: {e}")
            return []

    async def get_oembed_data(self, url: str) -> Optional[Dict]:
        """
        Get oEmbed data (HTML embed) for a specific Instagram URL.
        """
        app_id = settings.INSTAGRAM_APP_ID
        app_secret = settings.INSTAGRAM_APP_SECRET
        
        if not app_id or not app_secret or app_id == "your_id_here":
            return None

        access_token = f"{app_id}|{app_secret}"

        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    self.oembed_url,
                    params={
                        "url": url,
                        "access_token": access_token,
                        "omitscript": "false"
                    },
                    timeout=10.0
                )
                if response.status_code == 200:
                    return response.json()
                return None
        except Exception as e:
            logger.error(f"Error fetching oEmbed for {url}: {e}")
            return None

# Global instance
instagram_service = InstagramService()
