from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from datetime import datetime
from backend.database import Base

class Scan(Base):
    __tablename__ = "scans"

    id = Column(Integer, primary_key=True, index=True)
    text = Column(Text, nullable=False)
    score = Column(Integer, nullable=False)
    verdict = Column(String(50), nullable=False)
    short_desc = Column(Text, nullable=True)
    narrative = Column(Text, nullable=True)
    highlights = Column(Text, nullable=True)  # JSON serialized list of strings
    bias_value = Column(Integer, default=50)
    bias_text = Column(String(50), default="Neutral / Objective")
    clickbait_rating = Column(Integer, default=0)
    sensationalism_rating = Column(Integer, default=0)
    citations = Column(Text, nullable=True)   # JSON serialized list of dicts
    created_at = Column(DateTime, default=datetime.utcnow)

class SocialPost(Base):
    __tablename__ = "social_posts"

    id = Column(String(50), primary_key=True, index=True)
    author = Column(String(100), nullable=False)
    handle = Column(String(100), nullable=False)
    avatar = Column(String(10), nullable=False)
    network = Column(String(50), nullable=False)
    content = Column(Text, nullable=False)
    likes = Column(String(50), default="0")
    retweets = Column(String(50), default="0")
    scanned = Column(Boolean, default=False)
    verdict = Column(String(50), default="unverified")
    score = Column(Integer, default=0)
    notes = Column(Text, nullable=True)

class Rumor(Base):
    __tablename__ = "rumors"

    id = Column(String(50), primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    desc = Column(Text, nullable=False)
    verdict = Column(String(50), nullable=False)
    category = Column(String(50), nullable=False)
    source = Column(String(100), nullable=False)
    date = Column(String(50), nullable=False)

class SystemSetting(Base):
    __tablename__ = "system_settings"

    key = Column(String(100), primary_key=True, index=True)
    value = Column(Text, nullable=False)
