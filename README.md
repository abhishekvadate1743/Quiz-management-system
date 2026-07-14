# Quizzer - Intelligent Quiz Management System

An AI-powered quiz generation and management system with secure user authentication.

## Tech Stack

- **Backend**: FastAPI
- **Database**: SQLite
- **Authentication**: JWT (JSON Web Tokens)
- **Password Security**: Argon2id hashing (OWASP recommended)
- **AI Integration**: OpenAI GPT for quiz generation
- **Flask**: Standalone quiz generator (optional)
- **Frontend**: React + Vite + Tailwind CSS

## Features

### Authentication System
- User Registration
- User Login
- Token-based Authentication
- Secure Logout
- Password Hashing (Argon2id)

### Quiz Management System
- AI-powered quiz generation with enhanced prompts
- Multiple categories and subcategories
- Difficulty levels (Easy, Medium, Hard)
- Collaboration modes (Individual, Collaborative)
- Multi-answer MCQs with point system
- Quiz history and scoring
- Question uniqueness tracking
- Academic correctness validation
- Semantic variation enforcement

### Leaderboard System
- Real-time leaderboard updates
- User ranking by total score
- Average score calculation
- Top users display

### Profile System (Combined Dashboard + Profile)
- User profile with avatar and account information
- Comprehensive statistics (total quizzes, scores, averages, best score)
- Recent quiz history preview (last 5 quizzes)
- Top performers leaderboard preview (top 5 users)
- Quiz categories breakdown
- Quick action cards for navigation
- Account management (logout)

### Quiz Collaboration System
- Share quizzes with others
- Collaborative quiz creation
- Shared quiz management
- Collaborator tracking

### AI Chatbot Assistant
- **Smart Hint Generation** - Get hints for quiz questions without revealing answers
- **Concept Explanations** - Ask for clear explanations of topics with examples
- **General Q&A** - Ask any educational question and get instant responses
- **Quiz Integrity** - Chatbot is disabled during quiz-taking to prevent cheating
- **Floating Interface** - Non-intrusive chat button in bottom-right corner
- **Message History** - View conversation history
- **Real-time Responses** - Powered by OpenAI GPT-3.5-turbo

### Frontend (React)
- Modern responsive UI with gradient backgrounds
- User authentication (JWT)
- Profile page with user statistics and leaderboard
- Quiz generator interface
- Quiz taking interface
- Quiz history tracking
- Real-time updates
- Protected routes
- Integrated AI chatbot assistant

---

## Quick Start

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- Node.js 18+ and npm
- Git

### Step-by-Step Setup

#### 1. Activate Virtual Environment

**On Windows:**
```bash
venv\Scripts\activate
```

**On macOS/Linux:**
```bash
source venv/bin/activate
```

#### 2. Install Python Dependencies

```bash
pip install -r requirements.txt
```

#### 3. Setup Frontend

```bash
cd frontend
npm install
```

#### 4. Environment Configuration

Create a `.env` file in the project root:

```env
# JWT Configuration
SECRET_KEY=your-super-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Database Configuration
DATABASE_URL=sqlite:///./quizzer.db

# OpenAI Configuration (for quiz generation)
OPENAI_API_KEY=your-openai-api-key-here

# Application Settings
APP_NAME=Quizzer
DEBUG=True
```

