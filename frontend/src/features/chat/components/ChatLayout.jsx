import { useState } from 'react'
import useWebSocket from '../hooks/useWebSocket'
import ConversationSidebar from './ConversationSidebar'
import ChatWindow from './ChatWindow'
import './chat.css'

export default function ChatLayout() {
  const { sendWsMessage } = useWebSocket()
  const [mobileShowChat, setMobileShowChat] = useState(false)

  const handleSelectConversation = () => {
    setMobileShowChat(true)
  }

  const handleBack = () => {
    setMobileShowChat(false)
  }

  return (
    <div className="chat-layout">
      <div className={`chat-sidebar-wrap ${mobileShowChat ? 'mobile-hidden' : ''}`}>
        <ConversationSidebar onSelectConversation={handleSelectConversation} />
      </div>
      <div className={`chat-main-wrap ${!mobileShowChat ? 'mobile-hidden' : ''}`}>
        {mobileShowChat && (
          <button className="chat-back-btn" onClick={handleBack}>
            ← Back
          </button>
        )}
        <ChatWindow sendWsMessage={sendWsMessage} />
      </div>
    </div>
  )
}
