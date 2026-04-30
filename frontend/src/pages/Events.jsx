import { useEffect, useState } from 'react'
import { getEvents, addEvent, updateEvent, deleteEvent } from '../api/api'

const BLANK = { name: '', location: '', date: '', description: '' }
const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']

function getCountdown(dateStr) {
  const now = new Date()
  const target = new Date(dateStr)
  const diff = target - now
  if (diff <= 0) return null
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const mins = Math.floor((diff / (1000 * 60)) % 60)
  return { days, hours, mins }
}

function DateBox({ dateStr, isPast }) {
  const d = new Date(dateStr)
  const day = d.getDate()
  const month = MONTHS[d.getMonth()] || '???'
  return (
    <div className={`date-box ${isPast ? 'past' : ''}`}>
      <div className="date-box-month">{month}</div>
      <div className="date-box-day">{day}</div>
    </div>
  )
}

function CountdownDisplay({ dateStr }) {
  const [cd, setCd] = useState(getCountdown(dateStr))

  useEffect(() => {
    const timer = setInterval(() => setCd(getCountdown(dateStr)), 60000)
    return () => clearInterval(timer)
  }, [dateStr])

  if (!cd) return null

  return (
    <div className="countdown">
      <div className="countdown-unit">
        <div className="countdown-value">{cd.days}</div>
        <div className="countdown-label">Days</div>
      </div>
      <div className="countdown-unit">
        <div className="countdown-value">{cd.hours}</div>
        <div className="countdown-label">Hrs</div>
      </div>
      <div className="countdown-unit">
        <div className="countdown-value">{cd.mins}</div>
        <div className="countdown-label">Min</div>
      </div>
    </div>
  )
}

export default function Events() {
  const [events, setEvents] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm] = useState(BLANK)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchEvents = () => getEvents().then(r => {
    // New API returns { items: [...], total, skip, limit }
    const payload = r.data
    const list = (payload && Array.isArray(payload.items)) ? payload.items : (Array.isArray(payload) ? payload : [])
    setEvents(list)
  })
  useEffect(() => { fetchEvents() }, [])

  const formatDate = (dateStr) => {
    try { return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) }
    catch { return dateStr }
  }

  const openAdd = () => {
    setEditTarget(null)
    setForm(BLANK)
    setError('')
    setShowModal(true)
  }

  const openEdit = (ev) => {
    setEditTarget(ev)
    setForm({
      name: ev.name,
      location: ev.location,
      date: ev.date,
      description: ev.description || '',
    })
    setError('')
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (editTarget) {
        await updateEvent(editTarget.id, form)
      } else {
        await addEvent(form)
      }
      setShowModal(false)
      setForm(BLANK)
      fetchEvents()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save event')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return
    await deleteEvent(id)
    fetchEvents()
  }

  const now = new Date()
  const upcoming = events.filter(e => new Date(e.date) >= now)
  const past     = events.filter(e => new Date(e.date)  < now)

  // Mock attendee counts
  const getAttendees = (id) => ((id * 17 + 23) % 80) + 20

  return (
    <div>
      <div className="page-header">
        <h1>📅 Events</h1>
        <p>Alumni meetups, webinars, hackathons, and networking events</p>
      </div>

      <div className="search-bar">
        <span style={{ color: 'var(--text-muted)', fontSize: 14, fontWeight: 600 }}>
          {upcoming.length} upcoming · {past.length} past
        </span>
        <button className="btn btn-primary" onClick={openAdd} style={{ marginLeft: 'auto' }}>+ Create Event</button>
      </div>

      {events.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <h3>No events yet</h3>
          <p>Create an event to bring alumni together</p>
        </div>
      )}

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <>
          <div className="section-header">
            <h2 style={{ color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="status-dot online" /> Upcoming Events
            </h2>
          </div>
          <div className="grid-auto" style={{ marginBottom: 32 }}>
            {upcoming.map(ev => {
              const attendees = getAttendees(ev.id)
              return (
                <div className="card" key={ev.id}>
                  <div style={{ display: 'flex', gap: 16, marginBottom: 14 }}>
                    <DateBox dateStr={ev.date} isPast={false} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4, letterSpacing: '-0.2px' }}>{ev.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>📍 {ev.location}</div>
                    </div>
                    <span className="badge badge-green">Upcoming</span>
                  </div>

                  {ev.description && (
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.7 }}>{ev.description}</p>
                  )}

                  {/* Countdown */}
                  <CountdownDisplay dateStr={ev.date} />

                  {/* Attendees bar */}
                  <div style={{ marginTop: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>👥 {attendees} registered</span>
                      <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>{Math.min(attendees, 100)}/100 spots</span>
                    </div>
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.04)', borderRadius: 2 }}>
                      <div style={{ width: `${Math.min(attendees, 100)}%`, height: '100%', background: 'var(--grad-primary)', borderRadius: 2, transition: 'width 0.5s' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    <button className="btn btn-primary" style={{ fontSize: 12, padding: '7px 16px' }}>🎟️ RSVP</button>
                    <button className="btn btn-outline" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => openEdit(ev)}>✏️</button>
                    <button className="btn btn-danger" style={{ fontSize: 12, padding: '6px 12px', marginLeft: 'auto' }} onClick={() => handleDelete(ev.id)}>🗑️</button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Divider */}
      {upcoming.length > 0 && past.length > 0 && <hr className="divider" style={{ marginBottom: 24 }} />}

      {/* Past */}
      {past.length > 0 && (
        <>
          <div className="section-header">
            <h2 style={{ color: 'var(--text-muted)' }}>📋 Past Events</h2>
          </div>
          <div className="grid-auto">
            {past.map(ev => (
              <div className="card" key={ev.id} style={{ opacity: 0.7 }}>
                <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
                  <DateBox dateStr={ev.date} isPast={true} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{ev.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>📍 {ev.location}</div>
                  </div>
                  <span className="badge" style={{ background: 'rgba(100,116,139,0.12)', color: '#94a3b8', border: '1px solid rgba(100,116,139,0.2)' }}>Past</span>
                </div>
                {ev.description && <p style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.7, marginBottom: 12 }}>{ev.description}</p>}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-outline" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => openEdit(ev)}>✏️</button>
                  <button className="btn btn-danger" style={{ fontSize: 12, padding: '6px 12px', marginLeft: 'auto' }} onClick={() => handleDelete(ev.id)}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editTarget ? '✏️ Edit Event' : '🎉 Create Event'}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Event Name</label>
                <input className="input" placeholder="e.g. Alumni Reunion 2026" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="input-group">
                <label>Location</label>
                <input className="input" placeholder="e.g. IIT Delhi / Online" value={form.location} onChange={e => setForm({...form, location: e.target.value})} required />
              </div>
              <div className="input-group">
                <label>Date</label>
                <input className="input" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
              </div>
              <div className="input-group">
                <label>Description (optional)</label>
                <textarea className="input" rows={3} placeholder="Event details…" value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ resize: 'vertical' }} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner" /> : editTarget ? 'Save Changes' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
