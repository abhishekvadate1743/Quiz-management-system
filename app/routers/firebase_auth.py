"""
Firebase Authentication routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional
from app.database import get_db
from sqlalchemy.orm import Session
from app import models
from app.firebase import verify_firebase_token, get_firebase_user, initialize_firebase
import logging

# Initialize Firebase when module is loaded
try:
    initialize_firebase()
except Exception as e:
    print(f"Warning: Firebase initialization failed: {e}")

router = APIRouter(prefix="/api/firebase", tags=["Firebase Auth"])

logger = logging.getLogger(__name__)


class FirebaseTokenRequest(BaseModel):
    """Request body for Firebase token exchange"""
    id_token: str


class FirebaseTokenResponse(BaseModel):
    """Response for Firebase token exchange"""
    access_token: str
    token_type: str
    user: dict


@router.post("/exchange-token", response_model=FirebaseTokenResponse)
def exchange_firebase_token(
    request: FirebaseTokenRequest,
    db: Session = Depends(get_db)
):
    """
    Exchange Firebase ID token for local JWT token
    
    This endpoint verifies the Firebase ID token and creates/links a local user.
    Returns a local JWT token for subsequent API calls.
    """
    try:
        # Verify Firebase token
        firebase_user = verify_firebase_token(request.id_token)
        firebase_uid = firebase_user["uid"]
        email = firebase_user.get("email")
        display_name = firebase_user.get("display_name", "")
        photo_url = firebase_user.get("photo_url", "")
        
        print(f"Firebase user data: email={email}, display_name={display_name}, photo_url={photo_url}")
        
        # Check if user exists in local database
        user = db.query(models.User).filter(models.User.email == email).first()
        
        if not user:
            # Create new user from Firebase data
            # Firebase users don't have a password, so we generate a random one
            import secrets
            random_password = secrets.token_urlsafe(32)
            user = models.User(
                email=email,
                first_name=display_name.split()[0] if display_name else "Firebase",
                last_name=display_name.split()[-1] if display_name else "User",
                phone_number=firebase_user.get("phone_number", ""),
                hashed_password=random_password,  # Random password for Firebase users
                firebase_uid=firebase_uid,
                is_firebase_user=True
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        elif not user.is_firebase_user and user.firebase_uid != firebase_uid:
            # User exists but not linked to Firebase - create link
            user.firebase_uid = firebase_uid
            user.is_firebase_user = True
            db.commit()
        
        # Generate local JWT token
        from app.auth import create_access_token
        access_token = create_access_token(
            data={"sub": str(user.id), "firebase_uid": firebase_uid}
        )
        
        return FirebaseTokenResponse(
            access_token=access_token,
            token_type="bearer",
            user={
                "id": user.id,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "phone_number": user.phone_number,
                "photo_url": user.photo_url
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Firebase token exchange error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Token exchange failed: {str(e)}"
        )


@router.get("/user")
def get_firebase_user_info(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(lambda db=Depends(get_db): None)  # Placeholder
):
    """
    Get current Firebase user info (requires Firebase token)
    """
    # This endpoint would be protected by Firebase auth dependency
    pass


@router.post("/link")
def link_firebase_account(
    request: FirebaseTokenRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(lambda: None)  # Placeholder
):
    """
    Link Firebase account to existing local user
    """
    # Implementation for linking accounts
    pass
