# Quizzer Frontend - Complete Guide

## Overview
The frontend has been completely rebuilt with all backend endpoints integrated, following the task6.py theme with a beautiful gradient design.

## Features Implemented

### 1. Authentication System
- **Login Page** (`/login`) - Beautiful gradient background with glassmorphism
- **Register Page** (`/register`) - Full registration form with validation
- JWT token-based authentication
- Auto-redirect to dashboard after login

### 2. Dashboard (`/dashboard`)
- User statistics overview (total quizzes, scores, average, best score)
- Recent quiz history (last 5 quizzes)
- Top performers leaderboard preview
- Quiz categories breakdown
- Quick action cards for navigation

### 3. Profile Page (`/profile`)
- User information display
- Complete statistics
- Quiz categories breakdown
- Account actions (logout)

### 4. Quiz Generator (`/quiz/generate`)
- AI-powered quiz generation
- Category and subcategory selection
- Customizable number of questions (1-10)
- Real-time quiz preview with answers
- Beautiful card-based layout

### 5. Quiz Taking (`/quiz/:quizId`)
- Interactive quiz interface
- Checkbox selection for multiple answers
- Visual feedback on selected options
- Submit and view results
- Detailed results page with correct/incorrect indicators

### 6. Quiz History (`/quiz/history`)
- Complete list of all generated quizzes
- Score and percentage display
- Date and category information
- Empty state with call-to-action

### 7. Leaderboard (`/leaderboard`)
- Real-time rankings
- User statistics (total score, quizzes, average)
- Medal indicators for top 3 performers
- Sortable table view

### 8. Collaboration (`/collaboration`)
- Share quizzes with share codes
- Join shared quizzes
- View shared quizzes list
- Collaboration statistics
- Delete shared quizzes
- Take shared quizzes

## Design Theme

### Colors & Gradients
- **Primary Gradient**: Blue → Purple → Pink
- **Background**: Dark slate with purple tones
- **Glass Effect**: Semi-transparent cards with backdrop blur
- **Floating Elements**: Animated gradient orbs in background

### Components
- **Glass Cards**: `glass-card-component` class
- **Gradient Buttons**: `gradient-btn` class
- **Input Fields**: `input-glass` class with focus effects
- **Gradient Text**: `gradient-text` class for headings

### Animations
- **Fade In**: Smooth entrance animations
- **Scale In**: Card entrance effects
- **Float**: Continuous floating animation for background elements
- **Hover Effects**: Smooth transitions on interactive elements

## File Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── Login.jsx           # Login page
│   │   ├── Register.jsx        # Registration page
│   │   ├── Dashboard.jsx       # Main dashboard
│   │   ├── Profile.jsx         # User profile
│   │   ├── QuizGenerator.jsx   # Quiz generation
│   │   ├── QuizTake.jsx        # Quiz taking interface
│   │   ├── QuizHistory.jsx     # Quiz history
│   │   ├── Leaderboard.jsx     # Leaderboard
│   │   └── Collaboration.jsx   # Collaboration features
│   ├── App.jsx                 # Main app with routing
│   ├── main.jsx                # React entry point
│   └── main.css                # Tailwind + custom styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## API Integration

All endpoints are fully integrated:

### Authentication
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login
- GET `/api/auth/me` - Get current user
- POST `/api/auth/logout` - Logout user

### Quiz Management
- POST `/api/quiz/generate` - Generate quiz
- POST `/api/quiz/take` - Submit quiz answers
- GET `/api/quiz/history` - Get all quizzes
- GET `/api/quiz/:id` - Get specific quiz

### Dashboard
- GET `/api/dashboard/stats` - User statistics
- GET `/api/dashboard/history` - Quiz history with results
- GET `/api/dashboard/leaderboard` - Leaderboard with user rank
- GET `/api/dashboard/top-performers` - Top performers

### Leaderboard
- GET `/api/leaderboard/` - Full leaderboard
- GET `/api/leaderboard/user/:id` - User leaderboard entry

### Collaboration
- POST `/api/collaboration/share/:id` - Share quiz
- POST `/api/collaboration/join/:code` - Join shared quiz
- GET `/api/collaboration/shared` - Get shared quizzes
- DELETE `/api/collaboration/:id` - Delete quiz
- GET `/api/collaboration/stats` - Collaboration stats

## Running the Application

### Prerequisites
```bash
# Install dependencies
cd frontend
npm install
```

### Development
```bash
# Start development server
npm run dev

# Access at http://localhost:3000
```

### Build for Production
```bash
# Build optimized production bundle
npm run build

# Preview production build
npm run preview
```

## Environment Configuration

The frontend connects to the backend at `http://localhost:8000` by default.

To change the API URL, update the axios calls in each component or create an environment variable.

## Features Highlights

### 1. Responsive Design
- Mobile-friendly layout
- Adaptive grid systems
- Touch-friendly interactions

### 2. User Experience
- Smooth animations and transitions
- Loading states for all async operations
- Error handling with user-friendly messages
- Success notifications
- Empty states with call-to-actions

### 3. Navigation
- Sticky navigation bar
- Active route highlighting
- Quick access to all features
- Logout functionality

### 4. Dark Mode Support
- Dark theme by default
- Toggle button in navigation
- Persistent preference in localStorage

## Testing the Application

### 1. Register a New User
1. Go to http://localhost:3000/register
2. Fill in all fields
3. Submit to create account
4. Auto-redirected to dashboard

### 2. Generate a Quiz
1. Navigate to "Generate Quiz"
2. Select category and subcategory
3. Choose number of questions
4. Click "Generate Quiz"
5. View generated questions with answers

### 3. Take a Quiz
1. Go to Quiz History
2. Click on any quiz
3. Select answers using checkboxes
4. Submit to see results

### 4. View Leaderboard
1. Navigate to "Leaderboard"
2. See rankings and statistics
3. Find your position

### 5. Collaborate
1. Go to "Collaboration"
2. Share a quiz to get share code
3. Share code with others
4. Join quizzes using share codes

## Troubleshooting

### Frontend not loading
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### API connection errors
- Ensure backend is running on port 8000
- Check CORS configuration in FastAPI
- Verify API endpoints match backend routes

### Styling issues
```bash
# Rebuild Tailwind CSS
npm run dev
```

### Authentication issues
- Clear localStorage: `localStorage.clear()`
- Re-login to get fresh token
- Check token expiration in backend

## Next Steps

### Potential Enhancements
1. Add real-time collaboration with WebSockets
2. Implement quiz timer functionality
3. Add quiz difficulty levels
4. Create quiz categories management
5. Add user avatars and profiles
6. Implement social sharing features
7. Add quiz analytics and insights
8. Create mobile app version

## Support

For issues or questions:
1. Check the README.md for backend setup
2. Review API documentation at http://localhost:8000/docs
3. Check browser console for errors
4. Verify backend is running and accessible

## Credits

Design inspired by task6.py Flask application with modern React implementation.
