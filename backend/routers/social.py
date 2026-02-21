from fastapi import APIRouter, HTTPException, Depends, status
import httpx
from typing import List
from datetime import datetime
import asyncio
import re

from backend.config import settings
from backend.schemas.social import (
    InstagramImportRequest, 
    InstagramPostResponse, 
    InstagramBulkImportRequest,
    InstagramBulkImportResponse,
    InstagramBulkResponseItem
)
from backend.utils.security import get_current_active_user
from backend.models.user import User

router = APIRouter()

@router.post("/instagram/import", response_model=InstagramPostResponse)
async def import_instagram_post(
    request: InstagramImportRequest,
    current_user: User = Depends(get_current_active_user)
):
    """
    Import a single Instagram post using oEmbed.
    Requires authentication.
    """
    url = str(request.url)
    
    # Validate Instagram URL format
    instagram_url_pattern = r"(?:https?:\/\/)?(?:www\.)?instagram\.com\/(?:p|reels|tv)\/([^/?#&]+)"
    if not re.search(instagram_url_pattern, url):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Instagram post URL"
        )

    access_token = f"{settings.INSTAGRAM_APP_ID}|{settings.INSTAGRAM_APP_SECRET}"
    
    if not settings.INSTAGRAM_APP_ID or not settings.INSTAGRAM_APP_SECRET:
         # For development/demo purposes, if keys are missing, return a mock response
         # OR raise error if you want strictness. Let's raise error but mention it's missing.
         raise HTTPException(
             status_code=status.HTTP_501_NOT_IMPLEMENTED,
             detail="Instagram API credentials not configured in backend"
         )

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                settings.INSTAGRAM_OEMBED_URL,
                params={
                    "url": url,
                    "access_token": access_token,
                    "maxwidth": 540,
                    "omitscript": "false"
                },
                timeout=10.0
            )
            
            if response.status_code != 200:
                error_data = response.json()
                error_msg = error_data.get("error", {}).get("message", "Failed to fetch from Instagram")
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Instagram API Error: {error_msg}"
                )
            
            data = response.json()
            return {
                **data,
                "imported_at": datetime.utcnow(),
                "original_url": url
            }
            
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"Communication error with Instagram: {str(e)}"
            )

@router.post("/instagram/import-bulk", response_model=InstagramBulkImportResponse)
async def import_instagram_posts_bulk(
    request: InstagramBulkImportRequest,
    current_user: User = Depends(get_current_active_user)
):
    """
    Import multiple Instagram posts.
    """
    urls = [str(url) for url in request.urls]
    access_token = f"{settings.INSTAGRAM_APP_ID}|{settings.INSTAGRAM_APP_SECRET}"
    
    if not settings.INSTAGRAM_APP_ID or not settings.INSTAGRAM_APP_SECRET:
         raise HTTPException(
             status_code=status.HTTP_501_NOT_IMPLEMENTED,
             detail="Instagram API credentials not configured"
         )

    results = []
    batch_size = 5
    
    async with httpx.AsyncClient() as client:
        for i in range(0, len(urls), batch_size):
            batch = urls[i:i+batch_size]
            tasks = []
            for url in batch:
                tasks.append(client.get(
                    settings.INSTAGRAM_OEMBED_URL,
                    params={
                        "url": url,
                        "access_token": access_token
                    }
                ))
            
            responses = await asyncio.gather(*tasks, return_exceptions=True)
            
            for url, resp in zip(batch, responses):
                if isinstance(resp, Exception):
                    results.append(InstagramBulkResponseItem(
                        url=url,
                        success=False,
                        error=str(resp)
                    ))
                elif resp.status_code == 200:
                    results.append(InstagramBulkResponseItem(
                        url=url,
                        success=True,
                        data=resp.json(),
                        imported_at=datetime.utcnow()
                    ))
                else:
                    try:
                        err_msg = resp.json().get("error", {}).get("message", "API Error")
                    except:
                        err_msg = f"HTTP {resp.status_code}"
                    results.append(InstagramBulkResponseItem(
                        url=url,
                        success=False,
                        error=err_msg
                    ))
            
            # Small delay between batches
            if i + batch_size < len(urls):
                await asyncio.sleep(0.5)
                
    return {
        "total": len(results),
        "successful": len([r for r in results if r.success]),
        "failed": len([r for r in results if not r.success]),
        "results": results
    }
