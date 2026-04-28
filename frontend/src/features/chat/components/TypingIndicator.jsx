export default function TypingIndicator({ email }) {
  return (
    <div className="msg-row theirs">
      <div className="msg-bubble theirs typing-bubble">
        <div className="typing-dots">
          <span /><span /><span />
        </div>
        <span className="typing-label">{email.split('@')[0]} is typing</span>
      </div>
    </div>
  )
}