#### 5. Run the Application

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
npm run dev
```

### Access Points

| Service | URL | Description |
|---------|-----|-------------|
| React Frontend | http://localhost:3000 | Web application |
| FastAPI Backend | http://localhost:8000 | API backend |
| Flask Quiz Generator | http://localhost:5000 | Web quiz generator |
| API Docs | http://localhost:8000/docs | Interactive docs |

---

## Frontend Design

The frontend is inspired by the Flask quiz generator design from `task6.py`:

- **Gradient Background**: Purple-blue gradient with animated floating elements
- **Glassmorphism Cards**: Semi-transparent cards with backdrop blur
- **Modern UI**: Clean, responsive design with smooth transitions
- **Dark Mode Support**: Toggle between light and dark themes

### Pages

1. **Login/Registration** - Beautiful gradient background with glassmorphism form
2. **Profile** - Combined dashboard and profile with user stats, recent quizzes, leaderboard preview, and quick actions
3. **Quiz Generator** - Category selection, subcategory, and question count
4. **Quiz Taking** - Interactive quiz with checkbox selection
5. **Quiz History** - View past quizzes with scores and detailed results
6. **Leaderboard** - Top performers with rank badges and user ranking
7. **Collaboration** - Share quizzes and collaborate with other users

---

## Project Structure

```
quizzer/
│
├── app/                          # FastAPI application package
│   ├── __init__.py               # Package initializer
│   ├── main.py                   # FastAPI application entry point
│   ├── database.py               # Database configuration
│   ├── models.py                 # SQLAlchemy models
│   │   ├── User                  # User model
│   │   ├── BlacklistedToken      # Token blacklist
│   │   ├── Quiz                  # Quiz model
│   │   └── QuizAttempt           # Quiz attempt model
│   ├── schemas.py                # Pydantic schemas
│   ├── auth.py                   # Authentication utilities (Argon2id)
│   ├── dependencies.py           # FastAPI dependencies
│   │
│   └── routers/                  # API route modules
│       ├── __init__.py
│       ├── auth.py               # Authentication routes
│       ├── quiz.py               # Quiz generation routes
│       ├── leaderboard.py        # Leaderboard routes
│       ├── dashboard.py          # Dashboard routes
│       ├── collaboration.py      # Collaboration routes
│       └── chatbot.py            # AI Chatbot routes (NEW)
│
├── frontend/                     # React frontend application
│   ├── src/
│   │   ├── main.jsx              # React entry point
│   │   ├── App.jsx               # Main app with routes
│   │   ├── main.css              # Tailwind CSS + custom styles
│   │   ├── components/           # Reusable components
│   │   │   ├── ChatBot.jsx       # AI Chatbot component (NEW)
│   │   │   └── ParticleBackground.jsx
│   │   └── pages/                # Page components
│   │       ├── Login.jsx         # Login page
│   │       ├── Register.jsx      # Registration page
│   │       ├── Profile.jsx       # Combined profile + dashboard page (with ChatBot)
│   │       ├── QuizGenerator.jsx # Quiz generation interface (with ChatBot)
│   │       ├── QuizTake.jsx      # Quiz taking interface (ChatBot disabled)
│   │       ├── QuizHistory.jsx   # Quiz history page
│   │       ├── Leaderboard.jsx   # Leaderboard page
│   │       └── Collaboration.jsx # Collaboration page
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── index.html
│
├── milestone_1/                  # Legacy Flask app files
│   ├── quize_generator.py        # Flask quiz generator
│   ├── task1.py
│   ├── task2.py
│   └── ...
│
├── venv/                         # Virtual environment (not in git)
│
├── .env                          # Environment variables (not in git)
├── .gitignore                    # Git ignore file
├── requirements.txt              # Python dependencies
├── README.md                     # This file
├── QUICKSTART.md                 # Quick start guide
└── quizzer.db                    # SQLite database (auto-created)
```

---

## Enhanced Quiz Generation

The quiz generation system uses an advanced AI prompt that ensures high-quality, academically correct questions.

### Quiz Generation Features

1. **Difficulty Levels**
   - Easy: Basic definitions & fundamental understanding (5 points)
   - Medium: Concept application & moderate reasoning (10 points)
   - Hard: Multi-concept integration, analysis, tricky logic (15 points)

2. **Collaboration Modes**
   - Individual: Standard quiz format
   - Collaborative: Includes analytical and scenario-based questions for group learning

3. **Quality Assurance**
   - Questions must be unique and non-repetitive
   - Avoids copying textbook definitions
   - Ensures clear, unambiguous wording
   - Validates academic correctness
   - Enforces semantic variation

4. **Question Format**
   - Minimum 4 options per MCQ
   - Support for multi-answer questions
   - Clear correct_answers array
   - Point-based scoring system
   - Structured JSON output

### AI Prompt Template

The system uses the following enhanced prompt structure:

```
Generate a high-quality quiz using the following inputs:
- Category: {category}
- Subcategory: {subcategory}
- Difficulty Level: {difficulty}
- Number of Questions: {num_questions}
- Question Type: MCQ Multi-answer
- Collaboration Mode: {collaboration_mode}

Rules:
1. Questions must be unique and non-repetitive
2. Avoid copying textbook definitions
3. Avoid ambiguous wording
4. Ensure academic correctness
5. Ensure semantic variation
6. Support multi-answer MCQs with minimum 4 options
7. Assign points based on difficulty (Easy: 5, Medium: 10, Hard: 15)
8. No explanations unless requested

