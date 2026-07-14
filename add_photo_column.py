"""Script to add photo_url column to database"""
from app.database import engine
from sqlalchemy import text

with engine.connect() as conn:
    try:
        conn.execute(text('ALTER TABLE users ADD COLUMN photo_url TEXT'))
        print("Added photo_url column")
    except Exception as e:
        print(f"photo_url column may already exist: {e}")
    conn.commit()
    print("Done!")
