# Quizzer - Quick Start Guide

Get your AI-powered quiz management system up and running in 5 minutes!

## Step 1: Install Dependencies

```bash
# Activate virtual environment (if not already activated)
# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

# Install all dependencies
pip install -r requirements.txt
```

## Step 2: Start the Servers

### Option A: Using Scripts (Recommended)

**Terminal 1 - Flask Quiz Generator:**
```bash
venv\Scripts\python.exe milestone_1\quize_generator.py
```

**Terminal 2 - FastAPI Backend:**
```bash
venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 3 - React Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### Option B: Manual Commands

**Terminal 1 - Flask Quiz Generator:**
```bash
cd milestone_1
venv\Scripts\python.exe quize_generator.py
```

**Terminal 2 - FastAPI Backend:**
```bash
venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

## Step 3: Verify Both Servers

You should see:

**Flask Server:**
```
* Serving Flask app 'quize_generator'
* Running on http://127.0.0.1:5000
```

**FastAPI Server:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

## Step 4: Test the API

### Option 1: Using Browser (Interactive Docs)

Open your browser and go to:
- **FastAPI Swagger UI**: http://localhost:8000/docs
- **Flask Quiz Generator**: http://localhost:5000

### Option 2: Using cURL

**FastAPI Health Check:**
```bash
curl http://localhost:8000/health
```

**Generate Quiz (FastAPI):**
```bash
curl -X POST "http://localhost:8000/api/quiz/generate" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "Science",
    "subcategory": "Physics",
    "num_questions": 3
  }'
```

**Take Quiz (FastAPI):**
```bash
curl -X POST "http://localhost:8000/api/quiz/take" \
  -H "Content-Type: application/json" \
  -d '{
    "quiz_id": 1,
    "answers": {
      "0": ["a", "c"],
      "1": ["b"],
      "2": ["c"]
    }
  }'
```

**Flask Quiz Generator:**
```bash
curl http://localhost:5000
```

## Step 5: Check Database

Your SQLite database `quizzer.db` will be created automatically.

To view the data, you can use:
- DB Browser for SQLite (https://sqlitebrowser.org/)
- VS Code SQLite extension
- Command line: `sqlite3 quizzer.db`

## Common Issues

### Port Already in Use
```bash
# Use a different port for FastAPI
venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8001

# Flask runs on port 5000 by default
```

### Module Not Found
```bash
pip install -r requirements.txt --force-reinstall
```

### Database Locked
- Close any database browser tools
- Delete `quizzer.db` and restart both servers

## Project Structure

```
quizzer/
├── app/                          # FastAPI application
│   ├── main.py                   # FastAPI app entry point
│   ├── auth.py                   # JWT & password utilities (Argon2id)
│   ├── database.py               # Database configuration
│   ├── models.py                 # SQLAlchemy models (User, Quiz, QuizAttempt, LeaderboardEntry)
│   ├── schemas.py                # Pydantic schemas
│   ├── dependencies.py           # FastAPI dependencies
│   └── routers/
│       ├── auth.py               # Authentication routes
│       ├── quiz.py               # Quiz generation & management routes
│       ├── leaderboard.py        # Leaderboard routes
│       ├── dashboard.py          # Dashboard routes
│       └── collaboration.py      # Collaboration routes
├── milestone_1/
│   └── quize_generator.py        # Flask quiz generator (standalone)
├── requirements.txt              # Dependencies
├── .env                          # Environment variables
├── .gitignore                    # Git ignore file
└── quizzer.db                    # SQLite database (auto-created)
```

## API Endpoints

### FastAPI (Port 8000)
- `GET /` - Root endpoint
- `GET /health` - Health check
- `GET /docs` - Interactive API docs
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user
- `POST /api/quiz/generate` - Generate AI quiz
- `POST /api/quiz/take` - Submit quiz answers
- `GET /api/quiz/history` - Get all quizzes
- `GET /api/quiz/{id}` - Get specific quiz
- `GET /api/leaderboard/` - Get leaderboard
- `POST /api/leaderboard/update` - Update leaderboard
- `GET /api/leaderboard/user/{id}` - Get user leaderboard
- `GET /api/dashboard/stats` - Get user statistics
- `GET /api/dashboard/history` - Get quiz history
- `GET /api/dashboard/leaderboard` - Get leaderboard with user rank
- `GET /api/dashboard/top-performers` - Get top performers
- `GET /api/collaboration/` - Get collaboration overview
- `POST /api/collaboration/share/{quiz_id}` - Share quiz
- `GET /api/collaboration/shared` - Get shared quizzes
- `POST /api/collaboration/create` - Create collaborative quiz
- `GET /api/collaboration/collaborators/{quiz_id}` - Get collaborators

### Flask (Port 5000)
- `GET /` - Quiz generator home page
- `POST /generate` - Generate quiz via web form
- `POST /submit` - Submit quiz answers via web form

## Support

For detailed documentation, see `README.md`

Happy coding! 🚀
