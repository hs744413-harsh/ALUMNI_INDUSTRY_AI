import { useEffect, useRef, useState, useCallback } from 'react'
import useChatStore from '../store/useChatStore'
import { getMessages, markSeen } from '../services/chatService'
import MessageBubble from './MessageBubble'
import MessageInput from './MessageInput'
import TypingIndicator from './TypingIndicator'

export default function ChatWindow({ sendWsMessage }) {
  const {
    activeConversationId,
    conversations,
    messages,
    setMessages,
    typingUsers,
    onlineUsers,
    clearUnread,
  } = useChatStore()

  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const messagesEndRef = useRef(null)
  const containerRef = useRef(null)
  const myEmail = localStorage.getItem('as_email')

  const convo = conversations.find((c) => c.id === activeConversationId)
  const otherEmail = convo
    ? convo.participant_1 === myEmail
      ? convo.participant_2
      : convo.participant_1
    : ''
  const isOnline = onlineUsers.includes(otherEmail)
  const convoMessages = messages[activeConversationId] || []
  const typingEmail = typingUsers[activeConversationId]

  // Fetch messages when conversation changes
  useEffect(() => {
    if (!activeConversationId) return
    setLoading(true)
    setHasMore(true)
    getMessages(activeConversationId, 0, 50)
      .then((r) => {
        setMessages(activeConversationId, r.data)
        if (r.data.length < 50) setHasMore(false)
      })
      .catch(() => {})
      .finally(() => setLoading(false))

    // Mark as seen
    markSeen(activeConversationId).catch(() => {})
    clearUnread(activeConversationId)

    // Send seen event via WebSocket
    sendWsMessage?.({ type: 'seen', conversation_id: activeConversationId })
  }, [activeConversationId])

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [convoMessages.length])

  // Load more (infinite scroll)
  const handleScroll = useCallback(() => {
    const el = containerRef.current
    if (!el || loading || !hasMore) return
    if (el.scrollTop < 40) {
      const prevLen = convoMessages.length
      setLoading(true)
      getMessages(activeConversationId, prevLen, 50)
        .then((r) => {
          if (r.data.length < 50) setHasMore(false)
          if (r.data.length > 0) {
            setMessages(activeConversationId, [...r.data, ...convoMessages])
          }
        })
        .finally(() => setLoading(false))
    }
  }, [activeConversationId, convoMessages, loading, hasMore])

  const handleSend = (content) => {
    if (!content.trim() || !activeConversationId) return
    sendWsMessage?.({
      type: 'message',
      conversation_id: activeConversationId,
      content: content.trim(),
    })
  }

  const handleTyping = (isTyping) => {
    sendWsMessage?.({
      type: isTyping ? 'typing' : 'stop_typing',
      conversation_id: activeConversationId,
    })
  }

  if (!activeConversationId) {
    return (
      <div className="chat-window-empty">
        <div className="chat-empty-icon">💬</div>
        <h3>Welcome to Messages</h3>
        <p>Select a conversation or start a new one to begin chatting</p>
      </div>
    )
  }

  return (
    <div className="chat-window">
      {/* Header */}
      <div className="chat-window-header">
        <div className="chat-header-user">
          <div className="chat-header-avatar-wrap">
            <div className="chat-header-avatar">
              {otherEmail[0]?.toUpperCase()}
            </div>
            {isOnline && <span className="chat-online-dot" />}
          </div>
          <div className="chat-header-info">
            <div className="chat-header-name">{otherEmail}</div>
            <div className="chat-header-status">
              {typingEmail ? (
                <span className="chat-typing-text">typing…</span>
              ) : isOnline ? (
                <span className="chat-online-text">Online</span>
              ) : (
                <span className="chat-offline-text">Offline</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div
        className="chat-messages-area"
        ref={containerRef}
        onScroll={handleScroll}
      >
        {loading && (
          <div className="chat-loading-msgs">
            <span className="spinner" style={{ width: 20, height: 20 }} />
          </div>
        )}
        {convoMessages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isMine={msg.sender_email === myEmail}
          />
        ))}
        {typingEmail && <TypingIndicator email={typingEmail} />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <MessageInput onSend={handleSend} onTyping={handleTyping} />
    </div>
  )
}
