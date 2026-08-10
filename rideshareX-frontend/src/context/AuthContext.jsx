import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { authApi } from '../api/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('rsx_user')
    const storedToken = localStorage.getItem('rsx_token')
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const persistSession = (authResponse) => {
    const sessionUser = {
      userId: authResponse.userId,
      name: authResponse.name,
      email: authResponse.email,
      role: authResponse.role,
    }
    localStorage.setItem('rsx_token', authResponse.token)
    localStorage.setItem('rsx_user', JSON.stringify(sessionUser))
    setUser(sessionUser)
    return sessionUser
  }

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials)
    return persistSession(res.data)
  }, [])

  const register = useCallback(async (payload) => {
    const res = await authApi.register(payload)
    return persistSession(res.data)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('rsx_token')
    localStorage.removeItem('rsx_user')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
