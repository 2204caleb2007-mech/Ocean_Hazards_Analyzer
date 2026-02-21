from pydantic import BaseModel, HttpUrl
from typing import List, Optional, Dict, Any
from datetime import datetime

class InstagramImportRequest(BaseModel):
    url: HttpUrl

class InstagramBulkImportRequest(BaseModel):
    urls: List[HttpUrl]

class InstagramPostResponse(BaseModel):
    provider_name: str
    provider_url: str
    author_name: str
    author_url: str
    author_id: Optional[str] = None
    media_id: Optional[str] = None
    title: Optional[str] = None
    html: str
    width: int
    height: Optional[int] = None
    version: str
    type: str
    thumbnail_url: Optional[str] = None
    thumbnail_width: Optional[int] = None
    thumbnail_height: Optional[int] = None
    imported_at: datetime
    original_url: str

class InstagramBulkResponseItem(BaseModel):
    url: str
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    imported_at: Optional[datetime] = None

class InstagramBulkImportResponse(BaseModel):
    total: int
    successful: int
    failed: int
    results: List[InstagramBulkResponseItem]
