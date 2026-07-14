import { useState, useEffect } from 'react'
import axios from 'axios'
import ChatBot from '../components/ChatBot'
import ProfileEdit from '../components/ProfileEdit'

function Profile({ token, user, onLogout }) {
  const [stats, setStats] = useState(null)
  const [history, setHistory] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showEditModal, setShowEditModal] = useState(false)
  const [updatedUser, setUpdatedUser] = useState(user)

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [statsRes, historyRes, leaderboardRes] = await Promise.all([
          axios.get('http://localhost:8000/api/dashboard/stats', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('http://localhost:8000/api/dashboard/history?limit=5', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('http://localhost:8000/api/dashboard/leaderboard', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ])
        
        setStats(statsRes.data)
        setHistory(historyRes.data.history || [])
        setLeaderboard(leaderboardRes.data.leaderboard?.slice(0, 5) || [])
        setLoading(false)
      } catch (err) {
        setError('Failed to load profile data')
        setLoading(false)
      }
    }

    if (token) {
      fetchProfileData()
    }
  }, [token])

  const handleSaveUser = (updatedUser) => {
    setUpdatedUser(updatedUser)
    // Update localStorage as well
    localStorage.setItem('user', JSON.stringify(updatedUser))
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading profile...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8 w-full">
      <ChatBot token={token} isDisabled={false} />
      <div className="w-full max-w-full">
        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-5xl font-bold mb-3 gradient-text tracking-tight">Your Profile</h1>
          <p className="text-slate-300 text-lg font-medium">
            Welcome back, {updatedUser.first_name || 'User'}!
          </p>
          <button
            onClick={() => setShowEditModal(true)}
            className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition flex items-center gap-2 mx-auto"
          >
            <span>✏️</span>
            Edit Profile
          </button>
        </div>

        {/* Profile Card */}
        <div className="glass-card-component mb-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="p-8 text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full mx-auto mb-6 flex items-center justify-center text-3xl font-bold text-white shadow-lg overflow-hidden">
              {updatedUser.photo_url ? (
                <img src={updatedUser.photo_url} alt="Profile" className="w-full h-full object-cover rounded-full" />
              ) : (
                updatedUser.first_name?.[0]?.toUpperCase() || updatedUser.email?.[0]?.toUpperCase() || 'U'
              )}
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {updatedUser.first_name} {updatedUser.last_name}
            </h2>
            <p className="text-slate-300 mb-2">{updatedUser.email}</p>
            {updatedUser.phone_number && (
              <p className="text-slate-400 text-sm">{updatedUser.phone_number}</p>
            )}
            {updatedUser.photo_url && (
              <div className="mt-4">
                <img src={updatedUser.photo_url} alt="Profile" className="w-16 h-16 rounded-full mx-auto" />
              </div>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="glass-card-component p-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-lg font-semibold text-blue-300 mb-2">Total Quizzes</h3>
            <p className="text-4xl font-bold text-white">{stats?.total_quizzes || 0}</p>
          </div>
          <div className="glass-card-component p-6 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <h3 className="text-lg font-semibold text-green-300 mb-2">Total Score</h3>
            <p className="text-4xl font-bold text-white">{stats?.total_score || 0}</p>
          </div>
          <div className="glass-card-component p-6 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <h3 className="text-lg font-semibold text-purple-300 mb-2">Average Score</h3>
            <p className="text-4xl font-bold text-white">{stats?.average_score || 0}</p>
          </div>
          <div className="glass-card-component p-6 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            <h3 className="text-lg font-semibold text-yellow-300 mb-2">Best Score</h3>
            <p className="text-4xl font-bold text-white">{stats?.best_score || 0}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Recent Quiz History */}
          <div className="glass-card-component animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Recent Quizzes</h2>
              <a href="/quiz/history" className="text-blue-400 hover:text-blue-300 font-medium transition">
                View All →
              </a>
            </div>
            
            {history.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-slate-400">No quizzes taken yet</p>
                <a href="/quiz/generate" className="text-blue-400 hover:text-blue-300 mt-2 inline-block">
                  Generate your first quiz →
                </a>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((quiz, index) => (
                  <div key={index} className="p-4 rounded-lg bg-white/5 hover:bg-white/10 transition">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-white font-semibold">
                          {quiz.category} - {quiz.subcategory}
                        </h3>
                        <p className="text-slate-400 text-sm">
                          {new Date(quiz.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-blue-400">
                          {quiz.score}/{quiz.total_questions}
                        </div>
                        <div className="text-sm text-slate-400">
                          {quiz.percentage}%
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Leaderboard Preview */}
          <div className="glass-card-component animate-fade-in" style={{ animationDelay: '0.7s' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Top Performers</h2>
              <a href="/leaderboard" className="text-blue-400 hover:text-blue-300 font-medium transition">
                View All →
              </a>
            </div>
            
            {leaderboard.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-slate-400">No leaderboard data yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {leaderboard.map((entry, index) => (
                  <div key={index} className="p-4 rounded-lg bg-white/5 hover:bg-white/10 transition">
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                        index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        index === 1 ? 'bg-slate-400/20 text-slate-300' :
                        index === 2 ? 'bg-amber-700/20 text-amber-600' :
                        'bg-slate-700/20 text-slate-400'
                      }`}>
                        {entry.rank}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-semibold truncate">{entry.user_name}</h3>
                        <p className="text-slate-400 text-sm">
                          {entry.total_quizzes} quizzes • Avg: {entry.average_score}
                        </p>
                      </div>
                      <div className="text-green-400 font-bold text-lg whitespace-nowrap">
                        {entry.total_score}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Categories Overview */}
        {stats?.categories && Object.keys(stats.categories).length > 0 && (
          <div className="glass-card-component mb-8 animate-fade-in" style={{ animationDelay: '0.8s' }}>
            <h2 className="text-2xl font-bold text-white mb-6">Your Quiz Categories</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Object.entries(stats.categories).map(([category, count], index) => (
                <div key={index} className="p-4 rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20">
                  <h3 className="text-white font-semibold mb-1">{category}</h3>
                  <p className="text-blue-300 text-2xl font-bold">{count}</p>
                  <p className="text-slate-400 text-sm">quizzes</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <a href="/quiz/generate" className="glass-card-component p-6 hover:border-blue-500/30 transition group animate-fade-in" style={{ animationDelay: '0.9s' }}>
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition">Generate Quiz</h3>
            <p className="text-slate-400">Create a new AI-powered quiz</p>
          </a>
          
          <a href="/quiz/history" className="glass-card-component p-6 hover:border-purple-500/30 transition group animate-fade-in" style={{ animationDelay: '1s' }}>
            <div className="text-4xl mb-4">📚</div>
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-purple-400 transition">Quiz History</h3>
            <p className="text-slate-400">View your past quizzes</p>
          </a>
          
          <a href="/leaderboard" className="glass-card-component p-6 hover:border-green-500/30 transition group animate-fade-in" style={{ animationDelay: '1.1s' }}>
            <div className="text-4xl mb-4">🏆</div>
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-green-400 transition">Leaderboard</h3>
            <p className="text-slate-400">See top performers</p>
          </a>
        </div>

        {/* Account Actions */}
        <div className="glass-card-component animate-fade-in" style={{ animationDelay: '1.2s' }}>
          <h2 className="text-2xl font-bold text-white mb-6">Account Actions</h2>
          <div className="space-y-3">
            <button 
              onClick={() => setShowEditModal(true)}
              className="w-full p-4 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-300 font-semibold transition flex items-center justify-center gap-2"
            >
              <span>✏️</span>
              Edit Profile
            </button>
            <button 
              onClick={onLogout}
              className="w-full p-4 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-300 font-semibold transition"
            >
              Logout
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-4 rounded-xl bg-red-500/20 text-red-200 border border-red-500/30">
            {error}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <ProfileEdit
          token={token}
          user={updatedUser}
          onClose={() => setShowEditModal(false)}
          onSave={handleSaveUser}
        />
      )}
    </div>
  )
}

export default Profile
