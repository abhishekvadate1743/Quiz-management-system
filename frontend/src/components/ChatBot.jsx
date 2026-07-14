import { useState, useRef, useEffect } from 'react'

function ChatBot({ token, isDisabled = false, currentQuestion = null }) {
  const [messages, setMessages] = useState([
    { type: 'bot', text: 'Hi! I\'m your study assistant. Ask me questions about concepts, or request hints for the current question. (Disabled during quiz)' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    
    if (!input.trim() || isDisabled || !token) return

    // Add user message
    const userMessage = input.trim()
    setMessages(prev => [...prev, { type: 'user', text: userMessage }])
    setInput('')
    setLoading(true)

    try {
      // Determine if it's a hint request or general question
      const isHintRequest = userMessage.toLowerCase().includes('hint') || 
                           userMessage.toLowerCase().includes('help') ||
                           userMessage.toLowerCase().includes('stuck')

      let endpoint = '/api/chatbot/ask'
      let payload = {
        user_message: userMessage,
        context: currentQuestion ? `Current Question: ${currentQuestion.question}` : null
      }

      if (isHintRequest && currentQuestion) {
        endpoint = '/api/chatbot/hint'
        payload = {
          question: currentQuestion.question,
          options: currentQuestion.options,
          context: userMessage
        }
      }

      const response = await fetch(`http://localhost:8000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        throw new Error('Failed to get response')
      }

      const data = await response.json()
      setMessages(prev => [...prev, { type: 'bot', text: data.response }])
    } catch (error) {
      setMessages(prev => [...prev, { 
        type: 'bot', 
        text: 'Sorry, I encountered an error. Please try again.' 
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          disabled={isDisabled}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-lg transition-all ${
            isDisabled
              ? 'bg-gray-400 cursor-not-allowed opacity-50'
              : 'bg-gradient-to-r from-purple-500 to-blue-500 hover:shadow-xl hover:scale-110'
          }`}
          title={isDisabled ? 'Chatbot disabled during quiz' : 'Open chatbot'}
        >
          💬
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-96 h-[600px] bg-slate-900 rounded-2xl shadow-2xl flex flex-col border border-purple-500/30 glass-card-component">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4 rounded-t-2xl flex justify-between items-center">
            <h3 className="text-white font-bold">Study Assistant</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 rounded-full w-8 h-8 flex items-center justify-center transition-all"
            >
              ✕
            </button>
          </div>

          {/* Status Badge */}
          {isDisabled && (
            <div className="bg-red-500/20 border-b border-red-500/30 px-4 py-2 text-red-300 text-sm font-medium">
              ⚠️ Disabled during quiz
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.type === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-slate-700 text-slate-100 rounded-bl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-700 text-slate-100 px-4 py-2 rounded-lg rounded-bl-none">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="border-t border-slate-700 p-4 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isDisabled || loading}
              placeholder={isDisabled ? 'Disabled during quiz' : 'Ask a question...'}
              className="flex-1 bg-slate-800 text-white rounded-lg px-3 py-2 border border-slate-600 focus:border-purple-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled={isDisabled || loading || !input.trim()}
              className="bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg px-4 py-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default ChatBot
