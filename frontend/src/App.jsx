import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AlumniNetwork from './pages/AlumniNetwork'
import Jobs from './pages/Jobs'
import Events from './pages/Events'
import Chat from './pages/Chat'
import Messages from './pages/Messages'
import ResumeUpload from './pages/ResumeUpload'
import Admin from './pages/Admin'

function PrivateRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="alumni" element={<AlumniNetwork />} />
            <Route path="jobs" element={<Jobs />} />
            <Route path="events" element={<Events />} />
            <Route path="chat" element={<Chat />} />
            <Route path="messages" element={<Messages />} />
            <Route path="resume" element={<ResumeUpload />} />
            <Route path="admin" element={<Admin />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