Output Format: Valid JSON with quiz metadata and questions array
```

### Example Quiz Generation Request

```bash
curl -X POST "http://localhost:8000/api/quiz/generate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "category": "Programming",
    "subcategory": "Python",
    "num_questions": 5,
    "difficulty": "hard",
    "collaboration_mode": "collaborative"
  }'
```

---

## API Endpoints Summary

### FastAPI (Port 8000)

#### Root Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Root endpoint - API health check |
| GET | `/health` | Health check endpoint |
| GET | `/docs` | Interactive API documentation (Swagger UI) |
| GET | `/redoc` | Alternative API documentation (ReDoc) |

#### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user and get JWT token | No |
| GET | `/api/auth/me` | Get current authenticated user info | Yes |
| POST | `/api/auth/logout` | Logout user (blacklist token) | Yes |

#### Quiz Management (`/api/quiz`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/quiz/generate` | Generate AI-powered quiz | No |
| POST | `/api/quiz/take` | Submit quiz answers and get score | Yes |
| GET | `/api/quiz/history` | Get all generated quizzes | No |
| GET | `/api/quiz/{quiz_id}` | Get specific quiz by ID | No |

#### Leaderboard (`/api/leaderboard`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/leaderboard/` | Get full leaderboard with rankings | No |
| GET | `/api/leaderboard/user/{user_id}` | Get specific user's leaderboard entry | No |
| POST | `/api/leaderboard/update` | Update leaderboard after quiz completion | No |

#### Dashboard (`/api/dashboard`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/dashboard/` | Get dashboard API overview | Yes |
| GET | `/api/dashboard/stats` | Get user statistics (total quizzes, scores, etc.) | Yes |
| GET | `/api/dashboard/history` | Get user's quiz history with full results | Yes |
| GET | `/api/dashboard/leaderboard` | Get leaderboard with current user's rank | Yes |
| GET | `/api/dashboard/top-performers` | Get top performers (default: top 10) | No |

#### Collaboration (`/api/collaboration`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/collaboration/` | Get collaboration API overview | No |
| POST | `/api/collaboration/share/{quiz_id}` | Share a quiz and get share code/link | Yes |
| POST | `/api/collaboration/join/{share_code}` | Join a shared quiz using share code | Yes |
| POST | `/api/collaboration/leave/{quiz_id}` | Leave a collaborative quiz | Yes |
| GET | `/api/collaboration/shared` | Get all quizzes shared by user | Yes |
| DELETE | `/api/collaboration/{quiz_id}` | Delete a collaborative quiz | Yes |
| GET | `/api/collaboration/stats` | Get collaboration statistics | Yes |
| POST | `/api/collaboration/create` | Create a collaborative quiz | Yes |
| GET | `/api/collaboration/collaborators/{quiz_id}` | Get collaborators for a quiz | Yes |

#### Chatbot (`/api/chatbot`) - NEW
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/chatbot/hint` | Get hint for a quiz question | Yes |
| POST | `/api/chatbot/explain` | Get explanation of a concept | Yes |
| POST | `/api/chatbot/ask` | Ask general educational questions | Yes |
| GET | `/api/chatbot/health` | Chatbot service health check | No |

### Flask (Port 5000)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Quiz generator home page |
| POST | `/generate` | Generate quiz via web form |
| POST | `/submit` | Submit quiz answers via web form |

---

## Testing Backend Endpoints

You can test all endpoints using cURL, Postman, or the interactive API docs at http://localhost:8000/docs

### 1. Authentication Endpoints

#### Register a New User
```bash
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "phone_number": "1234567890",
    "email": "john.doe@example.com",
    "password": "SecurePass123!",
    "confirm_password": "SecurePass123!"
  }'
```

**Expected Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone_number": "1234567890"
  }
}
```

#### Login User
```bash
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123!"
  }'
```

**Expected Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    "phone_number": "1234567890"
  }
}
```

**Note:** Save the `access_token` for authenticated requests!

#### Get Current User Info
```bash
curl -X GET "http://localhost:8000/api/auth/me" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Logout User
```bash
curl -X POST "http://localhost:8000/api/auth/logout" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 2. Quiz Management Endpoints

#### Generate a Quiz
```bash
curl -X POST "http://localhost:8000/api/quiz/generate" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "Science",
    "subcategory": "Physics",
    "num_questions": 5,
    "difficulty": "medium",
    "collaboration_mode": "individual"
  }'
