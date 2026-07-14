import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ChatBot from '../components/ChatBot'

function QuizTake({ token }) {
  const { quizId } = useParams()
  const navigate = useNavigate()
  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [timeLeft, setTimeLeft] = useState(null)
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false)
  const [markedForReview, setMarkedForReview] = useState(new Set())
  const timerRef = useRef(null)

  useEffect(() => {
    if (token && quizId) {
      fetch(`http://localhost:8000/api/quiz/${quizId}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      })
        .then(res => res.json())
        .then(data => { 
          setQuiz(data)
          // Set timer if time limit exists (example: 10 minutes)
          // setTimeLeft(10 * 60) // Uncomment to enable timer
          setLoading(false)
        })
        .catch(err => { 
          setError('Failed to load quiz') 
          setLoading(false) 
        })
    }
  }, [token, quizId])

  // Timer effect
  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0 && !result) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleSubmit(null, true) // Auto-submit when time runs out
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timerRef.current)
    }
  }, [timeLeft, result])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleAnswerChange = (questionIndex, optionKey) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: prev[questionIndex]?.includes(optionKey)
        ? prev[questionIndex].filter(k => k !== optionKey)
        : [...(prev[questionIndex] || []), optionKey]
    }))
  }

  const toggleMarkForReview = (questionIndex) => {
    setMarkedForReview(prev => {
      const newSet = new Set(prev)
      if (newSet.has(questionIndex)) {
        newSet.delete(questionIndex)
      } else {
        newSet.add(questionIndex)
      }
      return newSet
    })
  }

  const handleSubmit = async (e, autoSubmit = false) => {
    if (e) e.preventDefault()
    
    if (!autoSubmit && !showConfirmSubmit) {
      setShowConfirmSubmit(true)
      return
    }

    setSubmitting(true)
    setError('')
    setShowConfirmSubmit(false)
    
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }

    try {
      const response = await fetch('http://localhost:8000/api/quiz/take', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ quiz_id: parseInt(quizId), answers })
      })
      if (response.ok) {
        const data = await response.json()
        setResult(data)
      } else {
        const errorData = await response.json()
        // Handle validation errors properly
        if (errorData.detail) {
          if (Array.isArray(errorData.detail)) {
            setError(errorData.detail.map(err => err.msg || JSON.stringify(err)).join(', '))
          } else if (typeof errorData.detail === 'string') {
            setError(errorData.detail)
          } else {
            setError('Failed to submit quiz. Please try again.')
          }
        } else {
          setError('Failed to submit quiz. Please try again.')
        }
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const getQuestionStatus = (index) => {
    if (answers[index] && answers[index].length > 0) return 'answered'
    if (markedForReview.has(index)) return 'review'
    return 'unanswered'
  }

  const answeredCount = Object.keys(answers).filter(k => answers[k]?.length > 0).length
  const totalQuestions = quiz?.questions?.length || 0
  const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0

  if (error && !quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card-component p-8 max-w-md text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-white mb-4">Oops! Something went wrong</h2>
          <p className="text-red-200 mb-6">{error}</p>
          <button 
            onClick={() => navigate('/quiz/generate')}
            className="gradient-btn px-8 py-3 rounded-xl font-semibold text-white"
          >
            Generate New Quiz
          </button>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="inline-block p-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 mb-4 animate-pulse">
            <span className="text-5xl">📚</span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Loading your quiz...</h2>
          <p className="text-slate-300">Please wait a moment</p>
        </div>
      </div>
    )
  }

  if (result) {
    const scorePercentage = (result.score / result.total) * 100
    const getGrade = () => {
      if (scorePercentage >= 90) return { grade: 'A+', emoji: '🏆', color: 'from-yellow-400 to-orange-500', message: 'Outstanding!' }
      if (scorePercentage >= 80) return { grade: 'A', emoji: '🌟', color: 'from-green-400 to-emerald-500', message: 'Excellent!' }
      if (scorePercentage >= 70) return { grade: 'B', emoji: '👍', color: 'from-blue-400 to-cyan-500', message: 'Good Job!' }
      if (scorePercentage >= 60) return { grade: 'C', emoji: '😊', color: 'from-purple-400 to-pink-500', message: 'Not Bad!' }
      return { grade: 'D', emoji: '📚', color: 'from-red-400 to-orange-500', message: 'Keep Practicing!' }
    }
    const gradeInfo = getGrade()

    return (
      <div className="min-h-screen p-4 md:p-8 w-full">
        <div className="w-full max-w-full">
          {/* Result Header */}
          <div className="text-center mb-8 animate-fade-in">
            <div className={`inline-block p-6 rounded-full bg-gradient-to-r ${gradeInfo.color} mb-4 animate-bounce`}>
              <span className="text-6xl">{gradeInfo.emoji}</span>
            </div>
            <h1 className="text-5xl font-bold mb-3 gradient-text tracking-tight">Quiz Completed!</h1>
            <p className="text-slate-300 text-xl font-medium">{gradeInfo.message}</p>
          </div>

          {/* Score Card */}
          <div className="glass-card-component mb-8 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className={`bg-gradient-to-r ${gradeInfo.color} bg-opacity-10 p-8 rounded-2xl text-center border-2 border-opacity-30`}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="text-5xl font-bold text-white mb-2">{result.score}/{result.total}</div>
                  <div className="text-slate-300 font-medium">Questions Correct</div>
                </div>
                <div>
                  <div className="text-5xl font-bold gradient-text mb-2">{result.percentage}%</div>
                  <div className="text-slate-300 font-medium">Accuracy</div>
                </div>
                <div>
                  <div className="text-5xl font-bold text-white mb-2">{gradeInfo.grade}</div>
                  <div className="text-slate-300 font-medium">Grade</div>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="glass-card-component p-6 text-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="text-3xl mb-2">✅</div>
              <div className="text-2xl font-bold text-green-400">{result.score}</div>
              <div className="text-sm text-slate-400">Correct</div>
            </div>
            <div className="glass-card-component p-6 text-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <div className="text-3xl mb-2">❌</div>
              <div className="text-2xl font-bold text-red-400">{result.total - result.score}</div>
              <div className="text-sm text-slate-400">Incorrect</div>
            </div>
            <div className="glass-card-component p-6 text-center animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <div className="text-3xl mb-2">📊</div>
              <div className="text-2xl font-bold text-blue-400">{result.total}</div>
              <div className="text-sm text-slate-400">Total</div>
            </div>
            <div className="glass-card-component p-6 text-center animate-fade-in" style={{ animationDelay: '0.5s' }}>
              <div className="text-3xl mb-2">⭐</div>
              <div className="text-2xl font-bold text-yellow-400">{gradeInfo.grade}</div>
              <div className="text-sm text-slate-400">Grade</div>
            </div>
          </div>

          {/* Detailed Results */}
          <div className="glass-card-component mb-8 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <h2 className="text-3xl font-bold text-white mb-6">📋 Detailed Results</h2>
            <div className="space-y-4">
              {result.results.map((r, index) => (
                <div 
                  key={index} 
                  className={`p-6 rounded-xl border-2 transition-all ${
                    r.is_correct 
                      ? 'bg-green-500/10 border-green-500/30 hover:bg-green-500/20' 
                      : 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                      r.is_correct ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                    }`}>
                      {r.is_correct ? '✓' : '✗'}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-white text-lg mb-3">Q{index + 1}. {r.question}</p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-medium">Your Answer:</span>
                          <span className={r.is_correct ? 'text-green-300 font-semibold' : 'text-red-300 font-semibold'}>
                            {r.user_answer}
                          </span>
                        </div>
                        {!r.is_correct && (
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400 font-medium">Correct Answer:</span>
                            <span className="text-green-300 font-semibold">{r.correct_answer}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in" style={{ animationDelay: '0.7s' }}>
            <button 
              onClick={() => navigate('/quiz/history')}
              className="glass-btn py-4 rounded-xl font-semibold text-white hover:bg-white/10 transition"
            >
              📚 View History
            </button>
            <button 
              onClick={() => navigate('/leaderboard')}
              className="glass-btn py-4 rounded-xl font-semibold text-white hover:bg-white/10 transition"
            >
              🏆 Leaderboard
            </button>
            <button 
              onClick={() => navigate('/quiz/generate')} 
              className="gradient-btn py-4 rounded-xl font-semibold text-white shadow-lg hover:shadow-blue-500/50 transition"
            >
              ✨ New Quiz
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!quiz) return null

  const currentQ = quiz.questions?.[currentQuestion]

  return (
    <div className="min-h-screen p-4 md:p-8 w-full">
      <ChatBot token={token} isDisabled={true} currentQuestion={currentQ} />
      <div className="w-full max-w-full">
        {/* Header with Timer and Progress */}
        <div className="glass-card-component mb-6 animate-fade-in">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold gradient-text">
                {quiz.category} - {quiz.subcategory}
              </h1>
              <p className="text-slate-400 mt-1">Question {currentQuestion + 1} of {totalQuestions}</p>
            </div>
            
            <div className="flex items-center gap-4">
              {timeLeft !== null && (
                <div className={`px-6 py-3 rounded-xl font-bold text-xl ${
                  timeLeft < 60 ? 'bg-red-500/20 text-red-300 animate-pulse' : 'bg-blue-500/20 text-blue-300'
                }`}>
                  ⏱️ {formatTime(timeLeft)}
                </div>
              )}
              <div className="px-6 py-3 rounded-xl bg-purple-500/20 text-purple-300 font-bold text-xl">
                {answeredCount}/{totalQuestions}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="h-3 bg-slate-700/50 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-slate-400 mt-2 text-center">{Math.round(progress)}% Complete</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Navigation Sidebar */}
          <div className="lg:col-span-1">
            <div className="glass-card-component p-6 sticky top-4">
              <h3 className="text-lg font-bold text-white mb-4">📍 Question Navigator</h3>
              <div className="grid grid-cols-5 lg:grid-cols-3 gap-2 mb-6">
                {quiz.questions?.map((_, index) => {
                  const status = getQuestionStatus(index)
                  return (
                    <button
                      key={index}
                      onClick={() => setCurrentQuestion(index)}
                      className={`w-full aspect-square rounded-lg font-bold text-sm transition-all ${
                        currentQuestion === index
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white scale-110 shadow-lg'
                          : status === 'answered'
                          ? 'bg-green-500/30 text-green-300 hover:bg-green-500/40'
                          : status === 'review'
                          ? 'bg-yellow-500/30 text-yellow-300 hover:bg-yellow-500/40'
                          : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {index + 1}
                    </button>
                  )
                })}
              </div>

              {/* Legend */}
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500/30"></div>
                  <span className="text-slate-300">Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-yellow-500/30"></div>
                  <span className="text-slate-300">Review</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-slate-700/50"></div>
                  <span className="text-slate-300">Unanswered</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Question Area */}
          <div className="lg:col-span-3">
            <div className="glass-card-component p-8 mb-6 animate-fade-in">
              {/* Question Header */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold text-lg">
                      Q{currentQuestion + 1}
                    </span>
                    {markedForReview.has(currentQuestion) && (
                      <span className="px-3 py-1 rounded-lg bg-yellow-500/20 text-yellow-300 text-sm font-semibold">
                        🚩 Marked for Review
                      </span>
                    )}
                  </div>
                  <h2 className="text-2xl font-bold text-white leading-relaxed">
                    {currentQ?.question}
                  </h2>
                </div>
              </div>

              {/* Options */}
              <div className="space-y-4 mb-8">
                {currentQ && Object.entries(currentQ.options).map(([key, value]) => {
                  const isSelected = answers[currentQuestion]?.includes(key)
                  return (
                    <label 
                      key={key} 
                      className={`block p-6 rounded-xl cursor-pointer transition-all duration-300 border-2 ${
                        isSelected 
                          ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-500 shadow-lg scale-[1.02]' 
                          : 'bg-white/5 hover:bg-white/10 border-transparent hover:border-blue-500/30'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <input 
                          type="checkbox" 
                          name={`q${currentQuestion}`} 
                          value={key} 
                          checked={isSelected || false} 
                          onChange={() => handleAnswerChange(currentQuestion, key)} 
                          className="w-6 h-6 accent-blue-500 cursor-pointer" 
                        />
                        <div className="flex-1">
                          <span className={`font-bold text-lg mr-3 ${isSelected ? 'text-blue-300' : 'text-slate-400'}`}>
                            {key.toUpperCase()}.
                          </span>
                          <span className={`text-lg ${isSelected ? 'text-white font-medium' : 'text-slate-200'}`}>
                            {value}
                          </span>
                        </div>
                      </div>
                    </label>
                  )
                })}
              </div>

              {/* Question Actions */}
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => toggleMarkForReview(currentQuestion)}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                    markedForReview.has(currentQuestion)
                      ? 'bg-yellow-500/20 text-yellow-300 border-2 border-yellow-500/50'
                      : 'glass-btn text-white hover:bg-white/10'
                  }`}
                >
                  {markedForReview.has(currentQuestion) ? '🚩 Marked' : '🚩 Mark for Review'}
                </button>
                
                {answers[currentQuestion]?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAnswers(prev => ({ ...prev, [currentQuestion]: [] }))}
                    className="glass-btn px-6 py-3 rounded-xl font-semibold text-white hover:bg-red-500/20 transition"
                  >
                    🗑️ Clear Answer
                  </button>
                )}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                disabled={currentQuestion === 0}
                className="flex-1 glass-btn py-4 rounded-xl font-semibold text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition"
              >
                ← Previous
              </button>
              
              {currentQuestion < totalQuestions - 1 ? (
                <button
                  onClick={() => setCurrentQuestion(Math.min(totalQuestions - 1, currentQuestion + 1))}
                  className="flex-1 gradient-btn py-4 rounded-xl font-semibold text-white shadow-lg hover:shadow-blue-500/50 transition"
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 gradient-btn py-4 rounded-xl font-semibold text-white shadow-lg hover:shadow-green-500/50 transition disabled:opacity-50"
                >
                  {submitting ? '⏳ Submitting...' : '✅ Submit Quiz'}
                </button>
              )}
            </div>

            {error && (
              <div className="mt-4 p-4 rounded-xl bg-red-500/20 text-red-200 border border-red-500/30">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Confirm Submit Modal */}
        {showConfirmSubmit && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="glass-card-component max-w-md w-full p-8">
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">⚠️</div>
                <h3 className="text-2xl font-bold text-white mb-2">Submit Quiz?</h3>
                <p className="text-slate-300">
                  You have answered {answeredCount} out of {totalQuestions} questions.
                </p>
                {markedForReview.size > 0 && (
                  <p className="text-yellow-300 mt-2">
                    {markedForReview.size} question(s) marked for review
                  </p>
                )}
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowConfirmSubmit(false)}
                  className="flex-1 glass-btn py-4 rounded-xl font-semibold text-white hover:bg-white/10 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={(e) => handleSubmit(e, false)}
                  disabled={submitting}
                  className="flex-1 gradient-btn py-4 rounded-xl font-semibold text-white shadow-lg hover:shadow-green-500/50 transition"
                >
                  {submitting ? 'Submitting...' : 'Confirm Submit'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default QuizTake
