import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../services/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('authToken')
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      // You might want to validate the token here or fetch user info
      setUser({ isAdmin: true }) // Assuming logged in user is admin for now

      // Add beforeunload listener to prevent accidental navigation/logout
      const handleBeforeUnload = (e) => {
        // Some browsers require returnValue to be set
        e.returnValue = 'Are you sure you want to leave? You will be logged out.'
        return 'Are you sure you want to leave? You will be logged out.'
      }

      const handlePopState = (e) => {
        // Prevent browser back/forward navigation
        const shouldLeave = window.confirm('Are you sure you want to go back? You will be logged out.')
        if (!shouldLeave) {
          // Push the current state back to prevent navigation
          window.history.pushState(null, '', window.location.href)
        }
      }

      window.addEventListener('beforeunload', handleBeforeUnload)
      window.addEventListener('popstate', handlePopState)

      // Cleanup function to remove the listeners
      return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload)
        window.removeEventListener('popstate', handlePopState)
      }
    }
    setLoading(false)
  }, [])

  const login = async (credentials) => {
    try {
      const response = await api.post('/login', credentials)
      const { token, user: userData } = response.data

      localStorage.setItem('authToken', token)
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`

      // Set user as admin since they successfully logged in
      setUser({ ...userData, isAdmin: true })
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed'
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('authToken')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
  }

  const value = {
    user,
    login,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.isAdmin || false,
    loading
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