```

**Expected Response:**
```json
{
  "id": 1,
  "category": "Science",
  "subcategory": "Physics",
  "num_questions": 5,
  "quiz_title": "Science - Physics Quiz",
  "difficulty": "medium",
  "collaboration_mode": "individual",
  "questions": [
    {
      "id": 1,
      "question": "What is Newton's first law of motion?",
      "type": "MCQ",
      "options": {
        "a": "Force equals mass times acceleration",
        "b": "An object at rest stays at rest",
        "c": "Every action has an equal reaction",
        "d": "Energy cannot be created or destroyed"
      },
      "answer": ["b"],
      "points": 10
    }
  ],
  "created_at": "2026-03-30T10:30:00"
}
```

**Difficulty Levels:**
- `easy`: Basic definitions & fundamental understanding (5 points per question)
- `medium`: Concept application & moderate reasoning (10 points per question)
- `hard`: Multi-concept integration, analysis, tricky logic (15 points per question)

**Collaboration Modes:**
- `individual`: Standard quiz questions
- `collaborative`: Balanced mix with 20% analytical/scenario-based questions for deeper thinking

**Note:** Save the quiz `id` for taking the quiz!

#### Take a Quiz (Submit Answers)
```bash
curl -X POST "http://localhost:8000/api/quiz/take" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "quiz_id": 1,
    "answers": {
      "0": ["b"],
      "1": ["a", "c"],
      "2": ["d"],
      "3": ["a"],
      "4": ["b"]
    }
  }'
```

**Expected Response:**
```json
{
  "score": 4,
  "total": 5,
  "percentage": 80.0,
  "results": [
    {
      "question": "What is Newton's first law of motion?",
      "user_answer": "b - An object at rest stays at rest",
      "correct_answer": "b - An object at rest stays at rest",
      "is_correct": true
    }
  ]
}
```

#### Get All Quizzes (History)
```bash
curl -X GET "http://localhost:8000/api/quiz/history"
```

#### Get Specific Quiz by ID
```bash
curl -X GET "http://localhost:8000/api/quiz/1"
```

---

### 3. Leaderboard Endpoints

#### Get Full Leaderboard
```bash
curl -X GET "http://localhost:8000/api/leaderboard/"
```

**Expected Response:**
```json
{
  "entries": [
    {
      "rank": 1,
      "user_name": "John Doe",
      "total_score": 45,
      "total_quizzes": 10,
      "average_score": 4.5
    },
    {
      "rank": 2,
      "user_name": "Jane Smith",
      "total_score": 38,
      "total_quizzes": 8,
      "average_score": 4.75
    }
  ],
  "total_users": 2
}
```

#### Get User's Leaderboard Entry
```bash
curl -X GET "http://localhost:8000/api/leaderboard/user/1"
```

#### Update Leaderboard (Auto-called after quiz submission)
```bash
curl -X POST "http://localhost:8000/api/leaderboard/update" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "user_name": "John Doe",
    "score": 4,
    "total_questions": 5
  }'
```

---

### 4. Dashboard Endpoints

#### Get Dashboard Overview
```bash
curl -X GET "http://localhost:8000/api/dashboard/" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Get User Statistics
```bash
curl -X GET "http://localhost:8000/api/dashboard/stats" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Expected Response:**
```json
{
  "user_id": 1,
  "username": "John Doe",
  "email": "john.doe@example.com",
  "total_quizzes": 10,
  "total_score": 45,
  "average_score": 4.5,
  "best_score": 5,
  "categories": {
    "Science": 5,
    "History": 3,
    "Math": 2
  }
}
```

#### Get User's Quiz History
```bash
curl -X GET "http://localhost:8000/api/dashboard/history?skip=0&limit=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Get Leaderboard with User Rank
```bash
curl -X GET "http://localhost:8000/api/dashboard/leaderboard" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Expected Response:**
```json
{
  "user_rank": 1,
  "user_entry": {
    "rank": 1,
    "user_name": "John Doe",
    "total_score": 45,
    "total_quizzes": 10,
    "average_score": 4.5
  },
  "leaderboard": [...],
  "total_users": 10
}
```

#### Get Top Performers
```bash
curl -X GET "http://localhost:8000/api/dashboard/top-performers?limit=10"
```

---

### 5. Collaboration Endpoints

#### Get Collaboration Overview
```bash
curl -X GET "http://localhost:8000/api/collaboration/"
```

#### Share a Quiz
```bash
curl -X POST "http://localhost:8000/api/collaboration/share/1" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Expected Response:**
```json
{
  "message": "Quiz shared successfully",
  "quiz_id": 1,
  "share_code": "quiz_1_1",
  "share_link": "http://localhost:3000/join/quiz_1_1",
  "instructions": "Share this code/link with the specific user you want to collaborate with"
}
```

