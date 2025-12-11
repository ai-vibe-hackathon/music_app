import { useState, useEffect } from 'react'
import './App.css'
import Home from './pages/Home'
import Games from './pages/Games'
import RhythmGame from './components/RhythmGame'
import DinoGame from './components/DinoGame'

function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname)
  const [currentGame, setCurrentGame] = useState(null)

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

  const renderContent = () => {
    if (currentPath.startsWith('/game/rhythm-game') || currentGame === 'rhythm-game') {
      return <RhythmGame />
    }

    if (currentPath.startsWith('/game/dino-game') || currentGame === 'dino-game') {
      return <DinoGame />
    }

    if (currentPath === '/games') {
      return <Games onGameSelect={handleGameSelect} />
    }

    // Default to home
    return <Home />
  }

  const isGamePage = currentPath.startsWith('/game/')
  const isHomePage = currentPath === '/' || currentPath === ''
  const isGamesPage = currentPath === '/games'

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
            {!isGamePage && (
              <>
                <button
                  onClick={handleHomeClick}
                  className={`nav-link ${isHomePage ? 'active' : ''}`}
                >
                  Home
                </button>
                <button
                  onClick={handleGamesClick}
                  className={`nav-link ${isGamesPage ? 'active' : ''}`}
                >
                  Games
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

export default App
