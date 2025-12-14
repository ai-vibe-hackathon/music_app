import { useEffect, useState } from 'react'
import { getYouTubeThumbnail } from '../utils/youtube'
import './Playlist.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function Playlist({ playlistId }) {
  const [playlist, setPlaylist] = useState(null)
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPlaylistData = async () => {
      try {
        setLoading(true)
        setError(null)

        // Fetch playlist info
        const playlistResponse = await fetch(`${API_URL}/api/playlists/${playlistId}`)
        if (!playlistResponse.ok) {
          throw new Error('Failed to fetch playlist')
        }
        const playlistData = await playlistResponse.json()
        setPlaylist(playlistData)

        // Fetch songs for this playlist
        const songsResponse = await fetch(`${API_URL}/api/playlists/${playlistId}/songs`)
        if (!songsResponse.ok) {
          throw new Error('Failed to fetch playlist songs')
        }
        const songsData = await songsResponse.json()
        setSongs(songsData)
      } catch (err) {
        console.error('Error fetching playlist data:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (playlistId) {
      fetchPlaylistData()
    }
  }, [playlistId])

  const handleSongClick = (song) => {
    // Navigate to song page using YouTube URL
    const videoId = song.youtube_url.split('v=')[1]?.split('&')[0]
    if (videoId) {
      window.history.pushState({}, '', `/song/${videoId}`)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  const handleBackClick = () => {
    window.history.pushState({}, '', '/')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  if (loading) {
    return (
      <div className="playlist-page-container">
        <div className="playlist-header-section">
          <button onClick={handleBackClick} className="playlist-back-button">
            ← Back to Home
          </button>
        </div>
        <div style={{ textAlign: 'center', padding: '2rem', color: '#fff' }}>
          Loading playlist...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="playlist-page-container">
        <div className="playlist-header-section">
          <button onClick={handleBackClick} className="playlist-back-button">
            ← Back to Home
          </button>
        </div>
        <div style={{ textAlign: 'center', padding: '2rem', color: '#ff6b6b' }}>
          Error: {error}
        </div>
      </div>
    )
  }

  if (!playlist) return null

  return (
    <div className="playlist-page-container">
      <div className="playlist-header-section">
        <button onClick={handleBackClick} className="playlist-back-button">
          ← Back to Home
        </button>
        <div className="playlist-header-content">
          <div className="playlist-cover-large">{playlist.icon || '🎵'}</div>
          <div className="playlist-info-large">
            <h1 className="playlist-title-large">{playlist.name}</h1>
            <p className="playlist-description-large">{playlist.description}</p>
            <span className="playlist-song-count">{songs.length} songs</span>
          </div>
        </div>
      </div>

      <div className="playlist-songs-section">
        <div className="playlist-songs-list">
          {songs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
              No songs in this playlist yet
            </div>
          ) : (
            songs.map((song, index) => (
              <div
                key={song.id}
                className="playlist-song-row"
                onClick={() => handleSongClick(song)}
              >
                <div className="playlist-song-number">{index + 1}</div>
                <div className="playlist-song-cover-small">
                  {getYouTubeThumbnail(song.youtube_url) ? (
                    <img
                      src={getYouTubeThumbnail(song.youtube_url)}
                      alt={song.name}
                      className="playlist-song-thumbnail"
                    />
                  ) : (
                    <span className="playlist-song-icon">🎵</span>
                  )}
                </div>
                <div className="playlist-song-details">
                  <h3 className="playlist-song-title">{song.name}</h3>
                  <p className="playlist-song-artist">{song.artist_name}</p>
                </div>
                <button className="playlist-play-button">▶ Play</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Playlist
