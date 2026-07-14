"""
Chatbot routes for answering questions and providing hints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from app.database import get_db
from app import models
from app.dependencies import get_current_user
from dotenv import load_dotenv
import os
import json
import requests

load_dotenv()

router = APIRouter(prefix="/api/chatbot", tags=["Chatbot"])

# Get OpenAI API key
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "your-openai-api-key-here")


class ChatMessage(BaseModel):
    """Schema for chat message"""
    user_message: str
    context: Optional[str] = None  # Current question context


class ChatResponse(BaseModel):
    """Schema for chatbot response"""
    response: str
    type: str  # "hint", "explanation", "general"


class HintRequest(BaseModel):
    """Schema for hint request"""
    question: str
    options: dict
    context: Optional[str] = None


class ExplanationRequest(BaseModel):
    """Schema for explanation request"""
    topic: str
    context: Optional[str] = None


def generate_chat_response(prompt):
    """Generate chat response using OpenAI API"""
    if OPENAI_API_KEY == "your-openai-api-key-here":
        return "OpenAI API key not configured. Please set OPENAI_API_KEY in .env file."
    
    try:
        response = requests.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {OPENAI_API_KEY}"
            },
            json={
                "model": "gpt-3.5-turbo",
                "messages": [
                    {"role": "system", "content": "You are a helpful educational assistant."},
                    {"role": "user", "content": prompt}
                ],
                "temperature": 0.7
            },
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            return result.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
        else:
            return "Error: Unable to generate response"
    except Exception as e:
        return f"Error: {str(e)}"


@router.post("/hint", response_model=ChatResponse)
def get_hint(
    request: HintRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Get a hint for a specific question without revealing the answer
    """
    prompt = f"""You are a helpful tutor providing hints for quiz questions.

Question: {request.question}

Options:
{json.dumps(request.options, indent=2)}

Provide a helpful hint that guides the student toward the correct answer WITHOUT directly revealing it.
The hint should:
1. Point to relevant concepts or principles
2. Ask guiding questions
3. Suggest areas to think about
4. Be concise (2-3 sentences max)

Hint:"""

    response = generate_chat_response(prompt)
    
    return ChatResponse(
        response=response.strip(),
        type="hint"
    )


@router.post("/explain", response_model=ChatResponse)
def get_explanation(
    request: ExplanationRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Get an explanation of a concept or topic
    """
    prompt = f"""You are a knowledgeable tutor explaining concepts clearly.

Topic/Concept: {request.topic}

Provide a clear, concise explanation that:
1. Defines the concept
2. Provides a real-world example
3. Explains why it matters
4. Keep it to 3-4 sentences

Explanation:"""

    response = generate_chat_response(prompt)
    
    return ChatResponse(
        response=response.strip(),
        type="explanation"
    )


@router.post("/ask", response_model=ChatResponse)
def ask_question(
    request: ChatMessage,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    General Q&A endpoint for student questions
    """
    prompt = f"""You are a helpful educational assistant answering student questions.

Student Question: {request.user_message}

{f"Context: {request.context}" if request.context else ""}

Provide a helpful, educational response that:
1. Answers the question clearly
2. Provides relevant examples if helpful
3. Encourages learning and understanding
4. Keep it concise (3-4 sentences max)

Response:"""

    response = generate_chat_response(prompt)
    
    return ChatResponse(
        response=response.strip(),
        type="general"
    )


@router.get("/health")
def chatbot_health():
    """Health check for chatbot service"""
    return {"status": "healthy", "service": "chatbot"}
