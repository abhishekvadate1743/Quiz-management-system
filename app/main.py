"""
Quizzer - FastAPI Application
Main entry point for the application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db, engine
from app.routers import auth, quiz, leaderboard, dashboard, collaboration, chatbot, firebase_auth
from app import models

# Create database tables
models.Base.metadata.create_all(bind=engine)

# Initialize FastAPI app
app = FastAPI(
    title="Quizzer API",
    description="AI-powered Quiz Management System with Authentication",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(quiz.router)
app.include_router(leaderboard.router)
app.include_router(dashboard.router)
app.include_router(collaboration.router)
app.include_router(chatbot.router)
app.include_router(firebase_auth.router)


@app.get("/")
def root():
    """
    Root endpoint - API health check
    """
    return {
        "message": "Welcome to Quizzer API",
        "version": "1.0.0",
        "status": "active",
        "docs": "/docs"
    }


@app.get("/health")
def health_check():
    """
    Health check endpoint
    """
    return {
        "status": "healthy",
        "database": "connected"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
