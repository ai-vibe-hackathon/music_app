import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import './EventDetail.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function EventDetail({ eventId }) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [event, setEvent] = useState(null)
  const [rewards, setRewards] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [timeRemaining, setTimeRemaining] = useState('')

  useEffect(() => {
    if (eventId) {
      fetchEventDetails()
      fetchRewards()
      fetchLeaderboard()
    }
  }, [eventId, user?.id])

  useEffect(() => {
    if (event) {
      updateTimeRemaining()
      const interval = setInterval(updateTimeRemaining, 60000)
      return () => clearInterval(interval)
    }
  }, [event])

  const fetchEventDetails = async () => {
    try {
      setLoading(true)
      const url = user?.id
        ? `${API_URL}/api/events/${eventId}?userId=${user.id}`
        : `${API_URL}/api/events/${eventId}`

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error('Failed to fetch event details')
      }
      const data = await response.json()
      setEvent(data)
    } catch (err) {
      console.error('Error fetching event:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchRewards = async () => {
    try {
      const url = user?.id
        ? `${API_URL}/api/events/${eventId}/rewards?userId=${user.id}`
        : `${API_URL}/api/events/${eventId}/rewards`

      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setRewards(data)
      }
    } catch (err) {
      console.error('Error fetching rewards:', err)
    }
  }

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`${API_URL}/api/events/${eventId}/leaderboard?limit=10`)
      if (response.ok) {
        const data = await response.json()
        setLeaderboard(data)
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err)
    }
  }

  const updateTimeRemaining = () => {
    if (!event) return

    const end = new Date(event.end_date)
    const now = new Date()
    const diff = end - now

    if (diff <= 0) {
      setTimeRemaining('Ended')
      return
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    if (days > 0) {
      setTimeRemaining(`${days}d ${hours}h ${minutes}m`)
    } else if (hours > 0) {
      setTimeRemaining(`${hours}h ${minutes}m`)
    } else {
      setTimeRemaining(`${minutes}m`)
    }
  }

  const getProgressPercentage = () => {
    if (!event?.userProgress) return 0
    return Math.min(100, (event.userProgress.minutes_listened / event.unlock_minutes_required) * 100)
  }

  const handlePlayGame = () => {
    // Navigate to trivia game
    window.history.pushState({}, '', `/event/${eventId}/trivia`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handleBack = () => {
    window.history.back()
  }

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'common': return '#9E9E9E'
      case 'rare': return '#2196F3'
      case 'epic': return '#9C27B0'
      case 'legendary': return '#FF9800'
      default: return '#9E9E9E'
    }
  }

  if (loading) {
    return (
      <div className="event-detail-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="event-detail-container">
        <div className="error-message">
          {error || 'Event not found'}
        </div>
        <button onClick={handleBack} className="back-button">
          Go Back
        </button>
      </div>
    )
  }

  const isUnlocked = event.userProgress?.is_unlocked || false
  const progressPercentage = getProgressPercentage()

  return (
    <div
      className="event-detail-container"
      style={{
        '--bg-color': event.background_color || '#8B5CF6',
        '--accent-color': event.accent_color || '#A78BFA'
      }}
    >
      {/* Header */}
      <div className="event-detail-header">
        <button onClick={handleBack} className="back-button">
          ← Back
        </button>
        <div className="event-time-remaining">
          ⏰ {timeRemaining}
        </div>
      </div>

      {/* Hero Section */}
      <div className="event-hero">
        <div className="event-hero-background"></div>
        <div className="event-hero-content">
          <div className="event-hero-icon">{event.icon_emoji}</div>
          <h1 className="event-hero-title">{event.name}</h1>
          <p className="event-hero-description">{event.description}</p>
          {event.artist_name && (
            <div className="event-artist-badge">
              🎤 {event.artist_name}
            </div>
          )}
        </div>
      </div>

      {/* Progress Section */}
      {user && (
        <div className="event-progress-card">
          <h2 className="section-heading">Your Progress</h2>

          {!isUnlocked ? (
            <>
              <div className="progress-info">
                <span className="progress-label">Listen to unlock the game</span>
                <span className="progress-stats">
                  {event.userProgress?.minutes_listened || 0} / {event.unlock_minutes_required} minutes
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
              <p className="progress-hint">
                💡 Listen to {event.artist_name || 'event'} songs to unlock the trivia game!
              </p>
            </>
          ) : (
            <div className="unlocked-status">
              <div className="unlocked-badge-large">
                <span className="unlock-icon">🔓</span>
                <span>Game Unlocked!</span>
              </div>
              <button onClick={handlePlayGame} className="play-game-button">
                🎮 Play Trivia Game
              </button>
              {event.userProgress?.unlocked_at && (
                <p className="unlock-date">
                  Unlocked on {new Date(event.userProgress.unlocked_at).toLocaleDateString()}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Login Prompt for non-logged in users */}
      {!user && (
        <div className="login-prompt-card">
          <div className="lock-icon-large">🔒</div>
          <h3>Login to Participate</h3>
          <p>Sign in to track your progress and unlock exclusive rewards!</p>
        </div>
      )}

      {/* Event Stats */}
      <div className="event-stats-grid">
        <div className="stat-card">
          <div className="stat-icon">❓</div>
          <div className="stat-value">{event.question_count || 0}</div>
          <div className="stat-label">Trivia Questions</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-value">{event.reward_count || 0}</div>
          <div className="stat-label">Rewards</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏱️</div>
          <div className="stat-value">{event.unlock_minutes_required}</div>
          <div className="stat-label">Minutes to Unlock</div>
        </div>
      </div>

      {/* Rewards Section */}
      {rewards.length > 0 && (
        <div className="rewards-section">
          <h2 className="section-heading">🎁 Rewards</h2>
          <div className="rewards-grid">
            {rewards.map(reward => (
              <div
                key={reward.id}
                className={`reward-card ${reward.is_earned ? 'earned' : 'locked'}`}
                style={{ '--rarity-color': getRarityColor(reward.rarity) }}
              >
                <div className="reward-icon">{reward.icon_emoji}</div>
                <div className="reward-rarity" style={{ color: getRarityColor(reward.rarity) }}>
                  {reward.rarity.toUpperCase()}
                </div>
                <h3 className="reward-name">{reward.name}</h3>
                <p className="reward-description">{reward.description}</p>
                {reward.is_earned ? (
                  <div className="reward-earned-badge">✓ Earned</div>
                ) : (
                  <div className="reward-locked-badge">🔒 Locked</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Leaderboard Section */}
      {leaderboard.length > 0 && (
        <div className="leaderboard-section">
          <h2 className="section-heading">🏆 Top Players</h2>
          <div className="leaderboard-list">
            {leaderboard.map((entry, index) => (
              <div key={entry.id} className={`leaderboard-entry rank-${index + 1}`}>
                <div className="leaderboard-rank">
                  {index === 0 && '🥇'}
                  {index === 1 && '🥈'}
                  {index === 2 && '🥉'}
                  {index > 2 && `#${index + 1}`}
                </div>
                <div className="leaderboard-player">
                  <div className="player-name">{entry.display_name || entry.username}</div>
                  <div className="player-stats">
                    {entry.games_played} {entry.games_played === 1 ? 'game' : 'games'} played
                  </div>
                </div>
                <div className="leaderboard-score">
                  <div className="score-value">{entry.best_score}</div>
                  <div className="score-label">Best Score</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default EventDetail
