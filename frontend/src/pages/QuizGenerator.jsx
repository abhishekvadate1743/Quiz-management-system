import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ChatBot from '../components/ChatBot'

const CATEGORIES = [
  { value: 'Science', icon: '🔬', subcategories: ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'Astronomy', 'Geology'] },
  { value: 'Programming', icon: '💻', subcategories: ['Python', 'JavaScript', 'Java', 'C++', 'React', 'Node.js', 'SQL', 'Data Structures'] },
  { value: 'Mathematics', icon: '📐', subcategories: ['Algebra', 'Calculus', 'Geometry', 'Statistics', 'Trigonometry', 'Linear Algebra'] },
  { value: 'History', icon: '📚', subcategories: ['World History', 'US History', 'Ancient History', 'Modern History', 'Medieval History'] },
  { value: 'General Knowledge', icon: '🌍', subcategories: ['Geography', 'Current Affairs', 'Sports', 'Entertainment', 'Politics', 'Economics'] },
  { value: 'Literature', icon: '📖', subcategories: ['English Literature', 'Poetry', 'Drama', 'Fiction', 'Non-Fiction', 'World Literature'] }
]

const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy', icon: '😊', desc: '5 pts/question — Basic definitions & fundamentals' },
  { value: 'medium', label: 'Medium', icon: '🤔', desc: '10 pts/question — Concept application & reasoning' },
  { value: 'hard', label: 'Hard', icon: '😰', desc: '15 pts/question — Multi-concept & tricky logic' }
]

