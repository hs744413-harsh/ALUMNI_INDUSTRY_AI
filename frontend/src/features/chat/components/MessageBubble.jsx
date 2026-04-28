function formatTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function StatusIcon({ status, isMine }) {
  if (!isMine) return null
  switch (status) {
    case 'seen':
      return <span className="msg-status seen" title="Seen">✓✓</span>
    case 'delivered':
      return <span className="msg-status delivered" title="Delivered">✓✓</span>
    case 'sent':
    default:
      return <span className="msg-status sent" title="Sent">✓</span>
  }
}

export default function MessageBubble({ message, isMine }) {
  return (
    <div className={`msg-row ${isMine ? 'mine' : 'theirs'}`}>
      <div className={`msg-bubble ${isMine ? 'mine' : 'theirs'}`}>
        <div className="msg-content">{message.content}</div>
        <div className="msg-meta">
          <span className="msg-time">{formatTime(message.created_at)}</span>
          <StatusIcon status={message.status} isMine={isMine} />
        </div>
      </div>
    </div>
  )
}
