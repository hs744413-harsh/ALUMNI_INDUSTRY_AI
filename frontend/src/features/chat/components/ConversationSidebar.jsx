import { useState, useEffect, useRef } from 'react'
import useChatStore from '../store/useChatStore'
import { getConversations, searchUsers, createConversation } from '../services/chatService'

function formatRelativeTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now - d
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'now'
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d`
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export default function ConversationSidebar({ onSelectConversation }) {
  const {
    conversations,
    setConversations,
    activeConversationId,
    setActiveConversation,
    onlineUsers,
    unreadCounts,
    clearUnread,
    addConversation,
  } = useChatStore()

  const [search, setSearch] = useState('')
  const [showNewChat, setShowNewChat] = useState(false)
  const [userSearch, setUserSearch] = useState('')
  const [userResults, setUserResults] = useState([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  const myEmail = localStorage.getItem('as_email')
  const searchTimer = useRef(null)

  useEffect(() => {
    getConversations()
      .then((r) => setConversations(r.data))
      .catch(() => {})
  }, [])

  // Debounced user search
  useEffect(() => {
    clearTimeout(searchTimer.current)
    if (!userSearch.trim()) {
      setUserResults([])
      return
    }
    setLoadingUsers(true)
    searchTimer.current = setTimeout(() => {
      searchUsers(userSearch)
        .then((r) => setUserResults(r.data))
        .catch(() => setUserResults([]))
        .finally(() => setLoadingUsers(false))
    }, 300)
    return () => clearTimeout(searchTimer.current)
  }, [userSearch])

  const handleSelectConvo = (convo) => {
    setActiveConversation(convo.id)
    clearUnread(convo.id)
    onSelectConversation?.(convo)
  }

  const handleStartChat = async (userEmail) => {
    try {
      const res = await createConversation(userEmail)
      addConversation(res.data)
      setActiveConversation(res.data.id)
      clearUnread(res.data.id)
      setShowNewChat(false)
      setUserSearch('')
      onSelectConversation?.(res.data)
    } catch (err) {
      console.error('Failed to create conversation:', err)
    }
  }

  const getOtherEmail = (convo) =>
    convo.participant_1 === myEmail ? convo.participant_2 : convo.participant_1

  const filteredConvos = search
    ? conversations.filter((c) => {
        const other = getOtherEmail(c)
        return other.toLowerCase().includes(search.toLowerCase())
      })
    : conversations

  return (
    <div className="chat-sidebar">
      {/* Header */}
      <div className="chat-sidebar-header">
        <h2>💬 Messages</h2>
        <button
          className="chat-new-btn"
          onClick={() => setShowNewChat(!showNewChat)}
          title="New conversation"
        >
          {showNewChat ? '✕' : '✏️'}
        </button>
      </div>

      {/* New chat panel */}
      {showNewChat && (
        <div className="chat-new-panel">
          <input
            className="chat-search-input"
            placeholder="Search users by email…"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            autoFocus
          />
          <div className="chat-user-results">
            {loadingUsers && (
              <div className="chat-loading-sm">
                <span className="spinner" style={{ width: 16, height: 16 }} />
              </div>
            )}
            {userResults.map((u) => (
              <button
                key={u.email}
                className="chat-user-result-item"
                onClick={() => handleStartChat(u.email)}
              >
                <div className="chat-avatar-sm">
                  {u.email[0].toUpperCase()}
                </div>
                <div className="chat-user-result-info">
                  <span className="chat-user-result-email">{u.email}</span>
                  <span className="chat-user-result-role">{u.role}</span>
                </div>
                {onlineUsers.includes(u.email) && (
                  <span className="status-dot online" />
                )}
              </button>
            ))}
            {!loadingUsers && userSearch && userResults.length === 0 && (
              <div className="chat-no-results">No users found</div>
            )}
          </div>
        </div>
      )}

      {/* Search conversations */}
      {!showNewChat && (
        <div className="chat-sidebar-search">
          <input
            className="chat-search-input"
            placeholder="Search conversations…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {/* Conversation list */}
      <div className="chat-convo-list">
        {filteredConvos.length === 0 && !showNewChat && (
          <div className="chat-empty-sidebar">
            <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
            <p>No conversations yet</p>
            <button
              className="chat-start-btn"
              onClick={() => setShowNewChat(true)}
            >
              Start a conversation
            </button>
          </div>
        )}
        {filteredConvos.map((convo) => {
          const other = getOtherEmail(convo)
          const isActive = activeConversationId === convo.id
          const isOnline = onlineUsers.includes(other)
          const unread = unreadCounts[convo.id] || 0

          return (
            <button
              key={convo.id}
              className={`chat-convo-item ${isActive ? 'active' : ''}`}
              onClick={() => handleSelectConvo(convo)}
            >
              <div className="chat-convo-avatar-wrap">
                <div className="chat-convo-avatar">
                  {other[0].toUpperCase()}
                </div>
                {isOnline && <span className="chat-online-dot" />}
              </div>
              <div className="chat-convo-info">
                <div className="chat-convo-top">
                  <span className="chat-convo-name">{other}</span>
                  <span className="chat-convo-time">
                    {formatRelativeTime(convo.last_message_at)}
                  </span>
                </div>
                <div className="chat-convo-bottom">
                  <span className="chat-convo-preview">
                    {convo.last_message_text || 'No messages yet'}
                  </span>
                  {unread > 0 && (
                    <span className="chat-unread-badge">{unread}</span>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
