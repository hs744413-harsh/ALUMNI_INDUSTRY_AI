import axios from 'axios'

const BASE = 'http://localhost:8000'

const api = axios.create({ baseURL: BASE })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('as_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Conversations ──────────────────────────────────────────
export const getConversations = () => api.get('/messaging/conversations')

export const createConversation = (participantEmail) =>
  api.post('/messaging/conversations', { participant_email: participantEmail })

// ── Messages ───────────────────────────────────────────────
export const getMessages = (convoId, skip = 0, limit = 50) =>
  api.get(`/messaging/conversations/${convoId}/messages?skip=${skip}&limit=${limit}`)

export const sendMessageRest = (convoId, content) =>
  api.post(`/messaging/conversations/${convoId}/messages`, { content })

export const markSeen = (convoId) =>
  api.patch(`/messaging/conversations/${convoId}/seen`)

// ── Users (for new conversation) ───────────────────────────
export const searchUsers = (q = '') =>
  api.get(`/messaging/users?q=${encodeURIComponent(q)}`)
