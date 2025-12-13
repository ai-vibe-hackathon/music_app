import { useState, useEffect, useRef } from 'react'
import { useFavorites } from '../contexts/FavoritesContext'
import './Song.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function Song({ songId }) {
  const [songs, setSongs] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [playingAudioId, setPlayingAudioId] = useState(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [transitionDirection, setTransitionDirection] = useState(null)

  const audioRefs = useRef({})
  const canvasRefs = useRef({})
  const audioContextRefs = useRef({})
  const analyserRefs = useRef({})
  const animationRefs = useRef({})

  const { toggleFavorite, isFavorite } = useFavorites()

  // Fetch all songs for the feed
  useEffect(() => {
    const fetchSongs = async () => {
      try {
        setIsLoading(true)
        const response = await fetch(`${API_URL}/api/songs`)

        if (response.ok) {
          const data = await response.json()
          const transformedSongs = data.map(s => ({
            id: s.id,
            title: s.name || s.title,
            artist: s.artist_name || 'Unknown Artist',
            youtubeUrl: s.youtube_url,
            cover: s.cover_emoji || s.icon_emoji || '🎵',
            duration: s.duration || 0,
            image: s.cover_image_url
          }))
          setSongs(transformedSongs)

          // Find initial song index
          const initialIndex = transformedSongs.findIndex(s => s.id === parseInt(songId))
          if (initialIndex !== -1) {
            setCurrentIndex(initialIndex)
          }
        } else {
          setError('Failed to load songs')
        }
        setIsLoading(false)
      } catch (err) {
        console.error('Error fetching songs:', err)
        setError('Failed to load songs')
        setIsLoading(false)
      }
    }

    fetchSongs()
  }, [songId])

  // Update URL when current index changes
  useEffect(() => {
    if (songs.length > 0 && songs[currentIndex]) {
      window.history.replaceState({}, '', `/song/${songs[currentIndex].id}`)
    }
  }, [currentIndex, songs])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isTransitioning) return

      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        navigateToSong(currentIndex - 1)
      } else if (e.key === 'ArrowRight' && currentIndex < songs.length - 1) {
        navigateToSong(currentIndex + 1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentIndex, songs.length, isTransitioning])

  // Setup audio visualizer for a song
  const setupVisualizer = (songId) => {
    const audio = audioRefs.current[songId]
    const canvas = canvasRefs.current[songId]
    if (!audio || !canvas) return

    const ctx = canvas.getContext('2d')

    if (!audioContextRefs.current[songId]) {
      try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)()
        const analyser = audioContext.createAnalyser()
        analyser.fftSize = 256
        analyser.smoothingTimeConstant = 0.8

        const source = audioContext.createMediaElementSource(audio)
        source.connect(analyser)
        analyser.connect(audioContext.destination)

        audioContextRefs.current[songId] = audioContext
        analyserRefs.current[songId] = analyser

        const bufferLength = analyser.frequencyBinCount
        const dataArray = new Uint8Array(bufferLength)

        const draw = () => {
          animationRefs.current[songId] = requestAnimationFrame(draw)
          analyser.getByteFrequencyData(dataArray)

          ctx.fillStyle = 'rgb(10, 10, 15)'
          ctx.fillRect(0, 0, canvas.width, canvas.height)

          const barWidth = (canvas.width / bufferLength) * 2.5
          let barHeight
          let x = 0

          for (let i = 0; i < bufferLength; i++) {
            barHeight = (dataArray[i] / 255) * canvas.height * 0.7

            const gradient = ctx.createLinearGradient(0, canvas.height - barHeight, 0, canvas.height)
            gradient.addColorStop(0, '#FF3B3B')
            gradient.addColorStop(0.5, '#FFB800')
            gradient.addColorStop(1, '#8B00FF')

            ctx.fillStyle = gradient
            ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight)

            x += barWidth + 1
          }
        }

        draw()
      } catch (err) {
        console.error('Error setting up audio context:', err)
      }
    }
  }

  const handlePlayPause = (songId) => {
    const audio = audioRefs.current[songId]
    if (!audio) return

    // Pause all other audios
    Object.keys(audioRefs.current).forEach(id => {
      if (id !== songId.toString() && audioRefs.current[id]) {
        audioRefs.current[id].pause()
      }
    })

    if (playingAudioId === songId) {
      audio.pause()
      setPlayingAudioId(null)
    } else {
      setupVisualizer(songId)
      audio.play()
      if (audioContextRefs.current[songId]?.state === 'suspended') {
        audioContextRefs.current[songId].resume()
      }
      setPlayingAudioId(songId)
    }
  }

  const navigateToSong = (index) => {
    if (index < 0 || index >= songs.length || isTransitioning) return

    // Determine direction for animation
    const direction = index > currentIndex ? 'next' : 'prev'
    setTransitionDirection(direction)
    setIsTransitioning(true)

    // Pause current audio
    if (playingAudioId) {
      const audio = audioRefs.current[playingAudioId]
      if (audio) audio.pause()
      setPlayingAudioId(null)
    }

    // Change index immediately for smoother transition
    setCurrentIndex(index)

    // End transition after animation completes
    setTimeout(() => {
      setIsTransitioning(false)
      setTransitionDirection(null)
    }, 500) // Faster, snappier animation
  }

  const handleBack = () => {
    // Pause all audios
    Object.values(audioRefs.current).forEach(audio => {
      if (audio) audio.pause()
    })
    window.history.back()
  }

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (isLoading) {
    return (
      <div className="song-feed-container">
        <div className="loading-state">
          <div className="loading-spinner">🎵</div>
          <p>Loading songs...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="song-feed-container">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
          <button onClick={handleBack} className="back-btn">Go Back</button>
        </div>
      </div>
    )
  }

  const currentSong = songs[currentIndex]
  const prevSong = currentIndex > 0 ? songs[currentIndex - 1] : null
  const nextSong = currentIndex < songs.length - 1 ? songs[currentIndex + 1] : null

  return (
    <div className={`song-feed-container ${isTransitioning ? `transitioning-${transitionDirection}` : ''}`}>
      <div className="feed-header">
        <button onClick={handleBack} className="back-button">
          ← Back
        </button>
        <div className="song-counter">
          {currentIndex + 1} / {songs.length}
        </div>
      </div>

      <div className={`cards-viewport ${isTransitioning ? 'transitioning' : ''} ${transitionDirection ? `transition-${transitionDirection}` : ''}`}>
        {/* Previous Card Preview */}
        {prevSong && (
          <div
            className={`card-preview card-preview-left ${isTransitioning && transitionDirection === 'prev' ? 'becoming-active' : ''}`}
            onClick={() => navigateToSong(currentIndex - 1)}
          >
            <div className="preview-content">
              {prevSong.image ? (
                <img src={prevSong.image} alt={prevSong.title} className="preview-cover" />
              ) : (
                <div className="preview-cover-emoji">{prevSong.cover}</div>
              )}
              <div className="preview-info">
                <h3>{prevSong.title}</h3>
                <p>{prevSong.artist}</p>
              </div>
            </div>
          </div>
        )}

        {/* Current Card - Full Page */}
        {currentSong && (
          <div className={`song-card-fullpage ${isTransitioning ? 'transitioning' : ''}`}>
            <SongCard
              song={currentSong}
              isPlaying={playingAudioId === currentSong.id}
              onPlayPause={() => handlePlayPause(currentSong.id)}
              audioRef={(el) => (audioRefs.current[currentSong.id] = el)}
              canvasRef={(el) => (canvasRefs.current[currentSong.id] = el)}
              isFavorite={isFavorite(currentSong.id)}
              onToggleFavorite={() => toggleFavorite(currentSong.id)}
              formatTime={formatTime}
              isNewlyActive={isTransitioning && transitionDirection}
            />
          </div>
        )}

        {/* Next Card Preview */}
        {nextSong && (
          <div
            className={`card-preview card-preview-right ${isTransitioning && transitionDirection === 'next' ? 'becoming-active' : ''}`}
            onClick={() => navigateToSong(currentIndex + 1)}
          >
            <div className="preview-content">
              {nextSong.image ? (
                <img src={nextSong.image} alt={nextSong.title} className="preview-cover" />
              ) : (
                <div className="preview-cover-emoji">{nextSong.cover}</div>
              )}
              <div className="preview-info">
                <h3>{nextSong.title}</h3>
                <p>{nextSong.artist}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Arrows */}
        {prevSong && (
          <button
            className="nav-arrow nav-arrow-left"
            onClick={() => navigateToSong(currentIndex - 1)}
            aria-label="Previous song"
            disabled={isTransitioning}
          >
            ‹
          </button>
        )}
        {nextSong && (
          <button
            className="nav-arrow nav-arrow-right"
            onClick={() => navigateToSong(currentIndex + 1)}
            aria-label="Next song"
            disabled={isTransitioning}
          >
            ›
          </button>
        )}
      </div>
    </div>
  )
}

