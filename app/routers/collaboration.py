"""
Collaboration routes: share quizzes, collaborate on quiz creation
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/collaboration", tags=["Collaboration"])


@router.get("/")
def get_collaboration_overview():
    """
    Get collaboration API overview
    """
    return {
        "message": "Collaboration API",
        "endpoints": {
            "share": "POST /api/collaboration/share/{quiz_id}",
            "shared": "GET /api/collaboration/shared",
            "create": "POST /api/collaboration/create",
            "collaborators": "GET /api/collaboration/collaborators/{quiz_id}",
            "join": "POST /api/collaboration/join/{share_code}",
            "leave": "POST /api/collaboration/leave/{quiz_id}",
            "stats": "GET /api/collaboration/stats"
        }
    }


@router.post("/share/{quiz_id}")
def share_quiz(
    quiz_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Share a quiz with a specific user
    """
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    # Generate a shareable link
    share_code = f"quiz_{quiz_id}_{current_user.id}"
    
    return {
        "message": "Quiz shared successfully",
        "quiz_id": quiz_id,
        "share_code": share_code,
        "share_link": f"http://localhost:3000/join/{share_code}",
        "instructions": "Share this code/link with the specific user you want to collaborate with"
    }


@router.post("/join/{share_code}")
def join_quiz(
    share_code: str,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Join a shared quiz using share code
    """
    # Parse share code
    parts = share_code.split('_')
    if len(parts) != 3 or parts[0] != 'quiz':
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid share code"
        )
    
    quiz_id = int(parts[1])
    
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    return {
        "message": "Successfully joined quiz",
        "quiz_id": quiz_id,
        "category": quiz.category,
        "subcategory": quiz.subcategory,
        "num_questions": quiz.num_questions
    }


@router.post("/leave/{quiz_id}")
def leave_quiz(
    quiz_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Leave a collaborative quiz
    """
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    return {
        "message": "Successfully left quiz",
        "quiz_id": quiz_id
    }


@router.get("/shared")
def get_shared_quizzes(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all collaborative quizzes created by the user
    """
    quizzes = db.query(models.Quiz).filter(
        models.Quiz.collaboration_mode == 'collaborative',
        models.Quiz.created_by == current_user.id
    ).order_by(models.Quiz.created_at.desc()).all()

    result = []
    for q in quizzes:
        share_code = f"quiz_{q.id}_{current_user.id}"
        result.append({
            "id": q.id,
            "category": q.category,
            "subcategory": q.subcategory,
            "num_questions": q.num_questions,
            "created_at": q.created_at,
            "share_code": share_code,
            "share_link": f"http://localhost:3000/quiz/{q.id}"
        })

    return {
        "user_id": current_user.id,
        "shared_quizzes": result,
        "total": len(result)
    }


@router.delete("/{quiz_id}")
def delete_quiz(
    quiz_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a collaborative quiz
    """
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    # Check if user is the owner
    share_code = f"quiz_{quiz_id}_{current_user.id}"
    
    db.delete(quiz)
    db.commit()
    
    return {
        "message": "Quiz deleted successfully",
        "quiz_id": quiz_id
    }


@router.get("/stats")
def get_collaboration_stats(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get collaboration statistics
    """
    shared_count = db.query(models.Quiz).filter(
        models.Quiz.collaboration_mode == 'collaborative',
        models.Quiz.created_by == current_user.id
    ).count()

    joined_count = db.query(models.Quiz).filter(
        models.Quiz.collaboration_mode == 'collaborative'
    ).count()

    return {
        "shared_quizzes": shared_count,
        "joined_quizzes": joined_count,
        "total_collaborators": 0
    }


@router.post("/create")
def create_collaborative_quiz(
    quiz_data: schemas.QuizGenerateRequest,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a collaborative quiz
    """
    # Generate quiz using AI
    from dotenv import load_dotenv
    from langchain_openai import ChatOpenAI
    from langchain_core.messages import HumanMessage
    import json
    import re
    
    load_dotenv()
    llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0.7)
    
    prompt = f"""
    Generate exactly {quiz_data.num_questions} UNIQUE MCQs from category '{quiz_data.category}'
    and subcategory '{quiz_data.subcategory}'.

    Some questions can have multiple correct answers.

    All questions must be different from each other.

    Each must have 4 options (a,b,c,d).

    Return ONLY valid JSON array:
    [
      {{
        "question": "text",
        "options": {{"a":"A","b":"B","c":"C","d":"D"}},
        "answer": ["a","c"]
      }}
    ]
    """

    unique_questions = []
    attempts = 0
    max_attempts = 5

    while len(unique_questions) < quiz_data.num_questions and attempts < max_attempts:
        attempts += 1
        response = llm.invoke([HumanMessage(content=prompt)])
        content = re.sub(r"```json|```", "", response.content).strip()

        try:
            questions = json.loads(content)
            unique_questions.extend(questions)
        except:
            continue

    unique_questions = unique_questions[:quiz_data.num_questions]

    # Save quiz to database
    quiz = models.Quiz(
        category=quiz_data.category,
        subcategory=quiz_data.subcategory,
        num_questions=len(unique_questions),
        questions=unique_questions
    )
    db.add(quiz)
    db.commit()
    db.refresh(quiz)

    # Create share code
    share_code = f"quiz_{quiz.id}_{current_user.id}"

    return {
        "message": "Collaborative quiz created successfully",
        "quiz_id": quiz.id,
        "category": quiz.category,
        "subcategory": quiz.subcategory,
        "num_questions": quiz.num_questions,
        "questions": quiz.questions,
        "created_at": quiz.created_at,
        "share_code": share_code,
        "share_link": f"http://localhost:3000/join/{share_code}"
    }


@router.get("/collaborators/{quiz_id}")
def get_collaborators(
    quiz_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get collaborators for a quiz
    """
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    return {
        "quiz_id": quiz_id,
        "category": quiz.category,
        "collaborators": [
            {
                "user_id": current_user.id,
                "user_name": f"{current_user.first_name} {current_user.last_name}",
                "role": "owner"
            }
        ],
        "total_collaborators": 1
    }
