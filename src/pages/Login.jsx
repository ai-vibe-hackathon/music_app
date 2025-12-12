import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import './Login.scss'

function Login() {
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const success = await login(username)
      if (!success) {
        setError('User not found. Please check your username.')
      }
    } catch (err) {
      setError('Login failed. Please try again.')
      console.error('Login error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // Test users for quick login
  const testUsers = [
    { username: 'LegendaryUser', label: 'Legendary (580 games)' },
    { username: 'ProGamer2025', label: 'Pro Gamer (450 games)' },
    { username: 'GrooveKing', label: 'Groove King (210 games)' },
    { username: 'RhythmMaster', label: 'Rhythm Master (125 games)' },
    { username: 'NewbieBeat', label: 'Newbie (12 games)' }
  ]

  const handleQuickLogin = (username) => {
    setUsername(username)
    setError('')
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1 className="login-title">🎵 Opheleon</h1>
          <p className="login-subtitle">Music Rhythm Game</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="form-input"
              disabled={isLoading}
              autoFocus
            />
          </div>

          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={!username.trim() || isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="quick-login-section">
          <p className="quick-login-title">Quick Login (Test Users)</p>
          <div className="quick-login-buttons">
            {testUsers.map((user) => (
              <button
                key={user.username}
                onClick={() => handleQuickLogin(user.username)}
                className="quick-login-btn"
                type="button"
              >
                <span className="quick-login-username">{user.username}</span>
                <span className="quick-login-label">{user.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="login-footer">
          <p className="login-hint">
            💡 Use any of the test usernames above or enter your own
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