// Individual Song Card Component
function SongCard({
  song,
  isPlaying,
  onPlayPause,
  audioRef,
  canvasRef,
  isFavorite,
  onToggleFavorite,
  formatTime,
  isNewlyActive
}) {
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const audioElementRef = useRef(null)

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

  useEffect(() => {
    const audio = audioElementRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => {
      if (!isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration)
      }
    }

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
    }
  }, [])

  const handleSeek = (e) => {
    const newTime = parseFloat(e.target.value)
    if (audioElementRef.current) {
      audioElementRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  const handlePlayGame = () => {
    sessionStorage.setItem('selectedSong', JSON.stringify(song))
    window.history.pushState({}, '', '/games')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <div className={`song-card-content ${isPlaying ? 'playing' : ''}`}>
      {/* Visualizer Background */}
      <div className="visualizer-backdrop">
        <canvas
          ref={(el) => {
            audioRef(el)
            canvasRef.current = el
          }}
          className="song-visualizer"
          width="1200"
          height="600"
        />
      </div>

      {/* Favorite Button - Top Right */}
      <button
        className={`favorite-btn-absolute ${isFavorite ? 'favorited' : ''}`}
        onClick={onToggleFavorite}
      >
        {isFavorite ? '❤️' : '🤍'}
      </button>

      {/* Song Info */}
      <div className={`song-info-overlay ${isNewlyActive ? 'growing' : ''}`}>
        <div className="song-header">
          {song.image ? (
            <img src={song.image} alt={song.title} className={`song-cover-img ${isNewlyActive ? 'animate-grow' : ''}`} />
          ) : (
            <div className={`song-cover-emoji ${isNewlyActive ? 'animate-grow' : ''}`}>{song.cover}</div>
          )}
          <div className="song-details">
            <h2 className={`song-title ${isNewlyActive ? 'animate-text' : ''}`}>{song.title}</h2>
            <p className={`song-artist ${isNewlyActive ? 'animate-text' : ''}`}>{song.artist}</p>
          </div>
        </div>

        {/* Audio Player */}
        <div className={`song-player-section ${isNewlyActive ? 'animate-player' : ''}`}>
          <audio
            ref={(el) => {
              audioRef(el)
              audioElementRef.current = el
            }}
            src={`${API_URL}/audio?url=${encodeURIComponent(song.youtubeUrl)}`}
            crossOrigin="anonymous"
          />

          <div className="player-controls">
            <button className="play-pause-btn" onClick={onPlayPause}>
              {isPlaying ? '⏸' : '▶️'}
            </button>

            <div className="progress-section">
              <span className="time-current">{formatTime(currentTime)}</span>
              <input
                type="range"
                className="progress-bar"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={handleSeek}
              />
              <span className="time-duration">{formatTime(duration)}</span>
            </div>

            <button className="action-btn play-game-btn" onClick={handlePlayGame}>
              🎮 Play Game
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Song