#### Join a Shared Quiz
```bash
curl -X POST "http://localhost:8000/api/collaboration/join/quiz_1_1" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Create Collaborative Quiz
```bash
curl -X POST "http://localhost:8000/api/collaboration/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "category": "History",
    "subcategory": "World War II",
    "num_questions": 5
  }'
```

#### Get Shared Quizzes
```bash
curl -X GET "http://localhost:8000/api/collaboration/shared" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Get Collaborators for a Quiz
```bash
curl -X GET "http://localhost:8000/api/collaboration/collaborators/1" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Leave a Collaborative Quiz
```bash
curl -X POST "http://localhost:8000/api/collaboration/leave/1" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Delete a Quiz
```bash
curl -X DELETE "http://localhost:8000/api/collaboration/1" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Get Collaboration Statistics
```bash
curl -X GET "http://localhost:8000/api/collaboration/stats" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 6. Chatbot Endpoints (NEW)

#### Get Hint for a Question
```bash
curl -X POST "http://localhost:8000/api/chatbot/hint" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "question": "What is photosynthesis?",
    "options": {
      "a": "Breaking down glucose",
      "b": "Converting light to chemical energy",
      "c": "Cellular respiration",
      "d": "Protein synthesis"
    }
  }'
```

**Expected Response:**
```json
{
  "response": "Think about what happens when plants are exposed to sunlight. Consider the role of chlorophyll and how plants create their own food.",
  "type": "hint"
}
```

#### Get Concept Explanation
```bash
curl -X POST "http://localhost:8000/api/chatbot/explain" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "topic": "Recursion in Programming"
  }'
```

**Expected Response:**
```json
{
  "response": "Recursion is when a function calls itself to solve smaller versions of the same problem. For example, calculating factorial: 5! = 5 × 4!. It's elegant but uses more memory than iteration.",
  "type": "explanation"
}
```

#### Ask General Question
```bash
curl -X POST "http://localhost:8000/api/chatbot/ask" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "user_message": "What is the difference between arrays and linked lists?"
  }'
```

**Expected Response:**
```json
{
  "response": "Arrays store elements in contiguous memory (fast random access), while linked lists use pointers (flexible size). Arrays are faster for random access, linked lists are better for frequent insertions.",
  "type": "general"
}
```

#### Chatbot Health Check
```bash
curl -X GET "http://localhost:8000/api/chatbot/health"
```

**Expected Response:**
```json
{
  "status": "healthy",
  "service": "chatbot"
}
```

---

### 7. Health Check Endpoints

#### Root Endpoint
```bash
curl -X GET "http://localhost:8000/"
```

**Expected Response:**
```json
{
  "message": "Welcome to Quizzer API",
  "version": "1.0.0",
  "status": "active",
  "docs": "/docs"
}
```

#### Health Check
```bash
curl -X GET "http://localhost:8000/health"
```

**Expected Response:**
```json
{
  "status": "healthy",
  "database": "connected"
}
```

---

### Testing Workflow Example

Here's a complete workflow to test the entire system:

```bash
# 1. Check API health
curl -X GET "http://localhost:8000/health"

# 2. Register a new user
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "phone_number": "9876543210",
    "email": "test@example.com",
    "password": "Test123!",
    "confirm_password": "Test123!"
  }'

# 3. Login and get token
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }'

# Save the access_token from response
TOKEN="YOUR_ACCESS_TOKEN_HERE"

# 4. Generate a quiz
curl -X POST "http://localhost:8000/api/quiz/generate" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "Science",
    "subcategory": "Biology",
    "num_questions": 3
  }'

# Save the quiz id from response
QUIZ_ID=1

# 5. Take the quiz
curl -X POST "http://localhost:8000/api/quiz/take" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "quiz_id": '$QUIZ_ID',
    "answers": {
      "0": ["a"],
      "1": ["b"],
      "2": ["c"]
    }
  }'

# 6. Check your stats
curl -X GET "http://localhost:8000/api/dashboard/stats" \
  -H "Authorization: Bearer $TOKEN"

# 7. View leaderboard
curl -X GET "http://localhost:8000/api/leaderboard/"

# 8. Get your quiz history
curl -X GET "http://localhost:8000/api/dashboard/history" \
  -H "Authorization: Bearer $TOKEN"
```

