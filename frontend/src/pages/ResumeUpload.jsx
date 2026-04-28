import { useState, useRef } from 'react'
import { uploadResume } from '../api/api'

const STEPS = [
  { label: 'Upload', icon: '📤' },
  { label: 'Analyze', icon: '🔍' },
  { label: 'Results', icon: '✨' },
]

export default function ResumeUpload() {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  const currentStep = result ? 2 : loading ? 1 : 0

  const handleFile = (f) => {
    if (f && f.type === 'application/pdf') {
      setFile(f)
      setResult(null)
      setError('')
    } else {
      setError('Please select a valid PDF file.')
    }
  }

  const handleUpload = async () => {
    if (!file) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await uploadResume(file)
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Resume processing failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>📄 Resume AI</h1>
        <p>Upload your PDF resume and get instant career insights, skill analysis, and mentor matches</p>
      </div>

      {/* Progress Steps */}
      <div className="progress-steps">
        {STEPS.map((step, i) => (
          <div key={step.label} style={{ display: 'flex', alignItems: 'center' }}>
            <div className={`progress-step ${i === currentStep ? 'active' : ''} ${i < currentStep ? 'done' : ''}`}>
              <div className="progress-step-num">
                {i < currentStep ? '✓' : step.icon}
              </div>
              <span>{step.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`progress-step-line ${i < currentStep ? 'active' : ''}`} />
            )}
          </div>
        ))}
      </div>

      {/* Drop Zone */}
      {!result && (
        <div
          className={`drop-zone ${dragging ? 'drag-over' : ''}`}
          style={{ marginBottom: 24, cursor: 'pointer' }}
          onClick={() => inputRef.current.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
        >
          <div className="drop-icon" style={{ animation: file ? 'none' : 'float 3s ease-in-out infinite' }}>{file ? '✅' : '📤'}</div>
          <h3>{file ? file.name : 'Drop your PDF resume here'}</h3>
          <p>{file ? `${(file.size / 1024).toFixed(1)} KB · Click to change` : 'or click to browse — PDF only, max 10MB'}</p>
          <input ref={inputRef} type="file" accept=".pdf" hidden onChange={e => handleFile(e.target.files[0])} />
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {file && !result && !loading && (
        <button className="btn btn-primary" onClick={handleUpload} style={{ marginBottom: 24, padding: '14px 36px', fontSize: 15 }}>
          🚀 Analyze Resume
        </button>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: '40px', animation: 'fadeIn 0.3s' }}>
          <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3, marginBottom: 16 }} />
          <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>Analyzing your resume with AI…</p>
          <p style={{ color: 'var(--text-dim)', fontSize: 13, marginTop: 4 }}>Extracting skills, classifying domain, matching mentors</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeInUp 0.4s ease' }}>
          <div className="alert alert-success">✅ Resume analyzed successfully! Here are your personalized insights.</div>

          <div className="grid-2">
            {/* Category */}
            <div className="card">
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 600 }}>📂 Resume Category</div>
              <div style={{ fontSize: 28, fontWeight: 900, background: 'var(--grad-blue)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.5px' }}>
                {result.resume_category}
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 8 }}>Classified using ML model trained on 10,000+ resumes</p>
            </div>

            {/* Skills */}
            <div className="card">
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10, fontWeight: 600 }}>🛠️ Detected Skills ({result.skills_detected?.length || 0})</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {result.skills_detected?.length === 0
                  ? <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>No common skills detected</span>
                  : result.skills_detected?.map(s => <span key={s} className="skill-tag">{s}</span>)
                }
              </div>
            </div>
          </div>

          {/* Mentors */}
          {result.recommended_mentors?.length > 0 && (
            <div className="card">
              <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 16, letterSpacing: '-0.2px' }}>🎓 Recommended Mentors</div>
              <div className="grid-auto">
                {result.recommended_mentors.map((m, i) => (
                  <div className="card-sm" key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: 700, marginBottom: 2 }}>{m.name}</div>
                        <div style={{ fontSize: 13, color: 'var(--accent-blue)', fontWeight: 500 }}>{m.company}</div>
                      </div>
                      {m.score !== undefined && (
                        <span className="badge badge-green" style={{ fontSize: 10 }}>{Math.round(m.score * 100)}% match</span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.skills}</div>
                    {m.score !== undefined && (
                      <div style={{ height: 4, background: 'rgba(255,255,255,0.04)', borderRadius: 2 }}>
                        <div style={{ width: `${Math.round(m.score * 100)}%`, height: '100%', background: 'var(--grad-blue)', borderRadius: 2, transition: 'width 0.5s ease' }} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Career Advice */}
          {result.career_advice && (
            <div className="card">
              <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 14, letterSpacing: '-0.2px' }}>💡 AI Career Advice</div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.9, whiteSpace: 'pre-wrap' }}>
                {result.career_advice}
              </div>
            </div>
          )}

          <button className="btn btn-outline" onClick={() => { setFile(null); setResult(null) }} style={{ alignSelf: 'flex-start' }}>
            🔄 Analyze Another Resume
          </button>
        </div>
      )}
    </div>
  )
}
