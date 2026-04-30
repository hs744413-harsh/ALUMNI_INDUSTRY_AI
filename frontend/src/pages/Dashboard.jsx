import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { getStats } from '../api/api'
import { useAuth } from '../context/AuthContext'

// Animated counter hook
function useCounter(target, duration = 1200) {
  const [count, setCount] = useState(0)
  const ref = useRef()

  useEffect(() => {
    if (target == null || target === 0) { setCount(0); return }
    let start = 0
    const step = target / (duration / 16)
    ref.current = setInterval(() => {
      start += step
      if (start >= target) {
        setCount(target)
        clearInterval(ref.current)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(ref.current)
  }, [target, duration])

  return count
}

function AnimatedStat({ value, color, label, icon, bg }) {
  const count = useCounter(value)
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg }}>
        <span style={{ fontSize: 24 }}>{icon}</span>
      </div>
      <div className="stat-info">
        <h3 style={{ color }}>{count}</h3>
        <p>{label}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { email } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStats()
      .then(r => setStats(r.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false))
  }, [])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const statCards = [
    { label: 'Alumni',  value: stats?.counts?.alumni,  icon: '🎓', color: '#FF9933', bg: 'rgba(255,153,51,0.12)' },
    { label: 'Jobs',    value: stats?.counts?.jobs,    icon: '💼', color: '#22c55e', bg: 'rgba(19,136,8,0.12)'   },
    { label: 'Events',  value: stats?.counts?.events,  icon: '📅', color: '#818cf8', bg: 'rgba(59,91,219,0.12)'  },
    { label: 'Users',   value: stats?.counts?.users,   icon: '👤', color: '#FF6B00', bg: 'rgba(255,107,0,0.12)'  },
  ]

  const quickLinks = [
    { to: '/alumni', icon: '🎓', label: 'Search Alumni',  desc: 'Find mentors & connections',        badge: 'Popular',                    badgeCls: 'badge-saffron' },
    { to: '/chat',   icon: '🤖', label: 'AI Assistant',   desc: 'Chat with AlumniSphere AI',         badge: 'AI',                         badgeCls: 'badge-green'   },
    { to: '/resume', icon: '📄', label: 'Resume AI',      desc: 'Get career advice from your resume', badge: 'New',                        badgeCls: 'badge-navy'    },
    { to: '/jobs',   icon: '💼', label: 'Jobs Board',     desc: 'Explore opportunities',              badge: `${stats?.counts?.jobs ?? 0} Jobs`, badgeCls: 'badge-saffron' },
  ]

  return (
    <div>
      {/* Hero */}
      <div className="hero-banner">
        <h1>{greeting()}, {email?.split('@')[0] || 'User'} 👋</h1>
        <p>Welcome to AlumniSphere — your AI-powered alumni network with {stats?.counts?.alumni ?? '...'} professionals and counting.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {loading
          ? statCards.map(({ label }) => (
              <div className="stat-card" key={label}>
                <div className="stat-icon" style={{ background: 'rgba(255,255,255,0.04)' }} />
                <div className="stat-info">
                  <h3 style={{ color: 'var(--text-dim)' }}>–</h3>
                  <p>{label}</p>
                </div>
              </div>
            ))
          : statCards.map(s => <AnimatedStat key={s.label} {...s} />)
        }
      </div>

      {/* Quick Links */}
      <div className="section-header">
        <h2>⚡ Quick Actions</h2>
      </div>
      <div className="grid-2" style={{ marginBottom: 32 }}>
        {quickLinks.map(({ to, icon, label, desc, badge, badgeCls }) => (
          <Link key={to} to={to} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ fontSize: 36, width: 52, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  {label}
                  <span className={`badge ${badgeCls}`} style={{ fontSize: 9 }}>{badge}</span>
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>{desc}</div>
              </div>
              <span style={{ color: 'var(--accent-saffron)', fontSize: 18, opacity: 0.7 }}>→</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      {stats && (
        <div className="grid-3">
          {/* Recent Alumni */}
          <div className="card">
            <div className="section-header">
              <h2>🎓 Alumni</h2>
              <Link to="/alumni" style={{ fontSize: 13, color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600 }}>View all →</Link>
            </div>
            {stats.recent_alumni?.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No alumni yet.</p>}
            {stats.recent_alumni?.map((a, i) => (
              <div key={a.id} className="activity-item" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="activity-dot" style={{ background: '#FF9933', color: '#FF9933' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.company} · Batch {a.batch}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Recent Jobs */}
          <div className="card">
            <div className="section-header">
              <h2>💼 Jobs</h2>
              <Link to="/jobs" style={{ fontSize: 13, color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600 }}>View all →</Link>
            </div>
            {stats.recent_jobs?.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No jobs yet.</p>}
            {stats.recent_jobs?.map((j, i) => (
              <div key={j.id} className="activity-item" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="activity-dot" style={{ background: '#22c55e', color: '#22c55e' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{j.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{j.company}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Recent Events */}
          <div className="card">
            <div className="section-header">
              <h2>📅 Events</h2>
              <Link to="/events" style={{ fontSize: 13, color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600 }}>View all →</Link>
            </div>
            {stats.recent_events?.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No events yet.</p>}
            {stats.recent_events?.map((e, i) => (
              <div key={e.id} className="activity-item" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="activity-dot" style={{ background: '#818cf8', color: '#818cf8' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{e.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--accent-saffron)', opacity: 0.8 }}>{e.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