---

### Using Postman

1. Import the `Quizzer_API.postman_collection.json` file (if available)
2. Set up an environment variable for `base_url`: `http://localhost:8000`
3. Set up an environment variable for `token` after login
4. Use `{{base_url}}` and `{{token}}` in your requests

### Using Interactive API Docs

Visit http://localhost:8000/docs for Swagger UI where you can:
- View all endpoints with detailed schemas
- Test endpoints directly in the browser
- See request/response examples
- Authorize with JWT token using the "Authorize" button

---

## AI Chatbot Assistant (NEW)

The application now includes an intelligent AI-powered chatbot that helps students learn and understand concepts.

### Features

**Smart Hint Generation**
- Get hints for quiz questions without revealing answers
- Guides students toward correct answers through conceptual guidance
- Helps students think critically about problems

**Concept Explanations**
- Request explanations of topics and concepts
- Provides clear definitions with real-world examples
- Helps students understand underlying principles

**General Q&A**
- Ask any educational question
- Get concise, helpful responses
- Learn at your own pace

**Quiz Integrity Protection**
- Chatbot is **disabled during quiz-taking**
- Prevents cheating and maintains fair assessment
- Clear visual indication when disabled

### How to Use

1. **Access the Chatbot** - Click the 💬 button in the bottom-right corner
2. **Ask Questions** - Type your question in the message box
3. **Get Responses** - Receive instant AI-powered answers
4. **Continue Learning** - Ask follow-up questions to deepen understanding

### Where It's Available

✅ **Profile Page** - Fully enabled
✅ **Quiz Generator Page** - Fully enabled
✅ **Quiz History Page** - Fully enabled
✅ **Leaderboard Page** - Fully enabled
❌ **Quiz Taking Page** - Disabled (grayed out with warning)

### Example Conversations

**Getting a Hint:**
```
You: I'm stuck on this question about Newton's laws
Bot: Think about what happens to an object when no forces act on it. 
     Consider everyday examples like a ball rolling on a smooth surface.
```

**Learning a Concept:**
```
You: Explain what recursion is
Bot: Recursion is when a function calls itself to solve smaller versions 
     of the same problem. For example, calculating factorial: 5! = 5 × 4!
```

**General Questions:**
```
You: What's the difference between arrays and linked lists?
Bot: Arrays store elements in contiguous memory (fast access), while 
     linked lists use pointers (flexible size). Arrays are faster for 
     random access, linked lists are better for frequent insertions.
```

### Technical Details

**Backend:**
- Uses LangChain for AI orchestration
- Powered by OpenAI GPT-3.5-turbo
- JWT authentication required
- Pydantic validation for all inputs

**Frontend:**
- Floating chat button interface
- Message history display
- Real-time responses
- Loading indicators
- Responsive design
- Glassmorphism styling

**Security:**
- All endpoints require JWT authentication
- Input validation on all requests
- Error handling and logging
- Rate limiting ready

---

## Common Issues & Solutions

### Port Already in Use
```bash
# Use a different port for FastAPI
venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8001

# Use a different port for Vite
cd frontend
npm run dev -- --port 3001
```

### Module Not Found
```bash
pip install --upgrade pip
pip install -r requirements.txt --force-reinstall

# For frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Database Locked Error
- Close any database browser tools
- Delete `quizzer.db` and restart both servers

### Frontend Not Connecting to Backend
- Ensure backend is running on http://localhost:8000
- Check CORS configuration in FastAPI
- Verify API endpoints in frontend match backend

---

## Next Steps

1. Test all endpoints with Postman or cURL
2. Review the code structure
3. Customize quiz generation prompts
4. Add more categories and subcategories
5. Implement user quiz history
6. Add scoring and leaderboards

---

## Contributing
Please follow the existing code structure and add tests for new features.

## License
MIT License

---

## Quick Reference

### Start FastAPI Server
```bash
venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

### Start Flask Quiz Generator
```bash
venv\Scripts\python.exe milestone_1\quize_generator.py
```

### Start React Frontend
```bash
cd frontend
npm run dev
```

### Access API Docs
- http://localhost:8000/docs

### Access Flask Quiz Generator
- http://localhost:5000

### Deactivate Virtual Environment
```bash
deactivate
```
