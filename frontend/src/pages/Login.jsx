import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { login as apiLogin, register as apiRegister } from '../api/api'

const FEATURES = [
  { icon: '🤖', text: 'AI Mentorship' },
  { icon: '📊', text: 'Career Analytics' },
  { icon: '🌐', text: 'Network Graph' },
]

export default function Login() {
  const [tab, setTab] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      if (tab === 'register') {
        await apiRegister(email, password)
        setSuccess('Account created! Please log in.')
        setTab('login')
        setPassword('')
        return
      }
      const res = await apiLogin(email, password)
      login(res.data.access_token, email, res.data.role)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  // Password strength
  const getStrength = (p) => {
    if (!p) return { level: 0, label: '', color: '' }
    let score = 0
    if (p.length >= 6) score++
    if (p.length >= 10) score++
    if (/[A-Z]/.test(p)) score++
    if (/[0-9]/.test(p)) score++
    if (/[^A-Za-z0-9]/.test(p)) score++
    if (score <= 1) return { level: 20, label: 'Weak', color: '#ef4444' }
    if (score <= 2) return { level: 40, label: 'Fair', color: '#f59e0b' }
    if (score <= 3) return { level: 60, label: 'Good', color: '#f59e0b' }
    if (score <= 4) return { level: 80, label: 'Strong', color: '#10b981' }
    return { level: 100, label: 'Excellent', color: '#06b6d4' }
  }

  const strength = getStrength(password)

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-logo">
            <div className="logo-circle">🎓</div>
            <h1>AlumniSphere</h1>
            <p>AI-Powered Alumni Network</p>
          </div>

          <div className="auth-tabs">
            <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError(''); setSuccess('') }}>Log In</button>
            <button className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => { setTab('register'); setError(''); setSuccess('') }}>Register</button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Email</label>
              <input
                className="input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input
                className="input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              {tab === 'register' && password && (
                <div style={{ marginTop: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>Password strength</span>
                    <span style={{ fontSize: 11, color: strength.color, fontWeight: 600 }}>{strength.label}</span>
                  </div>
                  <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
                    <div style={{ width: `${strength.level}%`, height: '100%', background: strength.color, borderRadius: 2, transition: 'all 0.3s' }} />
                  </div>
                </div>
              )}
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: 8, padding: '12px', fontSize: 15 }}>
              {loading ? <span className="spinner" /> : tab === 'register' ? '✨ Create Account' : '🚀 Log In'}
            </button>
          </form>
        </div>

        {/* Feature highlights */}
        <div className="auth-features">
          {FEATURES.map(f => (
            <div className="auth-feature" key={f.text}>
              <div className="auth-feature-icon">{f.icon}</div>
              <div className="auth-feature-text">{f.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
