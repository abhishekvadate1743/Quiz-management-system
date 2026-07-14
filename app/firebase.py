"""
Firebase configuration and utilities
"""
from dotenv import load_dotenv
import os
import firebase_admin
from firebase_admin import credentials, auth
from fastapi import HTTPException, status
import json

load_dotenv()

# Initialize Firebase Admin SDK
def initialize_firebase():
    """Initialize Firebase Admin SDK if not already initialized"""
    if not firebase_admin._DEFAULT_APP_NAME in firebase_admin._apps:
        # Try to use the service account JSON file directly
        credentials_path = os.getenv("FIREBASE_CREDENTIALS_PATH", "firebase-service-account.json")
        
        if os.path.exists(credentials_path):
            try:
                cred = credentials.Certificate(credentials_path)
                firebase_admin.initialize_app(cred)
                print("Firebase initialized from service account JSON file")
                return
            except Exception as e:
                print(f"Failed to initialize from JSON file: {e}")
        
        # Fallback to environment variables
        project_id = os.getenv("FIREBASE_PROJECT_ID")
        client_email = os.getenv("FIREBASE_CLIENT_EMAIL")
        private_key = os.getenv("FIREBASE_PRIVATE_KEY")
        
        if not all([project_id, client_email, private_key]):
            raise ValueError("Firebase configuration missing in .env")
        
        # Parse private key - handle both escaped and raw newlines
        private_key_clean = private_key.strip('"')
        # Handle escaped newlines from .env
        if "\\n" in private_key_clean:
            private_key_clean = private_key_clean.replace("\\n", "\n")
        
        credentials_dict = {
            "type": "service_account",
            "project_id": project_id,
            "private_key_id": "",
            "private_key": private_key_clean,
            "client_email": client_email,
            "client_id": "",
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
            "client_x509_cert_url": f"https://www.googleapis.com/robot/v1/metadata/x509/{client_email}",
            "universe_domain": "googleapis.com"
        }
        
        cred = credentials.Certificate(credentials_dict)
        firebase_admin.initialize_app(cred)
        print("Firebase initialized from environment variables")

def verify_firebase_token(id_token: str) -> dict:
    """
    Verify Firebase ID token and return decoded token data
    """
    try:
        decoded_token = auth.verify_id_token(id_token)
        return decoded_token
    except Exception as e:
        error_detail = f"Invalid Firebase token: {str(e)}"
        print(f"Firebase token verification error: {error_detail}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=error_detail,
            headers={"WWW-Authenticate": "Bearer"},
        )

def get_firebase_user(user_id: str) -> dict:
    """
    Get user data from Firebase by UID
    """
    try:
        user = auth.get_user(user_id)
        return {
            "uid": user.uid,
            "email": user.email,
            "display_name": user.display_name,
            "phone_number": user.phone_number,
            "photo_url": user.photo_url,
            "disabled": user.disabled
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User not found: {str(e)}"
        )
