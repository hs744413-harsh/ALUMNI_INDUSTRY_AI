import { useEffect, useRef, useCallback } from 'react'
import useChatStore from '../store/useChatStore'

const WS_BASE = 'ws://localhost:8000'
const MAX_RECONNECT_DELAY = 30000

export default function useWebSocket() {
  const wsRef = useRef(null)
  const reconnectTimer = useRef(null)
  const reconnectDelay = useRef(1000)
  const mountedRef = useRef(true)

  const {
    addMessage,
    setOnlineUsers,
    setTyping,
    updateConversation,
    activeConversationId,
    incrementUnread,
    markConversationSeen,
    setWs,
  } = useChatStore()

  const connect = useCallback(() => {
    const token = localStorage.getItem('as_token')
    if (!token) return

    // Close existing connection
    if (wsRef.current && wsRef.current.readyState <= 1) {
      wsRef.current.close()
    }

    const ws = new WebSocket(`${WS_BASE}/ws/chat?token=${token}`)
    wsRef.current = ws
    setWs(ws)

    ws.onopen = () => {
      console.log('🔌 WebSocket connected')
      reconnectDelay.current = 1000
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)

        switch (data.type) {
          case 'new_message':
            addMessage(data.conversation_id, {
              id: data.id,
              conversation_id: data.conversation_id,
              sender_email: data.sender_email,
              content: data.content,
              status: data.status,
              created_at: data.created_at,
            })
            updateConversation(data.conversation_id, {
              last_message_text: data.content,
              last_message_at: data.created_at,
            })
            // If this message is not from me and not in the active conversation, increment unread
            const myEmail = localStorage.getItem('as_email')
            const activeId = useChatStore.getState().activeConversationId
            if (data.sender_email !== myEmail && data.conversation_id !== activeId) {
              incrementUnread(data.conversation_id)
            }
            break

          case 'online_users':
            setOnlineUsers(data.users || [])
            break

          case 'typing':
            setTyping(data.conversation_id, data.email, true)
            break

          case 'stop_typing':
            setTyping(data.conversation_id, data.email, false)
            break

          case 'seen':
            markConversationSeen(data.conversation_id, data.email)
            break
        }
      } catch (err) {
        console.error('WS message parse error:', err)
      }
    }

    ws.onclose = (e) => {
      console.log('🔌 WebSocket disconnected', e.code)
      setWs(null)
      if (mountedRef.current && e.code !== 4001) {
        // Auto-reconnect with exponential backoff
        reconnectTimer.current = setTimeout(() => {
          reconnectDelay.current = Math.min(reconnectDelay.current * 2, MAX_RECONNECT_DELAY)
          connect()
        }, reconnectDelay.current)
      }
    }

    ws.onerror = () => {
      ws.close()
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true
    connect()

    return () => {
      mountedRef.current = false
      clearTimeout(reconnectTimer.current)
      if (wsRef.current) wsRef.current.close()
    }
  }, [connect])

  const sendWsMessage = useCallback((data) => {
    const ws = wsRef.current
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data))
    }
  }, [])

  return { sendWsMessage }
}
