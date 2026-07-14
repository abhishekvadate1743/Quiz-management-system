import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import FirebaseLogin from '../components/FirebaseLogin'

function Register({ onLogin, darkMode }) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
    email: '',
    password: '',
    confirm_password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showFirebaseRegister, setShowFirebaseRegister] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match')
      return
    }
    
    setLoading(true)
    try {
      const response = await axios.post('http://localhost:8000/api/auth/register', formData)
      // Auto-login after registration
      const loginResponse = await axios.post('http://localhost:8000/api/auth/login', {
        email: formData.email,
        password: formData.password
      })
      onLogin(loginResponse.data.access_token, loginResponse.data.user)
      navigate('/profile')
    } catch (err) {
      const detail = err.response?.data?.detail
      if (Array.isArray(detail)) {
        setError(detail.map(e => e.msg || String(e)).join(', '))
      } else if (typeof detail === 'string') {
        setError(detail)
      } else {
        setError('Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Floating background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-float" />
        <div className="absolute top-1/2 right-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }} />
      </div>
      
      <div className="w-full max-w-md relative z-10 animate-fade-in">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-extrabold mb-3 tracking-tight">
            <span className="gradient-text">Quizzer</span>
          </h1>
          <p className="text-slate-300 text-lg font-medium">Create your account to get started</p>
        </div>
        
        <form onSubmit={handleSubmit} className="glass-card-component p-8 animate-scale-in">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-300">First Name</label>
                <input 
                  type="text" 
                  name="first_name"
                  value={formData.first_name} 
                  onChange={handleChange} 
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:bg-white/10 transition font-medium" 
                  placeholder="John" 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-300">Last Name</label>
                <input 
                  type="text" 
                  name="last_name"
                  value={formData.last_name} 
                  onChange={handleChange} 
                  className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:bg-white/10 transition font-medium" 
                  placeholder="Doe" 
                  required 
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-300">Phone Number</label>
              <input 
                type="tel" 
                name="phone_number"
                value={formData.phone_number} 
                onChange={handleChange} 
                className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:bg-white/10 transition font-medium" 
                placeholder="1234567890" 
                required 
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-300">Email Address</label>
              <input 
                type="email" 
                name="email"
                value={formData.email} 
                onChange={handleChange} 
                className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:bg-white/10 transition font-medium" 
                placeholder="john@example.com" 
                required 
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-300">Password</label>
              <input 
                type="password" 
                name="password"
                value={formData.password} 
                onChange={handleChange} 
                className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:bg-white/10 transition font-medium" 
                placeholder="Enter password" 
                required 
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-2 text-slate-300">Confirm Password</label>
              <input 
                type="password" 
                name="confirm_password"
                value={formData.confirm_password} 
                onChange={handleChange} 
                className="input-glass w-full px-4 py-3 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:bg-white/10 transition font-medium" 
                placeholder="Confirm password" 
                required 
              />
            </div>
            
            {error && (
              <div className="p-4 rounded-xl transition-colors duration-300 bg-red-500/20 text-red-200 border border-red-500/30">
                {error}
              </div>
            )}
            
            <button 
              type="submit" 
              disabled={loading} 
              className="gradient-btn w-full py-3 px-4 rounded-xl font-semibold text-white transition-all duration-300 transform hover:scale-105 disabled:bg-slate-700 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
            
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-transparent text-slate-400">Or sign up with</span>
              </div>
            </div>
            
            <FirebaseLogin />
          </div>
        </form>
        
        <div className="mt-8 text-center">
          <p className="text-slate-300 font-medium">
            Already have an account?{' '}
            <a href="/login" className="text-blue-400 hover:text-blue-300 font-semibold hover:underline transition">
              Sign In
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
