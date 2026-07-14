import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

function Collaboration({ token }) {
  const navigate = useNavigate()
  const [sharedQuizzes, setSharedQuizzes] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [joinId, setJoinId] = useState('')
  const [message, setMessage] = useState('')
  const [joining, setJoining] = useState(false)
  const [copiedId, setCopiedId] = useState(null)

  useEffect(() => {
    fetchData()
  }, [token])

  const fetchData = async () => {
    try {
      const [sharedRes, statsRes] = await Promise.all([
        axios.get('http://localhost:8000/api/collaboration/shared', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:8000/api/collaboration/stats', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])
      setSharedQuizzes(sharedRes.data.shared_quizzes || [])
      setStats(statsRes.data)
      setLoading(false)
    } catch (err) {
      setError('Failed to load collaboration data')
      setLoading(false)
    }
  }

  const handleJoin = async (e) => {
    e.preventDefault()
    if (!joinId.trim()) return
    setJoining(true)
    setError('')
    try {
      const quizId = parseInt(joinId.trim())
      if (isNaN(quizId)) {
        setError('Please enter a valid numeric Quiz ID')
        setJoining(false)
        return
      }
      // Verify quiz exists
      const res = await axios.get(`http://localhost:8000/api/quiz/${quizId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.data) {
        setMessage(`✅ Quiz found! Redirecting to "${res.data.category} - ${res.data.subcategory}"...`)
        setTimeout(() => {
          navigate(`/quiz/${quizId}`)
        }, 1500)
      }
    } catch (err) {
      setError('❌ Quiz not found. Please check the Quiz ID and try again.')
    } finally {
      setJoining(false)
      setJoinId('')
    }
  }

  const handleCopy = (id) => {
    navigator.clipboard.writeText(String(id))
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleDelete = async (quizId) => {
    if (!confirm('Are you sure you want to delete this collaborative quiz?')) return
    try {
      await axios.delete(`http://localhost:8000/api/collaboration/${quizId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setMessage('🗑️ Quiz deleted successfully')
      fetchData()
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setError('Failed to delete quiz')
      setTimeout(() => setError(''), 3000)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block p-6 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 mb-4 animate-pulse">
            <span className="text-5xl">🤝</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Loading collaboration data...</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8 w-full">
      <div className="w-full max-w-full">

        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 gradient-text tracking-tight flex items-center justify-center gap-3">
            <span>🤝</span> Collaboration Hub
          </h1>
          <p className="text-slate-300 text-lg">Share and take collaborative quizzes with others</p>
        </div>

        {/* Alerts */}
        {message && (
          <div className="mb-6 p-4 rounded-xl bg-green-500/20 text-green-200 border border-green-500/30 animate-fade-in flex items-center gap-2">
            <span className="text-xl">✅</span> {message}
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/20 text-red-200 border border-red-500/30 animate-fade-in flex items-center gap-2">
            <span className="text-xl">⚠️</span> {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { label: 'My Collaborative Quizzes', value: stats?.shared_quizzes || 0, icon: '📤', color: 'text-blue-400' },
            { label: 'Total Collaborative Quizzes', value: stats?.joined_quizzes || 0, icon: '🌐', color: 'text-green-400' },
            { label: 'Collaborators', value: stats?.total_collaborators || 0, icon: '👥', color: 'text-purple-400' }
          ].map((s, i) => (
            <div key={i} className="glass-card-component p-6 text-center animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="text-4xl mb-3">{s.icon}</div>
              <div className={`text-4xl font-bold mb-2 ${s.color}`}>{s.value}</div>
              <div className="text-slate-400 text-sm">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Join a Quiz by ID */}
          <div className="glass-card-component animate-fade-in">
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <span>🔗</span> Join a Collaborative Quiz
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Enter the Quiz ID shared by your collaborator to take the same quiz
            </p>
            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-300 flex items-center gap-2">
                  <span>🔢</span> Quiz ID
                </label>
                <input
                  type="number"
                  value={joinId}
                  onChange={(e) => setJoinId(e.target.value)}
                  placeholder="Enter Quiz ID (e.g. 42)"
                  className="input-glass w-full px-5 py-4 rounded-xl text-white font-mono text-xl font-bold focus:ring-2 focus:ring-purple-500 transition text-center tracking-widest"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={joining || !joinId.trim()}
                className="gradient-btn w-full py-4 rounded-xl font-semibold text-white text-lg disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {joining ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Joining...
                  </>
                ) : (
                  <><span>🚀</span> Join Quiz</>
                )}
              </button>
            </form>

            <div className="mt-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
              <h4 className="text-sm font-bold text-blue-300 mb-2 flex items-center gap-2">
                <span>💡</span> How it works
              </h4>
              <ol className="text-slate-400 text-sm space-y-1 list-decimal list-inside">
                <li>Generate a quiz with <strong className="text-white">Collaborative</strong> mode</li>
                <li>Copy the Quiz ID shown after generation</li>
                <li>Share the ID with your collaborators</li>
                <li>They enter the ID here to take the same quiz</li>
              </ol>
            </div>
          </div>

          {/* My Collaborative Quizzes */}
          <div className="glass-card-component animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span>📤</span> My Collaborative Quizzes
              </h2>
              <button
                onClick={() => navigate('/quiz/generate')}
                className="gradient-btn px-4 py-2 rounded-lg font-semibold text-white text-sm"
              >
                + New
              </button>
            </div>

            {sharedQuizzes.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-7xl mb-4">📭</div>
                <h3 className="text-xl font-bold text-white mb-2">No Collaborative Quizzes Yet</h3>
                <p className="text-slate-400 mb-6 text-sm">
                  Generate a quiz with <strong className="text-purple-300">Collaborative</strong> mode to see it here
                </p>
                <button
                  onClick={() => navigate('/quiz/generate')}
                  className="gradient-btn px-6 py-3 rounded-xl font-semibold text-white"
                >
                  ✨ Generate Collaborative Quiz
                </button>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                {sharedQuizzes.map((quiz, i) => (
                  <div key={quiz.id} className="p-5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-500/30 transition-all animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white mb-1">
                          {quiz.category} — {quiz.subcategory}
                        </h3>
                        <p className="text-slate-400 text-sm mb-3">
                          📝 {quiz.num_questions} questions • 📅 {new Date(quiz.created_at).toLocaleDateString()}
                        </p>

                        {/* Quiz ID Badge */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400">Quiz ID:</span>
                          <span className="px-3 py-1 rounded-lg bg-purple-500/20 border border-purple-500/40 font-mono font-bold text-purple-300 text-lg tracking-widest">
                            {quiz.id}
                          </span>
                          <button
                            onClick={() => handleCopy(quiz.id)}
                            className="px-3 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-300 text-xs font-semibold transition"
                          >
                            {copiedId === quiz.id ? '✅ Copied!' : '📋 Copy'}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => navigate(`/quiz/${quiz.id}`)}
                          className="px-4 py-2 rounded-lg bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 text-green-300 font-semibold text-sm transition"
                        >
                          ▶ Take
                        </button>
                        <button
                          onClick={() => handleDelete(quiz.id)}
                          className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-300 font-semibold text-sm transition"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Collaboration
