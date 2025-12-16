import { useState, useEffect } from 'react'
import './App.scss'
import Home from './pages/Home'
import Games from './pages/Games'
import Discover from './pages/Discover'
import Playlists from './pages/Playlists'
import Playlist from './pages/Playlist'
import Profile from './pages/Profile'
import Social from './pages/Social'
import Login from './pages/Login'
import Song from './pages/Song'
import Mashup from './pages/Mashup'
import EventDetail from './pages/EventDetail'
import RhythmGame from './components/RhythmGame'
import GeoRunner from './components/GeoRunner'
import JumpGame from './components/JumpGame'
import EventsNotificationBanner from './components/EventsNotificationBanner'
import { FavoritesProvider } from './contexts/FavoritesContext'
import { AuthProvider, useAuth } from './contexts/AuthContext'

const API_URL = 'http://localhost:3002'

function AppContent() {
  const { isAuthenticated, isLoading, logout, user } = useAuth()
  const [currentPath, setCurrentPath] = useState(window.location.pathname)
  const [currentGame, setCurrentGame] = useState(null)

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated && currentPath !== '/login') {
      navigate('/login')
    }
  }, [isAuthenticated, isLoading, currentPath])

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname)
      // Reset game if navigating away
      if (!window.location.pathname.startsWith('/game/')) {
        setCurrentGame(null)
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (path) => {
    window.history.pushState({}, '', path)
    setCurrentPath(path)
  }

  const handleGameSelect = (gameId) => {
    setCurrentGame(gameId)
    navigate(`/game/${gameId}`)
  }

  const handleSongSelect = (song, game) => {
    // Store the selected song and game, then navigate to the game
    setCurrentGame(game.id)
    // You can store the song data in localStorage or state to pass to the game component
    localStorage.setItem('selectedSong', JSON.stringify(song))
    navigate(`/game/${game.id}`)
  }

  const handleBackToGames = () => {
    setCurrentGame(null)
    navigate('/games')
  }

  const handleHomeClick = () => {
    setCurrentGame(null)
    navigate('/')
  }

  const handleGamesClick = () => {
    setCurrentGame(null)
    navigate('/games')
  }

  const handlePlaylistsClick = () => {
    setCurrentGame(null)
    navigate('/discover')
  }

  const handleProfileClick = () => {
    setCurrentGame(null)
    navigate('/profile')
  }

  const handleMashupClick = () => {
    setCurrentGame(null)
    navigate('/mashup')
  }

  const handleSocialClick = () => {
    setCurrentGame(null)
    navigate('/social')
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const renderContent = () => {
    // Show loading screen while checking authentication
    if (isLoading) {
      return (
        <div className="loading-screen">
          <div className="loading-spinner">🎵</div>
          <p>Loading...</p>
        </div>
      )
    }

    // Show login page if not authenticated
    if (!isAuthenticated) {
      return <Login />
    }
    if (currentPath.startsWith('/game/rhythm-game') || currentGame === 'rhythm-game') {
      return <RhythmGame />
    }

    if (currentPath.startsWith('/game/geo-runner') || currentGame === 'geo-runner') {
      return <GeoRunner />
    }

    if (currentPath.startsWith('/game/jump-game') || currentGame === 'jump-game') {
      return <JumpGame onBack={handleBackToGames} />
    }

    if (currentPath.startsWith('/playlist/')) {
      const playlistId = currentPath.split('/playlist/')[1]
      return <Playlist playlistId={playlistId} />
    }

    if (currentPath.startsWith('/event/')) {
      const eventId = currentPath.split('/event/')[1].split('/')[0]
      return <EventDetail eventId={eventId} />
    }

    if (currentPath.startsWith('/song/')) {
      const songId = currentPath.split('/song/')[1]
      return <Song songId={songId} />
    }

    if (currentPath.startsWith('/profile/')) {
      const userId = currentPath.split('/profile/')[1]
      return <Profile userId={userId} />
    }

    if (currentPath === '/mashup') {
      return <Mashup />
    }

    if (currentPath === '/social') {
      return <Social />
    }

    if (currentPath === '/games') {
      return <Games onGameSelect={handleGameSelect} onSongSelect={handleSongSelect} />
    }

    if (currentPath === '/discover') {
      return <Discover />
    }

    if (currentPath === '/playlists') {
      return <Playlists />
    }

    if (currentPath === '/profile') {
      return <Profile />
    }

    // Default to home
    return <Home />
  }

  const isGamePage = currentPath.startsWith('/game/')
  const isHomePage = currentPath === '/' || currentPath === ''
  const isGamesPage = currentPath === '/games'
  const isDiscoverPage = currentPath === '/discover'
  const isPlaylistsPage = currentPath === '/playlists'
  const isPlaylistPage = currentPath.startsWith('/playlist/')
  const isEventPage = currentPath.startsWith('/event/')
  const isProfilePage = currentPath === '/profile'
  const isMashupPage = currentPath === '/mashup'
  const isSocialPage = currentPath === '/social'

  // Determine if we should show the events banner (exclude game pages, games page, and event detail pages)
  const shouldShowEventsBanner = !isGamePage && !isGamesPage && !isEventPage

  // Don't show navbar on login page
  if (!isAuthenticated) {
    return (
      <div className="app">
        <main className="main-content">
          {renderContent()}
        </main>
      </div>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-container">
          <h1 className="nav-logo" onClick={handleHomeClick}>
            Opheleon
          </h1>
          <div className="nav-links">
            {isGamePage && (
              <button onClick={handleBackToGames} className="nav-link">
                ← Back to Games
              </button>
            )}
            {isPlaylistPage && (
              <button onClick={handlePlaylistsClick} className="nav-link">
                ← Back to Discover
              </button>
            )}
            {isEventPage && (
              <button onClick={handleHomeClick} className="nav-link">
                ← Back to Home
              </button>
            )}
            {!isGamePage && !isPlaylistPage && !isEventPage && (
              <>
                <button
                  onClick={handleHomeClick}
                  className={`nav-link ${isHomePage ? 'active' : ''}`}
                >
                  Home
                </button>
                <button
                  onClick={handlePlaylistsClick}
                  className={`nav-link ${isDiscoverPage ? 'active' : ''}`}
                >
                  Discover
                </button>
                <button
                  onClick={handleGamesClick}
                  className={`nav-link ${isGamesPage ? 'active' : ''}`}
                >
                  Games
                </button>
                <button
                  onClick={handleMashupClick}
                  className={`nav-link ${isMashupPage ? 'active' : ''}`}
                >
                  Mashup
                </button>
                <button
                  onClick={handleSocialClick}
                  className={`nav-link ${isSocialPage ? 'active' : ''}`}
                >
                  Social
                </button>
                <button
                  onClick={handleProfileClick}
                  className={`nav-link ${isProfilePage ? 'active' : ''}`}
                >
                  Profile
                </button>
                <span className="nav-username">
                  {user?.username}
                </span>
                <button
                  onClick={handleLogout}
                  className="nav-link logout-btn"
                  title={`Logout (${user?.username})`}
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="main-content">
        {shouldShowEventsBanner && (
          <EventsNotificationBanner onBannerClick={handleGamesClick} />
        )}
        {renderContent()}
      </main>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <AppContent />
      </FavoritesProvider>
    </AuthProvider>
  )
}

export default App
