"""
Leaderboard routes: view and manage leaderboard
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/leaderboard", tags=["Leaderboard"])


@router.get("/", response_model=schemas.LeaderboardResponse)
def get_leaderboard(
    db: Session = Depends(get_db)
):
    """
    Get the leaderboard with top users
    """
    # Get all leaderboard entries ordered by total_score descending
    entries = db.query(models.LeaderboardEntry).order_by(
        models.LeaderboardEntry.total_score.desc()
    ).all()

    leaderboard_entries = []
    for rank, entry in enumerate(entries, start=1):
        leaderboard_entries.append({
            "rank": rank,
            "user_name": entry.user_name,
            "total_score": entry.total_score,
            "total_quizzes": entry.total_quizzes,
            "average_score": round(entry.average_score, 2) if entry.average_score else 0.0
        })

    return {
        "entries": leaderboard_entries,
        "total_users": len(leaderboard_entries)
    }


@router.get("/user/{user_id}", response_model=schemas.LeaderboardEntryResponse)
def get_user_leaderboard(
    user_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific user's leaderboard entry
    """
    entry = db.query(models.LeaderboardEntry).filter(
        models.LeaderboardEntry.user_id == user_id
    ).first()

    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found in leaderboard"
        )

    return {
        "rank": 0,  # Will be calculated by frontend
        "user_name": entry.user_name,
        "total_score": entry.total_score,
        "total_quizzes": entry.total_quizzes,
        "average_score": round(entry.average_score, 2) if entry.average_score else 0.0
    }


@router.post("/update")
def update_leaderboard(
    user_id: int,
    user_name: str,
    score: int,
    total_questions: int,
    db: Session = Depends(get_db)
):
    """
    Update leaderboard after quiz completion
    """
    # Check if user exists in leaderboard
    entry = db.query(models.LeaderboardEntry).filter(
        models.LeaderboardEntry.user_id == user_id
    ).first()

    if entry:
        # Update existing entry
        entry.total_score += score
        entry.total_quizzes += 1
        entry.average_score = entry.total_score // entry.total_quizzes
        entry.user_name = user_name
    else:
        # Create new entry
        entry = models.LeaderboardEntry(
            user_id=user_id,
            user_name=user_name,
            total_score=score,
            total_quizzes=1,
            average_score=score
        )
        db.add(entry)

    db.commit()
    db.refresh(entry)

    return {
        "message": "Leaderboard updated successfully",
        "user_name": entry.user_name,
        "total_score": entry.total_score,
        "total_quizzes": entry.total_quizzes,
        "average_score": round(entry.average_score, 2) if entry.average_score else 0.0
    }
