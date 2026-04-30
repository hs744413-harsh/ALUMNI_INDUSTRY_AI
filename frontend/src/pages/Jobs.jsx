import { useEffect, useState } from 'react'
import { getJobs, addJob, updateJob, deleteJob } from '../api/api'

const BLANK = { title: '', company: '', description: '', location: '', posted_by: '' }

const JOB_TYPES = ['Full-time', 'Remote', 'Internship', 'Contract', 'Hybrid']
const COMPANY_ICONS = { Google: '🔵', Microsoft: '🟦', Amazon: '📦', Meta: '🟣', Netflix: '🔴', Apple: '🍎', Flipkart: '🛒', 'Goldman Sachs': '💰', NVIDIA: '🟩', Adobe: '🔺', Uber: '🚗', Stripe: '💳', Deloitte: '📊' }

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm] = useState(BLANK)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  const fetchJobs = () => getJobs().then(r => {
    // New API returns { items: [...], total, skip, limit }
    const payload = r.data
    const list = (payload && Array.isArray(payload.items)) ? payload.items : (Array.isArray(payload) ? payload : [])
    setJobs(list)
    setFiltered(list)
  })

  useEffect(() => { fetchJobs() }, [])

  const handleSearch = (e) => {
    const q = e.target.value.toLowerCase()
    setSearch(e.target.value)
    setFiltered(jobs.filter(j =>
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      (j.location || '').toLowerCase().includes(q)
    ))
  }

  const openAdd = () => {
    setEditTarget(null)
    setForm(BLANK)
    setError('')
    setShowModal(true)
  }

  const openEdit = (job) => {
    setEditTarget(job)
    setForm({
      title: job.title,
      company: job.company,
      description: job.description,
      location: job.location || '',
      posted_by: job.posted_by || '',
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
        await updateJob(editTarget.id, form)
      } else {
        await addJob(form)
      }
      setShowModal(false)
      setForm(BLANK)
      fetchJobs()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save job')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this job?')) return
    await deleteJob(id)
    fetchJobs()
  }

  const getJobType = (job) => {
    const loc = (job.location || '').toLowerCase()
    if (loc.includes('remote')) return 'Remote'
    if (job.title.toLowerCase().includes('intern')) return 'Internship'
    return 'Full-time'
  }

  const typeBadgeColor = { 'Full-time': 'badge-blue', 'Remote': 'badge-green', 'Internship': 'badge-orange', 'Contract': 'badge-purple', 'Hybrid': 'badge-cyan' }

  // Check if job is recent (< 7 days)
  const isNew = (job) => {
    if (!job.created_at) return false
    const diff = Date.now() - new Date(job.created_at).getTime()
    return diff < 7 * 24 * 60 * 60 * 1000
  }

  return (
    <div>
      <div className="page-header">
        <h1>💼 Jobs Board</h1>
        <p>Opportunities posted by alumni and partners</p>
      </div>

      <div className="search-bar">
        <input
          className="input"
          placeholder="Search by title, company, location…"
          value={search}
          onChange={handleSearch}
          style={{ maxWidth: 360 }}
        />
        <span style={{ color: 'var(--text-muted)', fontSize: 14, fontWeight: 600 }}>
          {filtered.length} job{filtered.length !== 1 ? 's' : ''}
        </span>
        <button className="btn btn-primary" onClick={openAdd} style={{ marginLeft: 'auto' }}>+ Post Job</button>
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">💼</div>
          <h3>{search ? 'No matching jobs' : 'No jobs yet'}</h3>
          <p>{search ? 'Try a different search term' : 'Be the first to post an opportunity'}</p>
        </div>
      )}

      <div className="grid-auto">
        {filtered.map((job) => {
          const jobType = getJobType(job)
          const companyIcon = COMPANY_ICONS[job.company] || '🏢'
          const expanded = expandedId === job.id

          return (
            <div className="card" key={job.id}>
              {/* Header */}
              <div style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: 'rgba(255,153,51,0.10)', border: '1px solid rgba(255,153,51,0.18)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 22, flexShrink: 0
                }}>
                  {companyIcon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <div style={{ fontWeight: 700, fontSize: 17, letterSpacing: '-0.2px' }}>{job.title}</div>
                    {isNew(job) && <span className="badge badge-pink" style={{ fontSize: 9 }}>NEW</span>}
                  </div>
                  <div style={{ color: 'var(--accent-saffron)', fontSize: 14, fontWeight: 600 }}>{job.company}</div>
                </div>
              </div>

              {/* Meta */}
              <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                <span className={`badge ${typeBadgeColor[jobType] || 'badge-blue'}`}>{jobType}</span>
                {job.location && (
                  <span style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    📍 {job.location}
                  </span>
                )}
              </div>

              {/* Description */}
              <p style={{
                fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 12,
                ...(!expanded ? { display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' } : {})
              }}>
                {job.description}
              </p>
              {job.description.length > 150 && (
                <button className="btn-ghost" style={{ fontSize: 12, color: 'var(--accent-saffron)', marginBottom: 12, padding: 0, cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'inherit', fontWeight: 600 }}
                  onClick={() => setExpandedId(expanded ? null : job.id)}>
                  {expanded ? 'Show less ↑' : 'Read more ↓'}
                </button>
              )}

              {job.posted_by && (
                <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  👤 {job.posted_by}
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8, borderTop: '1px solid var(--border)', paddingTop: 14, marginTop: 4 }}>
                <button className="btn btn-primary" style={{ fontSize: 12, padding: '7px 16px' }}>Apply Now →</button>
                <button className="btn btn-outline" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => openEdit(job)}>✏️</button>
                <button className="btn btn-danger" style={{ fontSize: 12, padding: '6px 12px', marginLeft: 'auto' }} onClick={() => handleDelete(job.id)}>🗑️</button>
              </div>
            </div>
          )
        })}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editTarget ? '✏️ Edit Job' : '📝 Post a Job'}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              {[
                ['title','Job Title','text','e.g. Software Engineer'],
                ['company','Company','text','e.g. Google'],
                ['location','Location','text','e.g. Bangalore, India / Remote'],
                ['posted_by','Posted By','text','e.g. John Doe (Alumni)'],
              ].map(([k, l, t, p]) => (
                <div className="input-group" key={k}>
                  <label>{l}</label>
                  <input className="input" type={t} placeholder={p} value={form[k]} onChange={e => setForm({...form, [k]: e.target.value})} required={k === 'title' || k === 'company'} />
                </div>
              ))}
              <div className="input-group">
                <label>Description</label>
                <textarea className="input" rows={4} placeholder="Job description, requirements, skills needed…" value={form.description} onChange={e => setForm({...form, description: e.target.value})} required style={{ resize: 'vertical' }} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner" /> : editTarget ? 'Save Changes' : 'Post Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
