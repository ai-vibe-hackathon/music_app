import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import './Games.scss'

function Games({ onGameSelect }) {
  const { user } = useAuth()
  const [userProfile, setUserProfile] = useState(null)

  const games = [
    {
      id: 'rhythm-game',
      title: 'Rhythm Rush',
      description: 'A Guitar Hero inspired rhythm game. Hit the notes in sync with the music!',
      thumbnail: '🎸'
    },
    {
      id: 'dino-game',
      title: 'Dino Runner',
      description: 'Jump over obstacles in this endless runner! How far can you go?',
      thumbnail: '🦖'
    },
    {
      id: 'jump-game',
      title: 'Jump Rhythm',
      description: 'Jump between lanes in rhythm! Hit blocks on beat or game over!',
      thumbnail: '🎯'
    }
  ]

  useEffect(() => {
    if (user) {
      fetchUserProfile()
    }
  }, [user])

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`http://localhost:3002/api/users/${user.id}/profile`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setUserProfile(data)
      } else if (response.status === 401) {
        console.error('Authentication failed. Please log in again.')
      }
    } catch (error) {
      console.error('Error fetching user profile:', error)
    }
  }

  const handleGameClick = (game) => {
    onGameSelect(game.id)
  }

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  return (
    <div className="games__container">
      {userProfile && (
        <div className="games__user-stats-bar">
          <div className="games__stat-item">
            <span className="games__stat-icon">🎵</span>
            <span className="games__stat-label">Listening Time:</span>
            <span className="games__stat-value">{formatTime(userProfile.stats?.totalTimePlayed || 0)}</span>
          </div>
        </div>
      )}
      <div className="games__grid">
        {games.map((game) => (
          <div
            key={game.id}
            className="games__card"
            onClick={() => handleGameClick(game)}
          >
            <div className="games__card-thumbnail">{game.thumbnail}</div>
            <h3 className="games__card-title">{game.title}</h3>
            <p className="games__card-description">{game.description}</p>
            <button className="games__card-play-btn">Play Now →</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Games
