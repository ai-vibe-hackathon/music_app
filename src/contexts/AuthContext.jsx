import { createContext, useState, useContext, useEffect } from 'react'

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
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('auth_token')
      const storedUser = localStorage.getItem('user_data')

      if (token && storedUser) {
        try {
          // Verify token with backend
          const response = await fetch('http://localhost:3002/api/auth/verify', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })

          if (response.ok) {
            const userData = JSON.parse(storedUser)
            setUser(userData)
            setIsAuthenticated(true)
          } else {
            // Token invalid, clear storage
            localStorage.removeItem('auth_token')
            localStorage.removeItem('user_data')
          }
        } catch (error) {
          console.error('Session verification failed:', error)
          localStorage.removeItem('auth_token')
          localStorage.removeItem('user_data')
        }
      }

      setIsLoading(false)
    }

    checkSession()
  }, [])

  const login = async (username) => {
    try {
      const response = await fetch('http://localhost:3002/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username })
      })

      if (!response.ok) {
        return false
      }

      const data = await response.json()

      // Store token and user data
      localStorage.setItem('auth_token', data.token)
      localStorage.setItem('user_data', JSON.stringify(data.user))

      setUser(data.user)
      setIsAuthenticated(true)

      return true
    } catch (error) {
      console.error('Login error:', error)
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_data')
    setUser(null)
    setIsAuthenticated(false)

    // Navigate to login
    window.history.pushState({}, '', '/login')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const updateUserData = (userData) => {
    setUser(prev => ({ ...prev, ...userData }))
    localStorage.setItem('user_data', JSON.stringify({ ...user, ...userData }))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        updateUserData
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
