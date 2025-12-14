import { useState, useEffect } from 'react'
import './EventsNotificationBanner.scss'

const API_URL = 'http://localhost:3002'

function EventsNotificationBanner({ onBannerClick }) {
  const [hasActiveEvents, setHasActiveEvents] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      const response = await fetch(`${API_URL}/api/events`)
      if (response.ok) {
        const data = await response.json()
        setHasActiveEvents(data.length > 0)
      }
    } catch (err) {
      console.error('Error fetching events:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleClick = () => {
    if (onBannerClick) {
      onBannerClick()
    } else {
      // Default navigation to /games
      window.history.pushState({}, '', '/games')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  if (loading || !hasActiveEvents) {
    return null
  }

  return (
    <div className="events-notification-banner" onClick={handleClick}>
      <div className="banner-icon">🎉</div>
      <div className="banner-content">
        <h3 className="banner-title">Limited Time Events Available!</h3>
        <p className="banner-description">
          Check out exclusive themed games and earn special rewards
        </p>
      </div>
      <div className="banner-arrow">→</div>
    </div>
  )
}

export default EventsNotificationBanner
