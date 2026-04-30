import { useState, useRef, useEffect } from 'react'
import { sendChat } from '../api/api'
import { useAuth } from '../context/AuthContext'

const SUGGESTIONS = [
  { icon: '🔍', text: 'Find me a Python mentor' },
  { icon: '🏢', text: 'Who works at Google?' },
  { icon: '💼', text: 'What jobs are available?' },
  { icon: '🎯', text: 'Career advice for data science' },
  { icon: '🤝', text: 'Recommend mentors for React' },
  { icon: '📊', text: 'Skills trending in 2026' },
]

// Format time
function formatTime(date) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

// Renders bot message with markdown
function BotMessage({ content }) {
  const lines = content.split('\n')
  return (
    <div style={{ lineHeight: 1.8 }}>
      {lines.map((line, i) => {
        // Headers (### or ##)
        if (line.startsWith('### ')) return <div key={i} style={{ fontWeight: 700, fontSize: 15, marginTop: 8, marginBottom: 4, color: 'var(--text-primary)' }}>{line.replace('### ', '')}</div>
        if (line.startsWith('## ')) return <div key={i} style={{ fontWeight: 700, fontSize: 16, marginTop: 10, marginBottom: 4, color: 'var(--text-primary)' }}>{line.replace('## ', '')}</div>

        // Bullet points
        if (line.match(/^[\s]*[-*•]\s/)) {
          const text = line.replace(/^[\s]*[-*•]\s/, '')
          const boldText = text.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--accent-blue)">$1</strong>')
          return (
            <div key={i} style={{ display: 'flex', gap: 8, paddingLeft: 4, marginBottom: 2 }}>
              <span style={{ color: 'var(--accent-cyan)', flexShrink: 0 }}>•</span>
              <span dangerouslySetInnerHTML={{ __html: boldText || '&nbsp;' }} />
            </div>
          )
        }

        // Numbered lists
        if (line.match(/^[\s]*\d+[.)]\s/)) {
          const num = line.match(/^[\s]*(\d+)/)[1]
          const text = line.replace(/^[\s]*\d+[.)]\s/, '')
          const boldText = text.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--accent-blue)">$1</strong>')
          return (
            <div key={i} style={{ display: 'flex', gap: 8, paddingLeft: 4, marginBottom: 2 }}>
              <span style={{ color: 'var(--accent-orange)', fontWeight: 700, flexShrink: 0, minWidth: 16 }}>{num}.</span>
              <span dangerouslySetInnerHTML={{ __html: boldText || '&nbsp;' }} />
            </div>
          )
        }

        // Regular text with bold
        const boldLine = line.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--accent-blue)">$1</strong>')
        return (
          <span key={i} dangerouslySetInnerHTML={{ __html: boldLine || '&nbsp;' }} style={{ display: 'block' }} />
        )
      })}
    </div>
  )
}

export default function Chat() {
  const [messages, setMessages] = useState([
    { role: 'bot', content: '👋 Hi! I\'m the AlumniSphere AI assistant. I can help you find mentors, explore careers, and connect with alumni.\n\nWhat would you like to know?', time: new Date() }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const { email } = useAuth()
  const messagesEndRef = useRef(null)

  // BUG FIX: replaceAll (not replace) — replace replaces only the FIRST match
  const userId = email
    ? email.replaceAll('@', '_at_').replaceAll('.', '_')
    : 'default'

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (msg) => {
    const text = msg || input.trim()
    if (!text) return

    const now = new Date()
    setMessages(prev => [...prev, { role: 'user', content: text, time: now }])
    setInput('')
    setLoading(true)

    try {
      const res = await sendChat(text, userId)
      setMessages(prev => [...prev, { role: 'bot', content: res.data.response, time: new Date() }])
    } catch (err) {
      const errMsg = err.response?.data?.detail || err.message || 'AI temporarily unavailable. Please try again later.'
      setMessages(prev => [...prev, { role: 'bot', content: `⚠️ ${errMsg}`, time: new Date() }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const clearChat = () => {
    setMessages([
      { role: 'bot', content: '👋 Chat cleared! How can I help you?', time: new Date() }
    ])
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>🤖 AI Chat</h1>
          <p>Ask about mentors, careers, jobs, and alumni connections</p>
        </div>
        <button className="btn btn-outline" onClick={clearChat} style={{ fontSize: 13 }}>
          🗑️ Clear Chat
        </button>
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
          {SUGGESTIONS.map(s => (
            <button key={s.text} className="btn btn-outline" style={{ fontSize: 13, gap: 6 }} onClick={() => handleSend(s.text)}>
              <span>{s.icon}</span> {s.text}
            </button>
          ))}
        </div>
      )}

      <div className="chat-container">
        {/* Messages */}
        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              <div className="message-avatar">
                {msg.role === 'user' ? '👤' : '🤖'}
              </div>
              <div className="message-bubble">
                {msg.role === 'bot' ? <BotMessage content={msg.content} /> : msg.content}
                <span className="message-time">{formatTime(msg.time)}</span>
              </div>
            </div>
          ))}
          {loading && (
            <div className="message bot">
              <div className="message-avatar">🤖</div>
              <div className="message-bubble">
                <div className="typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="chat-input-row">
          <textarea
            className="input"
            placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={2}
            style={{ flex: 1, resize: 'none', minHeight: 56 }}
          />
          <button
            className="btn btn-primary"
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            style={{ height: 56, padding: '0 24px', fontSize: 15 }}
          >
            ↑
          </button>
        </div>
      </div>
    </div>
  )
}
