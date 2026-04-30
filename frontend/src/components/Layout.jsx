import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'

const NAV_ITEMS = [
  { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { to: '/alumni',    icon: '🎓', label: 'Alumni Network' },
  { to: '/jobs',      icon: '💼', label: 'Jobs' },
  { to: '/events',    icon: '📅', label: 'Events' },
  { to: '/messages',  icon: '💬', label: 'Messages' },
  { to: '/chat',      icon: '🤖', label: 'AI Assistant' },
  { to: '/resume',    icon: '📄', label: 'Resume AI' },
]

// Admin-only nav items — only rendered when role === 'admin'
const ADMIN_NAV = [
  { to: '/admin', icon: '⚙️', label: 'Admin Panel', adminOnly: true },
]

export default function Layout() {
  const { email, role, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const isAdmin = role === 'admin'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const closeSidebar = () => setSidebarOpen(false)

  const allNavItems = isAdmin ? [...NAV_ITEMS, ...ADMIN_NAV] : NAV_ITEMS

  return (
    <div className="layout">
      {/* Mobile hamburger */}
      <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle menu">
        {sidebarOpen ? '✕' : '☰'}
      </button>

      {/* Overlay */}
      <div className={`sidebar-overlay ${sidebarOpen ? 'show' : ''}`} onClick={closeSidebar} />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">🎓</div>
          <span>AlumniSphere</span>
        </div>

        {/* India flag accent stripe */}
        <div className="india-stripe" aria-hidden="true" />

        <nav>
          {allNavItems.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeSidebar}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{icon}</span>
              {label}
              {to === '/admin' && <span className="badge badge-saffron" style={{ marginLeft: 'auto', fontSize: 9 }}>ADMIN</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar">{email?.[0]?.toUpperCase() || 'U'}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="user-email">{email}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <span className="status-dot online" />
                <span style={{ fontSize: 10, color: 'var(--text-dim)' }}>
                  {isAdmin ? '⚙️ Admin' : '● Online'}
                </span>
              </div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            🚪 Log Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
