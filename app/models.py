"""
SQLAlchemy database models
"""
from sqlalchemy import Column, Integer, String, DateTime, Text, JSON, Boolean
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    """User model for authentication"""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    phone_number = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)  # Optional for Firebase users
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Firebase fields
    firebase_uid = Column(String, unique=True, index=True, nullable=True)
    is_firebase_user = Column(Boolean, default=False)
    
    # Profile photo
    photo_url = Column(String, nullable=True)


class BlacklistedToken(Base):
    """Blacklisted tokens for logout functionality"""
    __tablename__ = "blacklisted_tokens"

    id = Column(Integer, primary_key=True, index=True)
    token = Column(String, unique=True, nullable=False, index=True)
    blacklisted_at = Column(DateTime(timezone=True), server_default=func.now())


class Quiz(Base):
    """Quiz model for storing generated quizzes"""
    __tablename__ = "quizzes"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String, nullable=False)
    subcategory = Column(String, nullable=False)
    num_questions = Column(Integer, nullable=False)
    questions = Column(JSON, nullable=False)
    collaboration_mode = Column(String, default='individual', nullable=False)
    created_by = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class QuizAttempt(Base):
    """Model for tracking user quiz attempts"""
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False)
    quiz_id = Column(Integer, nullable=False)
    score = Column(Integer, nullable=False)
    total_questions = Column(Integer, nullable=False)
    answers = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class LeaderboardEntry(Base):
    """Model for leaderboard entries"""
    __tablename__ = "leaderboard_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False)
    user_name = Column(String, nullable=False)
    total_score = Column(Integer, default=0)
    total_quizzes = Column(Integer, default=0)
    average_score = Column(Integer, default=0)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())
