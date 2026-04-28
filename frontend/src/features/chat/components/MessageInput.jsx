import { useState, useRef, useCallback } from 'react'

export default function MessageInput({ onSend, onTyping }) {
  const [text, setText] = useState('')
  const typingTimer = useRef(null)
  const isTypingRef = useRef(false)

  const handleChange = (e) => {
    setText(e.target.value)

    // Debounced typing indicator
    if (!isTypingRef.current) {
      isTypingRef.current = true
      onTyping?.(true)
    }
    clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => {
      isTypingRef.current = false
      onTyping?.(false)
    }, 1500)
  }

  const handleSend = () => {
    if (!text.trim()) return
    onSend(text)
    setText('')
    clearTimeout(typingTimer.current)
    if (isTypingRef.current) {
      isTypingRef.current = false
      onTyping?.(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="chat-input-area">
      <div className="chat-input-wrapper">
        <textarea
          className="chat-msg-input"
          placeholder="Type a message…"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
        />
        <button
          className="chat-send-btn"
          onClick={handleSend}
          disabled={!text.trim()}
          title="Send message"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
  )
}
