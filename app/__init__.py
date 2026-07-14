"""
Quizzer Application Package
"""
from app.utils import create_firebase_credentials_file

# Try to create Firebase credentials file
try:
    create_firebase_credentials_file()
except Exception:
    pass  # Firebase not configured yet
