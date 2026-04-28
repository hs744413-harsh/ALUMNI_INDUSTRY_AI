import axios from 'axios'

const BASE = 'http://localhost:8000'

const api = axios.create({ baseURL: BASE })

// ── Auth interceptor (attach JWT token to every request) ──────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('as_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Auth ──────────────────────────────────────────────────────
export const register   = (email, password) => api.post('/auth/register', { email, password })
export const login      = (email, password) => api.post('/auth/login',    { email, password })

// ── Alumni ────────────────────────────────────────────────────
export const getAlumni    = (q = '')    => api.get(`/alumni/${q ? `?q=${q}` : ''}`)
export const addAlumni    = (data)      => api.post('/alumni/',  data)
export const updateAlumni = (id, data)  => api.put(`/alumni/${id}`, data)
export const deleteAlumni = (id)        => api.delete(`/alumni/${id}`)

// ── Jobs ──────────────────────────────────────────────────────
export const getJobs    = () => api.get('/jobs/')
export const addJob     = (data)      => api.post('/jobs/', data)
export const updateJob  = (id, data)  => api.put(`/jobs/${id}`, data)
export const deleteJob  = (id)        => api.delete(`/jobs/${id}`)

// ── Events ────────────────────────────────────────────────────
export const getEvents    = () => api.get('/events/')
export const addEvent     = (data)      => api.post('/events/', data)
export const updateEvent  = (id, data)  => api.put(`/events/${id}`, data)
export const deleteEvent  = (id)        => api.delete(`/events/${id}`)

// ── Chat ──────────────────────────────────────────────────────
export const sendChat = (message, user_id = 'default') =>
  api.post('/chat/', { message, user_id })

// ── Resume ────────────────────────────────────────────────────
export const uploadResume = (file) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/resume/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

// ── Admin ─────────────────────────────────────────────────────
export const getAdminStats = () => api.get('/admin/stats')         // admin-only
export const getStats      = () => api.get('/admin/public-stats')  // all auth users

// ── Graph ─────────────────────────────────────────────────────
export const getAlumniNetwork = () => api.get('/graph/alumni-network')
