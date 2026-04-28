import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('as_token'))
  const [email, setEmail] = useState(() => localStorage.getItem('as_email'))
  const [role,  setRole]  = useState(() => localStorage.getItem('as_role'))

  const login = (accessToken, userEmail, userRole) => {
    localStorage.setItem('as_token', accessToken)
    localStorage.setItem('as_email', userEmail)
    localStorage.setItem('as_role', userRole)
    setToken(accessToken)
    setEmail(userEmail)
    setRole(userRole)
  }

  const logout = () => {
    localStorage.removeItem('as_token')
    localStorage.removeItem('as_email')
    localStorage.removeItem('as_role')
    setToken(null)
    setEmail(null)
    setRole(null)
  }

  return (
    <AuthContext.Provider value={{ token, email, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
