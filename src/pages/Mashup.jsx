import { useEffect, useState } from 'react'
import './Mashup.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function Mashup() {
  const [songs, setSongs] = useState([])
  const [selectedSongs, setSelectedSongs] = useState([])
  const [mashups, setMashups] = useState([])
  const [compatibleSongs, setCompatibleSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState(null)

  // Fetch all songs on mount
  useEffect(() => {
    fetchSongs()
    fetchMashups()
  }, [])

  const fetchSongs = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/songs`)
      if (!response.ok) throw new Error('Failed to fetch songs')
      const data = await response.json()
      setSongs(data)
    } catch (err) {
      console.error('Error fetching songs:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchMashups = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const headers = {}
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const response = await fetch(`${API_URL}/api/mashup`, { headers })
      if (!response.ok) throw new Error('Failed to fetch mashups')
      const data = await response.json()
      setMashups(data)
    } catch (err) {
      console.error('Error fetching mashups:', err)
    }
  }

  const handleSongSelect = async (song) => {
    if (selectedSongs.find(s => s.id === song.id)) {
      // Deselect
      setSelectedSongs(selectedSongs.filter(s => s.id !== song.id))
      setCompatibleSongs([])
    } else if (selectedSongs.length < 2) {
      // Select
      const newSelected = [...selectedSongs, song]
      setSelectedSongs(newSelected)

      // If this is the first song, find compatible songs
      if (newSelected.length === 1) {
        await findCompatibleSongs(song.id)
      }
    }
  }

  const findCompatibleSongs = async (songId) => {
    try {
      setAnalyzing(true)
      const response = await fetch(`${API_URL}/api/mashup/compatible/${songId}`)
      if (!response.ok) {
        console.warn('Compatible songs endpoint not available, showing all songs')
        setCompatibleSongs([])
        return
      }
      const data = await response.json()
      setCompatibleSongs(data)
    } catch (err) {
      console.error('Error finding compatible songs:', err)
      // Don't set error, just keep showing all songs
      setCompatibleSongs([])
    } finally {
      setAnalyzing(false)
    }
  }

  const createMashup = async () => {
    if (selectedSongs.length !== 2) {
      setError('Please select exactly 2 songs to create a mashup')
      return
    }

    try {
      setCreating(true)
      setError(null)

      const response = await fetch(`${API_URL}/api/mashup/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: `${selectedSongs[0].name} × ${selectedSongs[1].name}`,
          description: `Mashup of ${selectedSongs[0].name} by ${selectedSongs[0].artist_name} and ${selectedSongs[1].name} by ${selectedSongs[1].artist_name}`,
          song1_id: selectedSongs[0].id,
          song2_id: selectedSongs[1].id,
          vocal_source: selectedSongs[0].id,
          instrumental_source: selectedSongs[1].id
        })
      })

      if (!response.ok) {
        let errorMessage = 'Failed to create mashup'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
        } catch (parseError) {
          // If response is not JSON, use the response text
          const errorText = await response.text()
          errorMessage = errorText || `Server error: ${response.status} ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()

      // Refresh mashups list
      await fetchMashups()

      // Clear selection
      setSelectedSongs([])
      setCompatibleSongs([])

      alert(`Mashup created successfully! "${data.name}"`)
    } catch (err) {
      console.error('Error creating mashup:', err)
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleBackClick = () => {
    window.history.pushState({}, '', '/')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handlePlayMashup = async (mashup) => {
    try {
      // Fetch the mashup audio URLs
      const response = await fetch(`${API_URL}/api/mashup/${mashup.id}/audio`)
      if (!response.ok) {
        throw new Error('Failed to fetch mashup audio')
      }

      const audioData = await response.json()

      // Create a simple mashup player modal/overlay
      const mashupPlayer = document.createElement('div')
      mashupPlayer.className = 'mashup-player-overlay'
      mashupPlayer.innerHTML = `
        <div class="mashup-player-modal">
          <div class="mashup-player-header">
            <h2>🎧 ${mashup.name}</h2>
            <button class="mashup-player-close">✕</button>
          </div>
          <div class="mashup-player-info">
            <p>${mashup.song1_name} × ${mashup.song2_name}</p>
            <p class="mashup-compatibility">${mashup.compatibility_score}% Compatible</p>
          </div>
          <div class="mashup-player-controls">
            <button class="mashup-player-play">▶️ Play Mashup</button>
            <button class="mashup-player-stop" style="display:none;">⏹ Stop</button>
          </div>
          <div class="mashup-player-tracks">
            <div class="track-control">
              <label>Track 1 Volume</label>
              <input type="range" class="track1-volume" min="0" max="100" value="50">
              <span class="volume-label">50%</span>
            </div>
            <div class="track-control">
              <label>Track 2 Volume</label>
              <input type="range" class="track2-volume" min="0" max="100" value="50">
              <span class="volume-label">50%</span>
            </div>
          </div>
        </div>
      `

      document.body.appendChild(mashupPlayer)

      // Create audio elements
      const audio1 = new Audio(`${API_URL}/audio?url=${encodeURIComponent(audioData.song1_url)}`)
      const audio2 = new Audio(`${API_URL}/audio?url=${encodeURIComponent(audioData.song2_url)}`)

      audio1.volume = 0.5
      audio2.volume = 0.5

      // Get controls
      const playBtn = mashupPlayer.querySelector('.mashup-player-play')
      const stopBtn = mashupPlayer.querySelector('.mashup-player-stop')
      const closeBtn = mashupPlayer.querySelector('.mashup-player-close')
      const track1Volume = mashupPlayer.querySelector('.track1-volume')
      const track2Volume = mashupPlayer.querySelector('.track2-volume')

      // Volume controls
      track1Volume.addEventListener('input', (e) => {
        audio1.volume = e.target.value / 100
        e.target.nextElementSibling.textContent = `${e.target.value}%`
      })

      track2Volume.addEventListener('input', (e) => {
        audio2.volume = e.target.value / 100
        e.target.nextElementSibling.textContent = `${e.target.value}%`
      })

      // Play button
      playBtn.addEventListener('click', async () => {
        try {
          await Promise.all([audio1.play(), audio2.play()])
          playBtn.style.display = 'none'
          stopBtn.style.display = 'block'
        } catch (err) {
          console.error('Error playing mashup:', err)
          alert('Error playing mashup. Please try again.')
        }
      })

      // Stop button
      stopBtn.addEventListener('click', () => {
        audio1.pause()
        audio2.pause()
        audio1.currentTime = 0
        audio2.currentTime = 0
        playBtn.style.display = 'block'
        stopBtn.style.display = 'none'
      })

      // Close button
      const cleanup = () => {
        audio1.pause()
        audio2.pause()
        mashupPlayer.remove()
      }

      closeBtn.addEventListener('click', cleanup)
      mashupPlayer.addEventListener('click', (e) => {
        if (e.target === mashupPlayer) {
          cleanup()
        }
      })

    } catch (error) {
      console.error('Error playing mashup:', error)
      alert('Error playing mashup. Please try again.')
    }
  }

  const handleDeleteMashup = async (mashupId) => {
    if (!confirm('Are you sure you want to delete this mashup? This action cannot be undone.')) {
      return
    }

    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch(`${API_URL}/api/mashup/${mashupId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to delete mashup')
      }

      // Refresh mashups list
      await fetchMashups()
      alert('Mashup deleted successfully!')
    } catch (error) {
      console.error('Error deleting mashup:', error)
      alert(`Error: ${error.message}`)
    }
  }

  const getCompatibilityScore = (song) => {
    const compatible = compatibleSongs.find(c => c.id === song.id)
    return compatible ? compatible.compatibility_score : null
  }

  const getCompatibilityClass = (score) => {
    if (score >= 80) return 'excellent'
    if (score >= 60) return 'good'
    if (score >= 40) return 'fair'
    return 'poor'
  }

  const getYouTubeThumbnail = (youtubeUrl) => {
    if (!youtubeUrl) return null

    // Extract video ID from YouTube URL
    const videoId = youtubeUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/)?.[1]
    if (!videoId) return null

    // Return high quality thumbnail URL
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
  }

  if (loading) {
    return (
      <div className="mashup-container">
        <div className="mashup-header">
          <button onClick={handleBackClick} className="back-button">
            ← Back to Home
          </button>
        </div>
        <div className="loading-message">Loading songs...</div>
      </div>
    )
  }

  return (
    <div className="mashup-container">
      <div className="mashup-header">
        <button onClick={handleBackClick} className="back-button">
          ← Back to Home
        </button>
        <h1 className="mashup-title">🎧 Song Mashup Studio</h1>
        <p className="mashup-subtitle">Select 2 songs to create an AI-powered mashup</p>
      </div>

      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      <div className="mashup-content">
        {/* Selected Songs Panel */}
        <div className="selected-panel">
          <h2>Selected Songs ({selectedSongs.length}/2)</h2>
          <div className="selected-songs">
            {selectedSongs.length === 0 ? (
              <p className="placeholder-text">Select songs from the library below</p>
            ) : (
              selectedSongs.map(song => (
                <div key={song.id} className="selected-song">
                  <div className="song-info">
                    <span className="song-icon">🎵</span>
                    <div>
                      <h3>{song.name}</h3>
                      <p>{song.artist_name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSongSelect(song)}
                    className="remove-button"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>

          <button
            onClick={createMashup}
            disabled={selectedSongs.length !== 2 || creating}
            className="create-mashup-button"
          >
            {creating ? '🎛️ Creating Mashup...' : '✨ Create Mashup'}
          </button>
        </div>

        {/* Song Library */}
        <div className="song-library">
          <h2>
            {analyzing ? 'Finding Compatible Songs...' :
             compatibleSongs.length > 0 ? 'Compatible Songs' :
             'Song Library'}
          </h2>
          <div className="songs-grid">
            {(compatibleSongs.length > 0 ? compatibleSongs : songs).map(song => {
              const isSelected = selectedSongs.find(s => s.id === song.id)
              const score = getCompatibilityScore(song)
              const canSelect = selectedSongs.length < 2 || isSelected
              const thumbnailUrl = getYouTubeThumbnail(song.youtube_url)

              return (
                <div
                  key={song.id}
                  className={`song-card ${isSelected ? 'selected' : ''} ${!canSelect ? 'disabled' : ''}`}
                  onClick={() => canSelect && handleSongSelect(song)}
                >
                  {thumbnailUrl ? (
                    <div className="song-card-thumbnail">
                      <img src={thumbnailUrl} alt={song.name} onError={(e) => e.target.style.display = 'none'} />
                      {isSelected && <span className="selected-badge">✓</span>}
                    </div>
                  ) : (
                    <div className="song-card-header">
                      <span className="song-icon">🎵</span>
                      {isSelected && <span className="selected-badge">✓</span>}
                    </div>
                  )}
                  <h3 className="song-name">{song.name}</h3>
                  <p className="song-artist">{song.artist_name}</p>
                  {score !== null && (
                    <div className={`compatibility-badge ${getCompatibilityClass(score)}`}>
                      {score}% Match
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Created Mashups Section */}
      <div className="mashups-section">
        <h2 className="mashups-title">
          🎼 Created Mashups
          {mashups.length > 0 && <span className="mashups-count">({mashups.length})</span>}
        </h2>

        {mashups.length > 0 ? (
          <div className="mashups-grid">
            {mashups.map(mashup => (
              <div key={mashup.id} className="mashup-card">
                <div className="mashup-card-header">
                  <div className="mashup-icon">🎧</div>
                  <div className={`mashup-compatibility ${getCompatibilityClass(mashup.compatibility_score)}`}>
                    {mashup.compatibility_score}%
                  </div>
                </div>

                <div className="mashup-card-body">
                  <h3 className="mashup-title">{mashup.name}</h3>
                  <p className="mashup-description">{mashup.description}</p>

                  <div className="mashup-songs">
                    <div className="mashup-song">
                      <span className="song-label">Song 1:</span>
                      <span className="song-name">{mashup.song1_name}</span>
                      <span className="artist-name">{mashup.artist1_name}</span>
                    </div>
                    <div className="mashup-divider">×</div>
                    <div className="mashup-song">
                      <span className="song-label">Song 2:</span>
                      <span className="song-name">{mashup.song2_name}</span>
                      <span className="artist-name">{mashup.artist2_name}</span>
                    </div>
                  </div>

                  <div className="mashup-meta">
                    <span className="meta-item">
                      📅 {new Date(mashup.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                    {mashup.plays_count > 0 && (
                      <span className="meta-item">
                        ▶️ {mashup.plays_count} {mashup.plays_count === 1 ? 'play' : 'plays'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mashup-card-footer">
                  <button
                    onClick={() => handlePlayMashup(mashup)}
                    className="play-mashup-button"
                  >
                    ▶️ Listen
                  </button>
                  {mashup.is_mine && (
                    <button
                      onClick={() => handleDeleteMashup(mashup.id)}
                      className="delete-mashup-button"
                      title="Delete this mashup"
                    >
                      🗑️ Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mashups-empty">
            <div className="empty-icon">🎵</div>
            <p className="empty-message">No mashups created yet</p>
            <p className="empty-hint">Select 2 songs above to create your first mashup!</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Mashup
