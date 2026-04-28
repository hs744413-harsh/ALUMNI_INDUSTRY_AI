import { useEffect, useState } from 'react'
import { getAdminStats } from '../api/api'

function MiniSparkline({ values }) {
  const max = Math.max(...values, 1)
  return (
    <div className="sparkline">
      {values.map((v, i) => (
        <div
          key={i}
          className="sparkline-bar"
          style={{ height: `${(v / max) * 100}%`, animationDelay: `${i * 0.05}s` }}
        />
      ))}
    </div>
  )
}

export default function Admin() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [accessDenied, setAccessDenied] = useState(false)

  useEffect(() => {
    getAdminStats()
      .then(r => setStats(r.data))
      .catch(err => {
        if (err.response?.status === 403 || err.response?.status === 401) {
          setAccessDenied(true)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="empty-state">
      <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
      <p style={{ marginTop: 16, color: 'var(--text-muted)' }}>Loading admin data…</p>
    </div>
  )

  if (accessDenied) return (
    <div className="empty-state">
      <div className="empty-icon">🔒</div>
      <h3>Access Denied</h3>
      <p>You need <strong>admin</strong> role to view this page. Contact your administrator.</p>
    </div>
  )

  const counts = [
    { label: 'Total Alumni', value: stats?.counts?.alumni, icon: '🎓', color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', sparkline: [3, 5, 8, 7, 12, 15, stats?.counts?.alumni || 0] },
    { label: 'Active Jobs', value: stats?.counts?.jobs, icon: '💼', color: '#10b981', bg: 'rgba(16,185,129,0.12)', sparkline: [2, 4, 3, 6, 8, 10, stats?.counts?.jobs || 0] },
    { label: 'Events', value: stats?.counts?.events, icon: '📅', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', sparkline: [1, 3, 2, 5, 4, 8, stats?.counts?.events || 0] },
    { label: 'Registered Users', value: stats?.counts?.users, icon: '👤', color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', sparkline: [1, 2, 3, 2, 4, 5, stats?.counts?.users || 0] },
  ]

  const systemItems = [
    { key: 'Architecture', val: 'Modular Monolith v3.0', status: 'online' },
    { key: 'Backend', val: 'FastAPI + SQLAlchemy', status: 'online' },
    { key: 'AI Engine', val: 'Groq LLM (llama-3.3-70b)', status: 'online' },
    { key: 'Vector Search', val: 'FAISS + SentenceTransformers', status: 'online' },
    { key: 'Auth', val: 'JWT + RBAC', status: 'online' },
    { key: 'Database', val: 'SQLite (dev) / PostgreSQL (prod)', status: 'online' },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>⚙️ Admin Dashboard</h1>
        <p>Platform overview, analytics, and system health</p>
      </div>

      {/* Stats with sparklines */}
      <div className="stats-grid" style={{ marginBottom: 32 }}>
        {counts.map(({ label, value, icon, color, bg, sparkline }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon" style={{ background: bg }}>
              <span style={{ fontSize: 24 }}>{icon}</span>
            </div>
            <div className="stat-info" style={{ flex: 1 }}>
              <h3 style={{ color }}>{value ?? 0}</h3>
              <p>{label}</p>
            </div>
            <MiniSparkline values={sparkline} />
          </div>
        ))}
      </div>

      <div className="grid-3">
        {/* Recent Alumni */}
        <div className="card">
          <div className="section-header"><h2>🎓 Recent Alumni</h2></div>
          {stats?.recent_alumni?.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>None yet</p>
            : stats?.recent_alumni?.map((a, i) => (
              <div key={a.id} className="activity-item" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="activity-dot" style={{ background: '#3b82f6', color: '#3b82f6' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.company}</div>
                </div>
                <span className="badge badge-blue" style={{ fontSize: 9 }}>Batch {a.batch}</span>
              </div>
            ))
          }
        </div>

        {/* Recent Jobs */}
        <div className="card">
          <div className="section-header"><h2>💼 Recent Jobs</h2></div>
          {stats?.recent_jobs?.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>None yet</p>
            : stats?.recent_jobs?.map((j, i) => (
              <div key={j.id} className="activity-item" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="activity-dot" style={{ background: '#10b981', color: '#10b981' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{j.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{j.company}</div>
                </div>
              </div>
            ))
          }
        </div>

        {/* Recent Events */}
        <div className="card">
          <div className="section-header"><h2>📅 Recent Events</h2></div>
          {stats?.recent_events?.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>None yet</p>
            : stats?.recent_events?.map((e, i) => (
              <div key={e.id} className="activity-item" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="activity-dot" style={{ background: '#f59e0b', color: '#f59e0b' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{e.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--accent-orange)' }}>{e.date}</div>
                </div>
              </div>
            ))
          }
        </div>
      </div>

      {/* System Health */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="section-header"><h2>⚡ System Health</h2></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {systemItems.map(({ key, val, status }) => (
            <div key={key} style={{ padding: '12px 16px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-dim)', fontWeight: 600 }}>{key}</span>
                <span className="status-dot online" />
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{val}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
