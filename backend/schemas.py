from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

class ScanRequest(BaseModel):
    text: str
    depth: Optional[str] = "standard"

class CitationSchema(BaseModel):
    source: str
    title: str
    verdict: str
    url: str

class ScanResponse(BaseModel):
    id: int
    text: str
    score: int
    verdict: str
    short_desc: Optional[str] = None
    narrative: Optional[str] = None
    highlights: List[str] = []
    bias_value: int = 50
    bias_text: str = "Neutral / Objective"
    clickbait_rating: int = 0
    sensationalism_rating: int = 0
    citations: List[Dict[str, Any]] = []
    time: str

    class Config:
        from_attributes = True

class SocialPostResponse(BaseModel):
    id: str
    author: str
    handle: str
    avatar: str
    network: str
    content: str
    likes: str
    retweets: str
    scanned: bool
    verdict: str
    score: int
    notes: Optional[str] = None

    class Config:
        from_attributes = True

class RumorResponse(BaseModel):
    id: str
    title: str
    desc: str
    verdict: str
    category: str
    source: str
    date: str

    class Config:
        from_attributes = True

class SystemSettingsResponse(BaseModel):
    selectedModel: str
    sensitivity: int
    flaggedKeywords: str
    feedBlockedBots: int

class SettingsUpdateRequest(BaseModel):
    selectedModel: Optional[str] = None
    sensitivity: Optional[int] = None
    flaggedKeywords: Optional[str] = None
    feedBlockedBots: Optional[int] = None
