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
import Subscription from './pages/Subscription'
import Song from './pages/Song'
import Mashup from './pages/Mashup'
import RhythmGame from './components/RhythmGame'
import DinoGame from './components/DinoGame'
import JumpGame from './components/JumpGame'
import { CoinsProvider, useCoins } from './contexts/CoinsContext'
import { FavoritesProvider } from './contexts/FavoritesContext'
import { AuthProvider, useAuth } from './contexts/AuthContext'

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

  const handleSubscriptionClick = () => {
    setCurrentGame(null)
    navigate('/subscription')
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

    if (currentPath.startsWith('/game/dino-game') || currentGame === 'dino-game') {
      return <DinoGame />
    }

    if (currentPath.startsWith('/game/jump-game') || currentGame === 'jump-game') {
      return <JumpGame onBack={handleBackToGames} />
    }

    if (currentPath.startsWith('/playlist/')) {
      const playlistId = currentPath.split('/playlist/')[1]
      return <Playlist playlistId={playlistId} />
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
      return <Games onGameSelect={handleGameSelect} />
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

    if (currentPath === '/subscription') {
      return <Subscription />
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
  const isProfilePage = currentPath === '/profile'
  const isSubscriptionPage = currentPath === '/subscription'
  const isMashupPage = currentPath === '/mashup'
  const isSocialPage = currentPath === '/social'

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
            {!isGamePage && !isPlaylistPage && (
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
                <button
                  onClick={handleSubscriptionClick}
                  className={`nav-link ${isSubscriptionPage ? 'active' : ''}`}
                >
                  Subscription
                </button>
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
        {renderContent()}
      </main>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <CoinsProvider>
        <FavoritesProvider>
          <AppContent />
        </FavoritesProvider>
      </CoinsProvider>
    </AuthProvider>
  )
}

export default App
