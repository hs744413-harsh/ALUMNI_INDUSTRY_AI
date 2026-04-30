/**
 * api.js — Centralised Axios client for AlumniSphere.
 *
 * Features:
 *  - Request interceptor: attaches JWT Bearer token automatically
 *  - Response interceptor: auto-logout on 401 (expired/invalid token)
 *  - All API calls grouped by domain
 */

import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({ baseURL: BASE, timeout: 30_000 })

// ── Request interceptor — attach JWT ──────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('as_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Response interceptor — auto-logout on 401 ─────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stale credentials and redirect to login
      localStorage.removeItem('as_token')
      localStorage.removeItem('as_email')
      localStorage.removeItem('as_role')
      // Only redirect if not already on the login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// ── Auth ──────────────────────────────────────────────────────────────────
export const register = (email, password) =>
  api.post('/auth/register', { email, password })

export const login = (email, password) =>
  api.post('/auth/login', { email, password })

// ── Alumni ────────────────────────────────────────────────────────────────
export const getAlumni    = (q = '')         => api.get('/alumni/', { params: q ? { q } : {} })
export const addAlumni    = (data)           => api.post('/alumni/', data)
export const updateAlumni = (id, data)       => api.put(`/alumni/${id}`, data)
export const deleteAlumni = (id)             => api.delete(`/alumni/${id}`)

// ── Jobs ──────────────────────────────────────────────────────────────────
export const getJobs    = (q = '')     => api.get('/jobs/', { params: q ? { q } : {} })
export const addJob     = (data)       => api.post('/jobs/', data)
export const updateJob  = (id, data)   => api.put(`/jobs/${id}`, data)
export const deleteJob  = (id)         => api.delete(`/jobs/${id}`)

// ── Events ────────────────────────────────────────────────────────────────
export const getEvents    = ()          => api.get('/events/')
export const addEvent     = (data)      => api.post('/events/', data)
export const updateEvent  = (id, data)  => api.put(`/events/${id}`, data)
export const deleteEvent  = (id)        => api.delete(`/events/${id}`)

// ── Chat ──────────────────────────────────────────────────────────────────
// BUG FIX: use replaceAll (not replace) to sanitize all dots/@ in userId
export const sendChat = (message, user_id = 'default') =>
  api.post('/chat/', { message, user_id })

// ── Resume ────────────────────────────────────────────────────────────────
export const uploadResume = (file) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/resume/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60_000, // Resume analysis can take longer
  })
}

// ── Admin ─────────────────────────────────────────────────────────────────
export const getAdminStats = () => api.get('/admin/stats')        // admin-only
export const getStats      = () => api.get('/admin/public-stats') // all auth users

// ── Graph ─────────────────────────────────────────────────────────────────
export const getAlumniNetwork = () => api.get('/graph/alumni-network')

export default api
