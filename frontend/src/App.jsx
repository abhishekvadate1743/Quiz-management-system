import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import axios from 'axios'
import ParticleBackground from './components/ParticleBackground'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Collaboration from './pages/Collaboration'
import QuizGenerator from './pages/QuizGenerator'
import QuizHistory from './pages/QuizHistory'
import Leaderboard from './pages/Leaderboard'
import QuizTake from './pages/QuizTake'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'))
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved !== null ? JSON.parse(saved) : true
  })

  // Validate token on startup — clear if invalid
  useEffect(() => {
    if (token) {
      axios.get('http://localhost:8000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {
        // Token is invalid/expired — force logout
        setToken(null)
        setUser({})
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      })
    }
  }, [])

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark')
      document.body.classList.remove('light')
    } else {
      document.body.classList.add('light')
      document.body.classList.remove('dark')
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
  }, [darkMode])

  const handleLogin = (newToken, newUser) => {
    setToken(newToken)
    setUser(newUser)
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
  }

  const handleLogout = () => {
    setToken(null)
    setUser({})
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    axios.post('http://localhost:8000/api/auth/logout', {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).catch(console.error)
  }

  if (!token) {
    return (
      <BrowserRouter>
        <ParticleBackground />
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} darkMode={darkMode} />} />
          <Route path="/register" element={<Register onLogin={handleLogin} darkMode={darkMode} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    )
  }

  return (
    <BrowserRouter>
      <ParticleBackground />
      <div className="min-h-screen bg-transparent transition-colors duration-300 relative z-10">
        <nav className="glass-card sticky top-0 z-50 shadow-xl transition-all duration-300 backdrop-blur-xl rounded-none">
          <div className="w-full px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-8">
                <span className="text-2xl font-bold gradient-text tracking-tight flex items-center gap-2">
                  <span className="text-3xl animate-bounce">🎯</span>
                  Quizzer
                </span>
                <div className="hidden md:flex gap-2">
                  <a href="/profile" className="px-4 py-2 rounded-lg text-slate-300 hover:bg-white/5 hover:text-white transition font-medium flex items-center gap-2">
                    <span>👤</span> Profile
                  </a>
                  <a href="/quiz/generate" className="px-4 py-2 rounded-lg text-slate-300 hover:bg-white/5 hover:text-white transition font-medium flex items-center gap-2">
                    <span>✨</span> Generate Quiz
                  </a>
                  <a href="/quiz/history" className="px-4 py-2 rounded-lg text-slate-300 hover:bg-white/5 hover:text-white transition font-medium flex items-center gap-2">
                    <span>📚</span> History
                  </a>
                  <a href="/leaderboard" className="px-4 py-2 rounded-lg text-slate-300 hover:bg-white/5 hover:text-white transition font-medium flex items-center gap-2">
                    <span>🏆</span> Leaderboard
                  </a>
                  <a href="/collaboration" className="px-4 py-2 rounded-lg text-slate-300 hover:bg-white/5 hover:text-white transition font-medium flex items-center gap-2">
                    <span>🤝</span> Collaboration
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setDarkMode(!darkMode)} className="glass-btn p-2 rounded-lg text-slate-300 hover:text-white transition-colors duration-300" title="Toggle Dark Mode">
                  {darkMode ? (
                    <span className="text-2xl">🌙</span>
                  ) : (
                    <span className="text-2xl">☀️</span>
                  )}
                </button>
                <button onClick={handleLogout} className="gradient-btn px-5 py-2 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 transform hover:scale-105 font-medium flex items-center gap-2">
                  <span>🚪</span> Logout
                </button>
              </div>
            </div>
          </div>
        </nav>
        
        <main className="w-full">
          <Routes>
            <Route path="/profile" element={<Profile token={token} user={user} onLogout={handleLogout} />} />
            <Route path="/collaboration" element={<Collaboration token={token} />} />
            <Route path="/quiz/generate" element={<QuizGenerator token={token} />} />
            <Route path="/quiz/history" element={<QuizHistory token={token} />} />
            <Route path="/quiz/:quizId" element={<QuizTake token={token} />} />
            <Route path="/leaderboard" element={<Leaderboard token={token} />} />
            <Route path="/" element={<Navigate to="/profile" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
