"""
Utility functions for the application
"""
import json
import os
from dotenv import load_dotenv

load_dotenv()


def create_firebase_credentials_file():
    """
    Create Firebase service account JSON file from environment variables
    """
    project_id = os.getenv("FIREBASE_PROJECT_ID")
    client_email = os.getenv("FIREBASE_CLIENT_EMAIL")
    private_key = os.getenv("FIREBASE_PRIVATE_KEY")
    
    if not all([project_id, client_email, private_key]):
        return None
    
    credentials = {
        "type": "service_account",
        "project_id": project_id,
        "private_key_id": "",
        "private_key": private_key.replace("\\n", "\n"),
        "client_email": client_email,
        "client_id": "",
        "auth_uri": "https://accounts.google.com/o/oauth2/auth",
        "token_uri": "https://oauth2.googleapis.com/token",
        "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
        "client_x509_cert_url": f"https://www.googleapis.com/robot/v1/metadata/x509/{client_email}",
        "universe_domain": "googleapis.com"
    }
    
    credentials_path = os.getenv("FIREBASE_CREDENTIALS_PATH", "firebase-service-account.json")
    
    with open(credentials_path, "w") as f:
        json.dump(credentials, f, indent=2)
    
    return credentials_path
