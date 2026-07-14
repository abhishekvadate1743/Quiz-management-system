"""Script to add Firebase columns to database"""
from app.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    # Add firebase_uid column
    try:
        conn.execute(text('ALTER TABLE users ADD COLUMN firebase_uid TEXT'))
        print("Added firebase_uid column")
    except Exception as e:
        print(f"firebase_uid column may already exist: {e}")
    
    # Add is_firebase_user column
    try:
        conn.execute(text('ALTER TABLE users ADD COLUMN is_firebase_user BOOLEAN DEFAULT 0'))
        print("Added is_firebase_user column")
    except Exception as e:
        print(f"is_firebase_user column may already exist: {e}")
    
    conn.commit()
    print("Done!")
