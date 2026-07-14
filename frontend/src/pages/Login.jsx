import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import FirebaseLogin from '../components/FirebaseLogin'

function Login({ onLogin, darkMode }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showFirebaseLogin, setShowFirebaseLogin] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await axios.post('http://localhost:8000/api/auth/login', { email, password })
      onLogin(response.data.access_token, response.data.user)
      navigate('/profile')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Floating emojis */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {['🎯', '📚', '🏆', '✨', '🚀', '💡', '🎓', '⭐'].map((emoji, i) => (
          <div
            key={i}
            className="absolute text-6xl opacity-20 floating-emoji"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${4 + Math.random() * 2}s`
            }}
          >
            {emoji}
          </div>
        ))}
      </div>
      
      {/* Floating background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-float" />
        <div className="absolute top-1/2 right-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />
      </div>
      
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-10 bounce-in">
          <div className="inline-block mb-4">
            <span className="text-8xl animate-bounce inline-block">🎯</span>
          </div>
          <h1 className="text-6xl font-extrabold mb-3 tracking-tight">
            <span className="gradient-text">Quizzer</span>
          </h1>
          <p className="text-slate-300 text-lg font-medium flex items-center justify-center gap-2">
            <span>👋</span> Welcome back! Sign in to your account
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="glass-card-component p-8 scale-in pulse-glow">
          <div className="space-y-6">
            <div className="slide-in-left">
              <label className="block text-sm font-semibold mb-2 text-slate-300 flex items-center gap-2">
                <span>📧</span> Email Address
              </label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                className="input-glass w-full px-6 py-4 rounded-xl focus:ring-2 focus:ring-blue-500 transition font-medium text-lg"
                placeholder="your@email.com"
                required
              />
            </div>
            
            <div className="slide-in-right">
              <label className="block text-sm font-semibold mb-2 text-slate-300 flex items-center gap-2">
                <span>🔒</span> Password
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-glass w-full px-6 py-4 rounded-xl focus:ring-2 focus:ring-blue-500 transition font-medium text-lg pr-12"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl hover:scale-110 transition"
                >
                  {showPassword ? '👁️' : '🙈'}
                </button>
              </div>
            </div>
            
            {error && (
              <div className="p-4 rounded-xl bg-red-500/20 text-red-200 border border-red-500/30 animate-fade-in flex items-center gap-2">
                <span className="text-2xl">⚠️</span>
                <span>{error}</span>
              </div>
            )}
            
            <button 
              type="submit" 
              disabled={loading}
              className="gradient-btn w-full py-5 rounded-xl font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed text-lg shadow-lg hover:shadow-blue-500/50 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>🚀</span>
                  <span>Sign In</span>
                </>
              )}
            </button>
            
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-transparent text-slate-400">Or continue with</span>
              </div>
            </div>
            
            <FirebaseLogin onLogin={onLogin} />
          </div>
          
          <div className="mt-8 text-center slide-in-up">
            <p className="text-slate-400 flex items-center justify-center gap-2">
              <span>🆕</span>
              Don't have an account?
              <button 
                type="button"
                onClick={() => navigate('/register')}
                className="text-blue-400 hover:text-blue-300 font-semibold transition hover:underline"
              >
                Sign up here
              </button>
            </p>
          </div>
        </form>
        
        <div className="mt-8 text-center text-slate-500 text-sm animate-fade-in-delay">
          <p className="flex items-center justify-center gap-2">
            <span>✨</span>
            Powered by AI • Made with <span className="text-red-400 animate-pulse">❤️</span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
