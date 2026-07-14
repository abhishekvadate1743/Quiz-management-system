import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function QuizHistory({ token }) {
  const navigate = useNavigate()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expandedQuiz, setExpandedQuiz] = useState(null)

  useEffect(() => {
    fetch('http://localhost:8000/api/dashboard/history', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => { setHistory(data.history || []); setLoading(false) })
      .catch(() => { setError('Failed to load quiz history'); setLoading(false) })
  }, [token])

  const getGrade = (pct) => {
    if (pct >= 90) return { grade: 'A+', emoji: '🏆', color: 'text-yellow-400', bg: 'bg-yellow-500/20 border-yellow-500/40' }
    if (pct >= 80) return { grade: 'A',  emoji: '🌟', color: 'text-green-400',  bg: 'bg-green-500/20 border-green-500/40' }
    if (pct >= 70) return { grade: 'B',  emoji: '👍', color: 'text-blue-400',   bg: 'bg-blue-500/20 border-blue-500/40' }
    if (pct >= 60) return { grade: 'C',  emoji: '😊', color: 'text-purple-400', bg: 'bg-purple-500/20 border-purple-500/40' }
    return           { grade: 'D',  emoji: '📚', color: 'text-red-400',    bg: 'bg-red-500/20 border-red-500/40' }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl animate-bounce mb-4">📚</div>
        <p className="text-white text-xl font-semibold">Loading history...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="glass-card-component p-8 text-center max-w-md">
        <div className="text-6xl mb-4">⚠️</div>
        <p className="text-red-300 text-lg mb-6">{error}</p>
        <button onClick={() => navigate('/quiz/generate')} className="gradient-btn px-6 py-3 rounded-xl font-semibold text-white">
          Generate a Quiz
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen p-4 md:p-8 w-full">
      <div className="w-full">

        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-3 flex items-center justify-center gap-3">
            <span>📚</span> Quiz History
          </h1>
          <p className="text-slate-300 text-lg">Review all your past quiz attempts</p>
        </div>

        {/* Summary Stats */}
        {history.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 animate-fade-in">
            {[
              { label: 'Total Quizzes', value: history.length, icon: '📝', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
              { label: 'Total Score', value: history.reduce((s, h) => s + h.score, 0), icon: '⭐', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/30' },
              { label: 'Avg Accuracy', value: `${Math.round(history.reduce((s, h) => s + h.percentage, 0) / history.length)}%`, icon: '📊', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/30' },
              { label: 'Best Score', value: `${Math.max(...history.map(h => h.percentage))}%`, icon: '🏆', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/30' }
            ].map((s, i) => (
              <div key={i} className={`glass-card-component p-4 text-center border ${s.bg}`} style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="text-3xl mb-2">{s.icon}</div>
                <div className={`text-3xl font-bold mb-1 ${s.color}`}>{s.value}</div>
                <div className="text-slate-300 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {history.length === 0 ? (
          <div className="glass-card-component p-16 text-center animate-fade-in">
            <div className="text-8xl mb-6">📝</div>
            <h2 className="text-3xl font-bold text-white mb-4">No Quiz History Yet</h2>
            <p className="text-slate-400 text-lg mb-8">Take your first quiz to see your history here!</p>
            <button onClick={() => navigate('/quiz/generate')} className="gradient-btn px-8 py-4 rounded-xl font-semibold text-white text-lg">
              ✨ Generate Your First Quiz
            </button>
          </div>
        ) : (
          <>
            {/* 3-column card grid with spacing */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {history.map((attempt, index) => {
                const g = getGrade(attempt.percentage)
                const isExpanded = expandedQuiz === index

                return (
                  <div
                    key={attempt.quiz_id + '-' + index}
                    className="glass-card-component flex flex-col animate-fade-in hover:scale-[1.02] transition-all duration-300"
                    style={{ animationDelay: `${index * 0.05}s`, padding: '0', minHeight: '280px' }}
                  >
                    {/* Top color bar */}
                    <div className={`h-1 rounded-t-2xl bg-gradient-to-r ${
                      attempt.percentage >= 80 ? 'from-green-500 to-emerald-500' :
                      attempt.percentage >= 60 ? 'from-yellow-500 to-orange-500' :
                      'from-red-500 to-pink-500'
                    }`} />

                    <div className="p-6 flex flex-col flex-1 gap-4">
                      {/* Header row */}
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-bold text-base truncate">{attempt.category}</p>
                          <p className="text-blue-300 text-sm truncate mt-0.5">{attempt.subcategory}</p>
                        </div>
                        <span className="text-3xl ml-2 flex-shrink-0">{g.emoji}</span>
                      </div>

                      {/* Score + Grade row */}
                      <div className="flex items-center justify-between py-2">
                        <div className="text-center">
                          <div className="text-2xl font-bold gradient-text">{attempt.score}/{attempt.total_questions}</div>
                          <div className="text-sm text-slate-400 mt-0.5">Score</div>
                        </div>
                        <div className="text-center">
                          <div className={`text-2xl font-bold ${
                            attempt.percentage >= 80 ? 'text-green-400' :
                            attempt.percentage >= 60 ? 'text-yellow-400' : 'text-red-400'
                          }`}>{attempt.percentage}%</div>
                          <div className="text-sm text-slate-400 mt-0.5">Accuracy</div>
                        </div>
                        <div className={`px-3 py-1.5 rounded-lg border text-center ${g.bg}`}>
                          <div className={`text-xl font-bold ${g.color}`}>{g.grade}</div>
                          <div className="text-sm text-slate-400">Grade</div>
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${
                          attempt.percentage >= 80 ? 'bg-green-500' :
                          attempt.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`} style={{ width: `${attempt.percentage}%` }} />
                      </div>

                      {/* Footer row */}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-slate-400 text-sm flex items-center gap-1">
                          <span>📅</span>
                          {new Date(attempt.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span className="text-blue-300 text-sm font-medium">📝 {attempt.total_questions} Qs</span>
                        <button
                          onClick={() => setExpandedQuiz(isExpanded ? null : index)}
                          className="text-sm text-purple-300 hover:text-purple-200 font-semibold transition"
                        >
                          {isExpanded ? '▲ Hide' : '▼ Details'}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {isExpanded && attempt.results && attempt.results.length > 0 && (
                      <div className="px-6 pb-6 space-y-2 animate-fade-in border-t border-white/10 pt-4">
                        {attempt.results.map((r, idx) => (
                          <div key={idx} className={`p-3 rounded-lg border ${r.is_correct ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                            <div className="flex items-start gap-2">
                              <span className="flex-shrink-0 text-base">{r.is_correct ? '✅' : '❌'}</span>
                              <div className="min-w-0">
                                <p className="text-white font-medium text-sm leading-snug line-clamp-2">Q{idx + 1}. {r.question}</p>
                                <p className={`text-sm mt-1 ${r.is_correct ? 'text-green-300' : 'text-red-300'}`}>↳ {r.user_answer}</p>
                                {!r.is_correct && <p className="text-green-300 text-sm">✓ {r.correct_answer}</p>}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default QuizHistory
