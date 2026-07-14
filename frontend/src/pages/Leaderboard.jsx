import { useState, useEffect } from 'react'

function Leaderboard({ token }) {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('http://localhost:8000/api/leaderboard/', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setLeaderboard(data.entries || [])
        setLoading(false)
      })
      .catch(err => {
        setError('Failed to load leaderboard')
        setLoading(false)
      })
  }, [token])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="p-4 rounded-xl bg-red-500/20 text-red-200 border border-red-500/30">
          {error}
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-white text-xl">Loading leaderboard...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-5xl font-bold mb-3 gradient-text tracking-tight">Leaderboard</h1>
          <p className="text-slate-300 text-lg font-medium">Top performers</p>
        </div>

        <div className="glass-card-component animate-fade-in delay-100">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-4 text-left text-slate-300 font-semibold">Rank</th>
                  <th className="p-4 text-left text-slate-300 font-semibold">User</th>
                  <th className="p-4 text-left text-slate-300 font-semibold">Total Score</th>
                  <th className="p-4 text-left text-slate-300 font-semibold">Quizzes</th>
                  <th className="p-4 text-left text-slate-300 font-semibold">Average</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, index) => (
                  <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="p-4">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                        index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        index === 1 ? 'bg-slate-400/20 text-slate-300' :
                        index === 2 ? 'bg-amber-700/20 text-amber-600' :
                        'bg-slate-700/20 text-slate-400'
                      }`}>
                        {entry.rank}
                      </span>
                    </td>
                    <td className="p-4 text-white font-medium">{entry.user_name}</td>
                    <td className="p-4 text-green-400 font-bold">{entry.total_score}</td>
                    <td className="p-4 text-slate-300">{entry.total_quizzes}</td>
                    <td className="p-4 text-blue-400">{entry.average_score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Leaderboard
