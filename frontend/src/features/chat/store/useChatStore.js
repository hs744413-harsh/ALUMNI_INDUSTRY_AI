import { create } from 'zustand'

const useChatStore = create((set, get) => ({
  // ── Conversations ──────────────────────────────────────
  conversations: [],
  activeConversationId: null,

  setConversations: (convos) => set({ conversations: convos }),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  updateConversation: (id, updates) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    })),

  addConversation: (convo) =>
    set((state) => {
      if (state.conversations.find((c) => c.id === convo.id)) return state
      return { conversations: [convo, ...state.conversations] }
    }),

  // ── Messages (keyed by conversation ID) ────────────────
  messages: {},

  setMessages: (convoId, msgs) =>
    set((state) => ({
      messages: { ...state.messages, [convoId]: msgs },
    })),

  addMessage: (convoId, msg) =>
    set((state) => {
      const existing = state.messages[convoId] || []
      // Prevent duplicates by ID
      if (existing.find((m) => m.id === msg.id)) return state
      return {
        messages: { ...state.messages, [convoId]: [...existing, msg] },
      }
    }),

  markConversationSeen: (convoId, email) =>
    set((state) => {
      const existing = state.messages[convoId] || []
      return {
        messages: {
          ...state.messages,
          [convoId]: existing.map((m) =>
            m.sender_email !== email && m.status !== 'seen'
              ? { ...m, status: 'seen' }
              : m
          ),
        },
      }
    }),

  // ── Online users ───────────────────────────────────────
  onlineUsers: [],
  setOnlineUsers: (users) => set({ onlineUsers: users }),

  // ── Typing ─────────────────────────────────────────────
  typingUsers: {},
  setTyping: (convoId, email, isTyping) =>
    set((state) => ({
      typingUsers: {
        ...state.typingUsers,
        [convoId]: isTyping ? email : null,
      },
    })),

  // ── Unread counts ──────────────────────────────────────
  unreadCounts: {},
  incrementUnread: (convoId) =>
    set((state) => ({
      unreadCounts: {
        ...state.unreadCounts,
        [convoId]: (state.unreadCounts[convoId] || 0) + 1,
      },
    })),
  clearUnread: (convoId) =>
    set((state) => ({
      unreadCounts: { ...state.unreadCounts, [convoId]: 0 },
    })),

  // ── WebSocket ref ──────────────────────────────────────
  ws: null,
  setWs: (ws) => set({ ws }),
}))

export default useChatStore
