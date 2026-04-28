import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { getAlumni, addAlumni, updateAlumni, deleteAlumni, getAlumniNetwork } from '../api/api'

function NetworkGraph({ data }) {
  const ref = useRef()

  useEffect(() => {
    if (!data || !data.nodes.length) return
    const el = ref.current
    const W = el.clientWidth || 800
    const H = 520

    d3.select(el).selectAll('*').remove()

    const svg = d3.select(el)
      .append('svg')
      .attr('width', W)
      .attr('height', H)

    // Background gradient
    const defs = svg.append('defs')
    const gradient = defs.append('radialGradient').attr('id', 'bg-grad')
    gradient.append('stop').attr('offset', '0%').attr('stop-color', 'rgba(59,130,246,0.05)')
    gradient.append('stop').attr('offset', '100%').attr('stop-color', 'transparent')
    svg.append('rect').attr('width', W).attr('height', H).attr('fill', 'url(#bg-grad)')

    const sim = d3.forceSimulation(data.nodes)
      .force('link', d3.forceLink(data.links).id(d => d.id).distance(90))
      .force('charge', d3.forceManyBody().strength(-250))
      .force('center', d3.forceCenter(W / 2, H / 2))

    const link = svg.append('g').selectAll('line')
      .data(data.links).join('line')
      .attr('stroke', 'rgba(59,130,246,0.12)')
      .attr('stroke-width', 1.5)

    const node = svg.append('g').selectAll('circle')
      .data(data.nodes).join('circle')
      .attr('r', d => d.group === 'company' ? 14 : 9)
      .attr('fill', d => d.group === 'company' ? '#f59e0b' : '#3b82f6')
      .attr('stroke', d => d.group === 'company' ? 'rgba(245,158,11,0.3)' : 'rgba(59,130,246,0.3)')
      .attr('stroke-width', 3)
      .style('cursor', 'pointer')
      .call(d3.drag()
        .on('start', (event, d) => { if (!event.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y })
        .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y })
        .on('end', (event, d) => { if (!event.active) sim.alphaTarget(0); d.fx = null; d.fy = null })
      )

    // Glow effect on hover
    node.on('mouseover', function() { d3.select(this).attr('stroke-width', 5) })
        .on('mouseout', function() { d3.select(this).attr('stroke-width', 3) })

    const label = svg.append('g').selectAll('text')
      .data(data.nodes).join('text')
      .text(d => d.id)
      .attr('font-size', 10)
      .attr('font-family', 'Inter, sans-serif')
      .attr('fill', 'rgba(255,255,255,0.6)')
      .attr('text-anchor', 'middle')
      .attr('dy', -18)
      .attr('font-weight', d => d.group === 'company' ? '700' : '400')

    sim.on('tick', () => {
      link.attr('x1', d => d.source.x).attr('y1', d => d.source.y)
          .attr('x2', d => d.target.x).attr('y2', d => d.target.y)
      node.attr('cx', d => d.x).attr('cy', d => d.y)
      label.attr('x', d => d.x).attr('y', d => d.y)
    })
  }, [data])

  return <div ref={ref} style={{ width: '100%', height: 520 }} />
}

const BLANK = { name: '', company: '', skills: '', branch: '', batch: '', linkedin: '' }
const BRANCHES = ['All', 'CSE', 'IT', 'ECE', 'ME', 'EE']

