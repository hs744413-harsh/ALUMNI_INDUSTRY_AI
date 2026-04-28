import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'

const navItems = [
  { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { to: '/alumni',    icon: '🎓', label: 'Alumni Network' },
  { to: '/jobs',      icon: '💼', label: 'Jobs' },
  { to: '/events',    icon: '📅', label: 'Events' },
  { to: '/messages',  icon: '💬', label: 'Messages' },
  { to: '/chat',      icon: '🤖', label: 'AI Assistant' },
  { to: '/resume',    icon: '📄', label: 'Resume AI' },
  { to: '/admin',     icon: '⚙️', label: 'Admin' },
]

export default function Layout() {
  const { email, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="layout">
      {/* Mobile hamburger */}
      <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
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

        <nav>
          {navItems.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeSidebar}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar">{email?.[0]?.toUpperCase() || 'U'}</div>
            <div>
              <span className="user-email">{email}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <span className="status-dot online" />
                <span style={{ fontSize: 10, color: 'var(--text-dim)' }}>Online</span>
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