function QuizGenerator({ token }) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    category: '',
    subcategory: '',
    numQuestions: '',
    difficulty: '',
    collaboration_mode: 'individual'
  })
  const [quiz, setQuiz] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [numError, setNumError] = useState('')

  const selectedCategory = CATEGORIES.find(c => c.value === formData.category)

  const handleNumChange = (e) => {
    const val = e.target.value
    setFormData({ ...formData, numQuestions: val })
    if (val === '') {
      setNumError('')
    } else if (isNaN(val) || parseInt(val) < 1) {
      setNumError('Please enter a number greater than 0')
    } else if (parseInt(val) > 15) {
      setNumError('Maximum 15 questions allowed')
    } else {
      setNumError('')
    }
  }

  const isFormValid = formData.category && formData.subcategory && formData.difficulty &&
    formData.numQuestions && !numError && parseInt(formData.numQuestions) >= 1

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isFormValid) return
    setError('')
    setLoading(true)
    try {
      const response = await fetch('http://localhost:8000/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          category: formData.category,
          subcategory: formData.subcategory,
          num_questions: parseInt(formData.numQuestions),
          difficulty: formData.difficulty,
          collaboration_mode: formData.collaboration_mode
        })
      })
      if (response.ok) {
        const data = await response.json()
        setQuiz(data)
      } else {
        const errorData = await response.json()
        if (errorData.detail) {
          if (Array.isArray(errorData.detail)) {
            setError(errorData.detail.map(err => err.msg || JSON.stringify(err)).join(', '))
          } else if (typeof errorData.detail === 'string') {
            setError(errorData.detail)
          } else {
            setError('Failed to generate quiz. Please try again.')
          }
        } else {
          setError('Failed to generate quiz. Please try again.')
        }
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFormData({ category: '', subcategory: '', numQuestions: '', difficulty: '', collaboration_mode: 'individual' })
    setQuiz(null)
    setError('')
    setNumError('')
  }

  return (
    <div className="min-h-screen p-4 md:p-8 w-full">
      <ChatBot token={token} isDisabled={false} />
      <div className="w-full max-w-full">

        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 gradient-text tracking-tight">
            🎯 AI Quiz Generator
          </h1>
          <p className="text-slate-300 text-lg">Create personalized quizzes powered by AI</p>
        </div>

        {!quiz ? (
          <div className="max-w-2xl mx-auto">
            <div className="glass-card-component animate-fade-in">
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
                <span>✨</span> Configure Your Quiz
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">

                {/* Category Dropdown */}
                <div>
                  <label className="block text-sm font-semibold mb-2 text-slate-300 flex items-center gap-2">
                    <span>📚</span> Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value, subcategory: '' })}
                    className="input-glass w-full px-4 py-3 rounded-xl text-white font-medium text-base focus:ring-2 focus:ring-purple-500 transition"
                    required
                  >
                    <option value="" disabled>— Select a category —</option>
                    {CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.icon} {cat.value}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subcategory Dropdown */}
                <div>
                  <label className="block text-sm font-semibold mb-2 text-slate-300 flex items-center gap-2">
                    <span>📌</span> Subcategory
                  </label>
                  <select
                    value={formData.subcategory}
                    onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                    className="input-glass w-full px-4 py-3 rounded-xl text-white font-medium text-base focus:ring-2 focus:ring-purple-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    required
                    disabled={!formData.category}
                  >
                    <option value="" disabled>
                      {formData.category ? '— Select a subcategory —' : '— Select a category first —'}
                    </option>
                    {selectedCategory?.subcategories.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Dropdown */}
                <div>
                  <label className="block text-sm font-semibold mb-2 text-slate-300 flex items-center gap-2">
                    <span>🎚️</span> Difficulty Level
                  </label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="input-glass w-full px-4 py-3 rounded-xl text-white font-medium text-base focus:ring-2 focus:ring-purple-500 transition"
                    required
                  >
                    <option value="" disabled>— Select difficulty —</option>
                    {DIFFICULTY_LEVELS.map(level => (
                      <option key={level.value} value={level.value}>
                        {level.icon} {level.label} — {level.desc}
                      </option>
                    ))}
                  </select>
                  {formData.difficulty && (
                    <p className="mt-2 text-sm text-slate-400 flex items-center gap-2">
                      <span>{DIFFICULTY_LEVELS.find(d => d.value === formData.difficulty)?.icon}</span>
                      {DIFFICULTY_LEVELS.find(d => d.value === formData.difficulty)?.desc}
                    </p>
                  )}
                </div>

                {/* Number of Questions - Text Input */}
                <div>
                  <label className="block text-sm font-semibold mb-2 text-slate-300 flex items-center gap-2">
                    <span>🔢</span> Number of Questions
                    <span className="text-xs text-slate-500 font-normal">(1 – 15)</span>
                  </label>
                  <input
                    type="number"
                    value={formData.numQuestions}
                    onChange={handleNumChange}
                    placeholder="e.g. 5"
                    min="1"
                    max="15"
                    className="input-glass w-full px-4 py-3 rounded-xl text-white font-medium text-base focus:ring-2 focus:ring-purple-500 transition"
                    required
                  />
                  {numError && (
                    <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                      <span>⚠️</span> {numError}
                    </p>
                  )}
                  {formData.numQuestions && !numError && (
                    <p className="mt-2 text-sm text-green-400 flex items-center gap-1">
                      <span>✅</span> {formData.numQuestions} questions selected
                    </p>
                  )}
                </div>

                {/* Collaboration Mode */}
                <div>
                  <label className="block text-sm font-semibold mb-2 text-slate-300 flex items-center gap-2">
                    <span>🤝</span> Mode
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'individual', label: 'Individual', icon: '👤', desc: 'Solo quiz' },
                      { value: 'collaborative', label: 'Collaborative', icon: '👥', desc: 'Group learning' }
                    ].map(mode => (
                      <button
                        key={mode.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, collaboration_mode: mode.value })}
                        className={`p-4 rounded-xl border-2 font-semibold transition-all duration-300 text-left ${
                          formData.collaboration_mode === mode.value
                            ? 'bg-gradient-to-r from-purple-500/30 to-blue-500/30 border-purple-500 text-white scale-105 shadow-lg'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <div className="text-2xl mb-1">{mode.icon}</div>
                        <div className="font-bold">{mode.label}</div>
                        <div className="text-xs text-slate-400 mt-1">{mode.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="p-4 rounded-xl bg-red-500/20 text-red-200 border border-red-500/30 flex items-center gap-2">
                    <span className="text-xl">⚠️</span> {error}
                  </div>
                )}

                {/* Buttons */}
                <div className="flex gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex-1 glass-btn py-4 rounded-xl font-semibold text-white transition text-base"
                  >
                    🔄 Reset
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !isFormValid}
                    className="flex-1 gradient-btn py-4 rounded-xl font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed text-base shadow-lg transition-all"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Generating...
                      </span>
                    ) : '✨ Generate Quiz'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* Quiz Preview Card */
          <div className="max-w-3xl mx-auto animate-fade-in">
            <div className="glass-card-component mb-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <span className="text-5xl">{CATEGORIES.find(c => c.value === quiz.category)?.icon || '🎯'}</span>
                  <div>
                    <h2 className="text-3xl font-bold text-white">Quiz Ready! 🎉</h2>
                    <p className="text-slate-400 mt-1">{quiz.category} → {quiz.subcategory}</p>
                  </div>
                </div>
                <span className="text-5xl">
                  {formData.difficulty === 'easy' ? '😊' : formData.difficulty === 'medium' ? '🤔' : '😰'}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                  { label: 'Category', value: quiz.category, icon: '📚' },
                  { label: 'Topic', value: quiz.subcategory, icon: '📌' },
                  { label: 'Questions', value: quiz.num_questions, icon: '📝' },
                  { label: 'Difficulty', value: formData.difficulty, icon: '🎚️' }
                ].map((item, i) => (
                  <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                    <div className="text-2xl mb-2">{item.icon}</div>
                    <div className="text-xs text-slate-400 mb-1">{item.label}</div>
                    <div className="text-white font-bold capitalize">{item.value}</div>
                  </div>
                ))}
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <span>📋</span> Questions Preview
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {quiz.questions?.map((q, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                        {i + 1}
                      </span>
                      <p className="text-slate-200 text-sm">{q.question}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Share Code for Collaborative Quiz */}
              {quiz.share_code && (
                <div className="mb-6 p-6 rounded-xl bg-gradient-to-r from-purple-500/20 to-blue-500/20 border-2 border-purple-500/50 animate-fade-in">
                  <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                    <span>🤝</span> Collaborative Quiz — Share This Quiz ID
                  </h3>
                  <p className="text-slate-300 text-sm mb-4">
                    Share this Quiz ID with others so they can join and take the same quiz!
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 px-5 py-4 rounded-xl bg-black/30 border border-purple-500/50 font-mono text-3xl font-bold text-purple-300 tracking-widest text-center">
                      {quiz.id}
                    </div>
                    <button
                      onClick={() => { navigator.clipboard.writeText(String(quiz.id)); alert('Quiz ID copied!') }}
                      className="gradient-btn px-5 py-4 rounded-xl font-semibold text-white text-sm"
                    >
                      📋 Copy
                    </button>
                  </div>
                  <p className="text-slate-400 text-xs mt-3 flex items-center gap-1">
                    <span>💡</span> Others can join via the Collaboration page using this Quiz ID
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handleReset}
                  className="glass-btn py-4 rounded-xl font-semibold text-white transition text-base"
                >
                  🔄 Generate Another
                </button>
                <button
                  onClick={() => navigate(`/quiz/${quiz.id}`)}
                  className="gradient-btn py-4 rounded-xl font-semibold text-white text-base shadow-lg"
                >
                  🚀 Start Quiz Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default QuizGenerator