export default function AlumniNetwork() {
  const [alumni, setAlumni] = useState([])
  const [total, setTotal] = useState(0)
  const [graphData, setGraphData] = useState(null)
  const [search, setSearch] = useState('')
  const [branchFilter, setBranchFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm] = useState(BLANK)
  const [viewMode, setViewMode] = useState('list')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchAlumni = (q = '') => getAlumni(q).then(r => {
    // New API returns { items: [...], total, skip, limit }
    const payload = r.data
    if (payload && Array.isArray(payload.items)) {
      setAlumni(payload.items)
      setTotal(payload.total)
    } else if (Array.isArray(payload)) {
      setAlumni(payload)
      setTotal(payload.length)
    }
  })
  const fetchGraph  = ()       => getAlumniNetwork().then(r => setGraphData(r.data))

  useEffect(() => { fetchAlumni(); fetchGraph() }, [])

  const handleSearch = (e) => {
    setSearch(e.target.value)
    fetchAlumni(e.target.value)
  }

  const filteredAlumni = branchFilter === 'All'
    ? alumni
    : alumni.filter(a => a.branch === branchFilter)

  const openAdd = () => {
    setEditTarget(null)
    setForm(BLANK)
    setError('')
    setShowModal(true)
  }

  const openEdit = (alum) => {
    setEditTarget(alum)
    setForm({
      name: alum.name,
      company: alum.company,
      skills: alum.skills,
      branch: alum.branch,
      batch: String(alum.batch),
      linkedin: alum.linkedin || '',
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
        await updateAlumni(editTarget.id, { ...form, batch: parseInt(form.batch) })
      } else {
        await addAlumni({ ...form, batch: parseInt(form.batch) })
      }
      setShowModal(false)
      setForm(BLANK)
      fetchAlumni(search)
      fetchGraph()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save alumni')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this alumni?')) return
    await deleteAlumni(id)
    fetchAlumni(search)
    fetchGraph()
  }

  const colors = ['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ec4899','#06b6d4']

  return (
    <div>
      <div className="page-header">
        <h1>🎓 Alumni Network</h1>
        <p>Discover alumni mentors and explore the professional network · {total} profiles</p>
      </div>

      {/* Controls */}
      <div className="search-bar">
        <input className="input" placeholder="Search by name, company, skills…" value={search} onChange={handleSearch} style={{ maxWidth: 360 }} />
        <button className="btn btn-primary" onClick={openAdd}>+ Add Alumni</button>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
          <button className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setViewMode('list')} style={{ padding: '8px 14px', fontSize: 13 }}>📋 List</button>
          <button className={`btn ${viewMode === 'graph' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setViewMode('graph')} style={{ padding: '8px 14px', fontSize: 13 }}>🕸️ Graph</button>
        </div>
      </div>

      {/* Branch filters */}
      {viewMode === 'list' && (
        <div className="filter-pills">
          {BRANCHES.map(b => (
            <button key={b} className={`filter-pill ${branchFilter === b ? 'active' : ''}`} onClick={() => setBranchFilter(b)}>
              {b === 'All' ? '🏷️ All' : b}
            </button>
          ))}
        </div>
      )}

      {/* Graph View */}
      {viewMode === 'graph' && (
        <div className="graph-container" style={{ marginBottom: 24 }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 20, fontSize: 13, alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3b82f6', display: 'inline-block' }} />
              Alumni
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} />
              Company
            </span>
            <span style={{ color: 'var(--text-dim)', marginLeft: 'auto' }}>Drag nodes to explore</span>
          </div>
          {graphData ? <NetworkGraph data={graphData} /> : <div className="empty-state"><p>No data</p></div>}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <>
          {filteredAlumni.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">🎓</div>
              <h3>No alumni found</h3>
              <p>{search ? 'Try a different search term' : 'Add the first alumni to get started'}</p>
            </div>
          )}
          <div className="grid-auto">
            {filteredAlumni.map((a, i) => (
              <div className="card" key={a.id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%',
                    background: `linear-gradient(135deg, ${colors[i % colors.length]}, ${colors[(i+2) % colors.length]})`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: 20, flexShrink: 0,
                    boxShadow: `0 4px 16px ${colors[i % colors.length]}33`,
                    border: '2px solid rgba(255,255,255,0.1)'
                  }}>
                    {a.name?.[0]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.2px' }}>{a.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--accent-blue)', fontWeight: 500 }}>{a.company}</div>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, display: 'flex', gap: 12 }}>
                  <span>📚 {a.branch}</span>
                  <span>🎓 Batch {a.batch}</span>
                </div>
                <div style={{ marginBottom: 14 }}>
                  {a.skills?.split(',').map(s => <span key={s} className="skill-tag">{s.trim()}</span>)}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {a.linkedin && <a href={a.linkedin} target="_blank" rel="noreferrer" className="btn btn-outline" style={{ fontSize: 12, padding: '6px 12px' }}>🔗 LinkedIn</a>}
                  <button className="btn btn-outline" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => openEdit(a)}>✏️ Edit</button>
                  <button className="btn btn-danger" style={{ fontSize: 12, padding: '6px 12px', marginLeft: 'auto' }} onClick={() => handleDelete(a.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editTarget ? '✏️ Edit Alumni' : '➕ Add Alumni'}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              {[
                ['name','Full Name','text','e.g. Priya Sharma'],
                ['company','Company','text','e.g. Google'],
                ['skills','Skills (comma-separated)','text','e.g. Python, Machine Learning, AI'],
                ['branch','Branch','text','e.g. CSE'],
                ['batch','Batch Year','number','e.g. 2022'],
                ['linkedin','LinkedIn URL (optional)','url','https://linkedin.com/in/...'],
              ].map(([key, label, type, placeholder]) => (
                <div className="input-group" key={key}>
                  <label>{label}</label>
                  <input className="input" type={type} placeholder={placeholder} value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})} required={key !== 'linkedin'} />
                </div>
              ))}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner" /> : editTarget ? 'Save Changes' : '+ Add Alumni'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
