"""
Dashboard routes: user statistics, quiz history, leaderboard
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/")
def get_dashboard(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get user dashboard overview
    """
    return {
        "message": "Dashboard API",
        "endpoints": {
            "stats": "/api/dashboard/stats",
            "history": "/api/dashboard/history",
            "leaderboard": "/api/dashboard/leaderboard",
            "top-performers": "/api/dashboard/top-performers"
        }
    }


@router.get("/stats")
def get_user_stats(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get user statistics
    """
    # Get user's quiz attempts
    attempts = db.query(models.QuizAttempt).filter(
        models.QuizAttempt.user_id == current_user.id
    ).all()

    total_quizzes = len(attempts)
    total_score = sum([a.score for a in attempts])
    average_score = round(total_score / total_quizzes, 2) if total_quizzes > 0 else 0

    # Get best score
    best_score = max([a.score for a in attempts]) if attempts else 0

    # Get quiz categories
    categories = {}
    for attempt in attempts:
        quiz = db.query(models.Quiz).filter(models.Quiz.id == attempt.quiz_id).first()
        if quiz:
            cat = quiz.category
            categories[cat] = categories.get(cat, 0) + 1

    return {
        "user_id": current_user.id,
        "username": f"{current_user.first_name} {current_user.last_name}",
        "email": current_user.email,
        "total_quizzes": total_quizzes,
        "total_score": total_score,
        "average_score": average_score,
        "best_score": best_score,
        "categories": categories
    }


@router.get("/history")
def get_quiz_history(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    """
    Get user's quiz history with full results
    """
    attempts = db.query(models.QuizAttempt).filter(
        models.QuizAttempt.user_id == current_user.id
    ).order_by(desc(models.QuizAttempt.created_at)).offset(skip).limit(limit).all()

    history = []
    for attempt in attempts:
        quiz = db.query(models.Quiz).filter(models.Quiz.id == attempt.quiz_id).first()
        
        # Get full results from attempt data
        results = []
        if attempt.answers:
            questions = quiz.questions if quiz else []
            for i, q in enumerate(questions):
                user_keys = attempt.answers.get(str(i), [])
                if isinstance(user_keys, str):
                    user_keys = [user_keys]
                
                correct_keys = q.get("answer", [])
                if isinstance(correct_keys, str):
                    correct_keys = [correct_keys]

                if user_keys:
                    user_answer = ", ".join(
                        [f"{key} - {q['options'][key]}" for key in user_keys if key in q.get("options", {})]
                    )
                else:
                    user_answer = "Not Answered"

                correct_answer = ", ".join(
                    [f"{key} - {q['options'][key]}" for key in correct_keys if key in q.get("options", {})]
                )

                is_correct = set(user_keys) == set(correct_keys)

                results.append({
                    "question": q.get("question", ""),
                    "user_answer": user_answer,
                    "correct_answer": correct_answer,
                    "is_correct": is_correct
                })

        history.append({
            "quiz_id": attempt.quiz_id,
            "category": quiz.category if quiz else "Unknown",
            "subcategory": quiz.subcategory if quiz else "Unknown",
            "score": attempt.score,
            "total_questions": attempt.total_questions,
            "percentage": round((attempt.score / attempt.total_questions) * 100, 2) if attempt.total_questions > 0 else 0,
            "created_at": attempt.created_at,
            "results": results
        })

    return {
        "user_id": current_user.id,
        "history": history,
        "total": len(history),
        "skip": skip,
        "limit": limit
    }


@router.get("/leaderboard")
def get_user_leaderboard(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get leaderboard with current user's rank
    """
    # Get all leaderboard entries ordered by total_score
    entries = db.query(models.LeaderboardEntry).order_by(
        models.LeaderboardEntry.total_score.desc()
    ).all()

    leaderboard_entries = []
    user_rank = 0
    user_entry = None

    for rank, entry in enumerate(entries, start=1):
        leaderboard_entries.append({
            "rank": rank,
            "user_name": entry.user_name,
            "total_score": entry.total_score,
            "total_quizzes": entry.total_quizzes,
            "average_score": round(entry.average_score, 2) if entry.average_score else 0.0
        })

        if entry.user_id == current_user.id:
            user_rank = rank
            user_entry = leaderboard_entries[-1]

    return {
        "user_rank": user_rank,
        "user_entry": user_entry,
        "leaderboard": leaderboard_entries,
        "total_users": len(leaderboard_entries)
    }


@router.get("/top-performers")
def get_top_performers(
    db: Session = Depends(get_db),
    limit: int = 10
):
    """
    Get top performers on leaderboard
    """
    entries = db.query(models.LeaderboardEntry).order_by(
        models.LeaderboardEntry.total_score.desc()
    ).limit(limit).all()

    top_performers = []
    for rank, entry in enumerate(entries, start=1):
        top_performers.append({
            "rank": rank,
            "user_name": entry.user_name,
            "total_score": entry.total_score,
            "total_quizzes": entry.total_quizzes,
            "average_score": round(entry.average_score, 2) if entry.average_score else 0.0
        })

    return {
        "top_performers": top_performers,
        "total": len(top_performers)
    }
