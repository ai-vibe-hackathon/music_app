import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import './ThemedEventCard.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function ThemedEventCard({ event, onClick }) {
  const { user } = useAuth()
  const [progress, setProgress] = useState(null)
  const [timeRemaining, setTimeRemaining] = useState('')

  useEffect(() => {
    if (user && event) {
      fetchProgress()
    }
  }, [user, event])

  useEffect(() => {
    if (event) {
      updateTimeRemaining()
      const interval = setInterval(updateTimeRemaining, 60000) // Update every minute
      return () => clearInterval(interval)
    }
  }, [event])

  const fetchProgress = async () => {
    try {
      const response = await fetch(`${API_URL}/api/events/${event.id}?userId=${user.id}`)
      if (response.ok) {
        const data = await response.json()
        setProgress(data.userProgress)
      }
    } catch (error) {
      console.error('Error fetching event progress:', error)
    }
  }

  const updateTimeRemaining = () => {
    const end = new Date(event.end_date)
    const now = new Date()
    const diff = end - now

    if (diff <= 0) {
      setTimeRemaining('Ended')
      return
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

    if (days > 0) {
      setTimeRemaining(`${days}d ${hours}h left`)
    } else {
      setTimeRemaining(`${hours}h left`)
    }
  }

  const getProgressPercentage = () => {
    if (!progress) return 0
    return Math.min(100, (progress.minutes_listened / event.unlock_minutes_required) * 100)
  }

  const isUnlocked = progress?.is_unlocked || false
  const progressPercentage = getProgressPercentage()

  return (
    <div
      className={`themed-event-card ${isUnlocked ? 'unlocked' : 'locked'}`}
      onClick={onClick}
      style={{
        '--bg-color': event.background_color || '#8B5CF6',
        '--accent-color': event.accent_color || '#A78BFA'
      }}
    >
      {/* Background gradient */}
      <div className="event-card-background"></div>

      {/* Left section - Icon and visual */}
      <div className="event-card-left">
        <div className="event-icon">{event.icon_emoji}</div>
        <div className="event-time-badge">{timeRemaining}</div>
      </div>

      {/* Right section - Content */}
      <div className="event-card-right">
        {/* Row 1: Title and Description */}
        <div className="event-card-row event-card-header">
          <h3 className="event-title">{event.name}</h3>
          <p className="event-description">{event.description}</p>
        </div>

        {/* Row 2: Progress or Unlocked Status */}
        <div className="event-card-row event-card-progress-row">
          {user && !isUnlocked && (
            <div className="event-progress-section">
              <div className="progress-label">
                <span>Listen to unlock</span>
                <span className="progress-stats">
                  {progress?.minutes_listened || 0}/{event.unlock_minutes_required} min
                </span>
              </div>
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${progressPercentage}%` }}
                >
                  <div className="progress-bar-shimmer"></div>
                </div>
              </div>
            </div>
          )}

          {isUnlocked && (
            <div className="unlocked-badge">
              <span className="unlock-icon">🔓</span>
              <span>Unlocked! Play now</span>
            </div>
          )}
        </div>

        {/* Row 3: Stats */}
        <div className="event-card-row event-card-stats-row">
          <div className="event-stats">
            <div className="stat">
              <span className="stat-icon">❓</span>
              <span className="stat-value">{event.question_count}</span>
              <span className="stat-label">Questions</span>
            </div>
            <div className="stat">
              <span className="stat-icon">🏆</span>
              <span className="stat-value">{event.reward_count}</span>
              <span className="stat-label">Rewards</span>
            </div>
          </div>
        </div>

        {/* Lock Overlay */}
        {!user && (
          <div className="login-required-overlay">
            <span className="lock-icon">🔒</span>
            <span>Login to participate</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default ThemedEventCard
