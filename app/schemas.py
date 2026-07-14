"""
Pydantic schemas for request/response validation
"""
from pydantic import BaseModel, EmailStr, Field, field_validator
from datetime import datetime
from typing import Optional, List, Dict, Any
import re


class UserRegister(BaseModel):
    """Schema for user registration"""
    first_name: str = Field(..., min_length=2, max_length=50)
    last_name: str = Field(..., min_length=2, max_length=50)
    phone_number: str = Field(..., min_length=10, max_length=15)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str = Field(..., min_length=8, max_length=100)

    @field_validator('phone_number')
    @classmethod
    def validate_phone(cls, v):
        """Validate phone number format"""
        if not re.match(r'^\+?[1-9]\d{1,14}$', v):
            raise ValueError('Invalid phone number format')
        return v

    @field_validator('password')
    @classmethod
    def validate_password(cls, v):
        """Validate password strength"""
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not re.search(r'\d', v):
            raise ValueError('Password must contain at least one digit')
        return v


class UserLogin(BaseModel):
    """Schema for user login"""
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """Schema for user response"""
    id: int
    first_name: str
    last_name: str
    email: str
    phone_number: str
    photo_url: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """Schema for token response"""
    access_token: str
    token_type: str
    user: UserResponse


class MessageResponse(BaseModel):
    """Schema for generic message response"""
    message: str


# Quiz Schemas

class QuizOption(BaseModel):
    """Schema for quiz options"""
    a: str
    b: str
    c: str
    d: str


class QuizQuestion(BaseModel):
    """Schema for quiz question"""
    question: str
    options: QuizOption
    answer: List[str]


class QuizGenerateRequest(BaseModel):
    """Schema for quiz generation request"""
    category: str = Field(..., min_length=1, max_length=50)
    subcategory: str = Field(..., min_length=1, max_length=100)
    num_questions: int = Field(..., ge=1, le=15)
    difficulty: Optional[str] = Field(default='medium', pattern='^(easy|medium|hard)$')
    collaboration_mode: Optional[str] = Field(default='individual', pattern='^(individual|collaborative)$')


class QuizResponse(BaseModel):
    """Schema for quiz response"""
    id: int
    category: str
    subcategory: str
    num_questions: int
    questions: List[Dict[str, Any]]
    created_at: datetime
    quiz_title: Optional[str] = None
    difficulty: Optional[str] = None
    collaboration_mode: Optional[str] = None
    share_code: Optional[str] = None

    class Config:
        from_attributes = True


class QuizAttemptRequest(BaseModel):
    """Schema for quiz attempt submission"""
    quiz_id: int
    answers: Dict[str, List[str]]


class QuizAttemptResponse(BaseModel):
    """Schema for quiz attempt response"""
    score: int
    total: int
    percentage: float
    results: List[Dict[str, Any]]


class LeaderboardEntryResponse(BaseModel):
    """Schema for leaderboard entry"""
    rank: int
    user_name: str
    total_score: int
    total_quizzes: int
    average_score: float


class LeaderboardResponse(BaseModel):
    """Schema for leaderboard response"""
    entries: List[LeaderboardEntryResponse]
    total_users: int
