import { useState, useEffect } from 'react'
import { useFavorites } from '../contexts/FavoritesContext'
import CreatePlaylistModal from '../components/CreatePlaylistModal'
import './Playlists.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function Playlists({ onPlaylistSelect }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [playlists, setPlaylists] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { toggleFavorite, isFavorite } = useFavorites()

  // Fetch playlists from API
  useEffect(() => {
    const fetchPlaylists = async () => {
      try {
        setLoading(true)
        const response = await fetch(`${API_URL}/api/playlists`)
        if (!response.ok) {
          throw new Error('Failed to fetch playlists')
        }
        const data = await response.json()
        setPlaylists(data)
        setError(null)
      } catch (err) {
        console.error('Error fetching playlists:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchPlaylists()
  }, [])

  // Filter playlists based on search query
  const filteredPlaylists = playlists.filter(playlist =>
    playlist.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    playlist.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    playlist.genre?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Organize playlists into sections
  const myPlaylists = filteredPlaylists.filter(playlist => playlist.is_mine)
  const favoritedPlaylists = filteredPlaylists.filter(playlist =>
    !playlist.is_mine && isFavorite(playlist.id)
  )
  const otherPlaylists = filteredPlaylists.filter(playlist =>
    !playlist.is_mine && !isFavorite(playlist.id)
  )

  const handlePlaylistClick = (playlist) => {
    if (onPlaylistSelect) {
      onPlaylistSelect(playlist)
    }
    // Navigate to individual playlist view
    window.history.pushState({}, '', `/playlist/${playlist.id}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handleFavoriteClick = (e, playlistId) => {
    e.stopPropagation() // Prevent triggering playlist click
    toggleFavorite(playlistId)
  }

  const handlePlaylistCreated = (newPlaylist) => {
    // Mark the new playlist as mine
    const playlistWithOwnership = { ...newPlaylist, is_mine: true }
    // Add the new playlist to the list
    setPlaylists(prev => [playlistWithOwnership, ...prev])
  }

  return (
    <div className="playlists-container">
      <div className="playlists-header">
        <div className="header-content">
          <div>
            <h1 className="playlists-title">Playlists</h1>
            <p className="playlists-subtitle">Discover curated collections of music</p>
          </div>
          <button className="create-playlist-btn" onClick={() => setIsModalOpen(true)}>
            <span className="plus-icon">+</span> Create Playlist
          </button>
        </div>
      </div>

      <div className="search-section">
        <div className="search-container">
          <svg
            className="search-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search playlists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="clear-search"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <p>Loading playlists...</p>
        </div>
      ) : error ? (
        <div className="error-state">
          <h3>Error loading playlists</h3>
          <p>{error}</p>
        </div>
      ) : (
        <>
          {/* My Playlists Section */}
          {myPlaylists.length > 0 && (
            <div className="playlist-section">
              <h2 className="section-title">My Playlists</h2>
              <div className="playlists-grid">
                {myPlaylists.map((playlist) => (
                  <div
                    key={playlist.id}
                    className="playlist-card"
                    onClick={() => handlePlaylistClick(playlist)}
                  >
                    <button
                      className={`favorite-btn ${isFavorite(playlist.id) ? 'favorited' : ''}`}
                      onClick={(e) => handleFavoriteClick(e, playlist.id)}
                      aria-label={isFavorite(playlist.id) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      {isFavorite(playlist.id) ? '❤️' : '🤍'}
                    </button>
                    <div className="playlist-info">
                      <h3 className="playlist-title">{playlist.title}</h3>
                      <p className="playlist-description">{playlist.description}</p>
                      {playlist.genre && (
                        <span className="playlist-genre">{playlist.genre}</span>
                      )}
                      <div className="playlist-meta">
                        {playlist.song_count !== undefined && (
                          <span className="playlist-count">{playlist.song_count} songs</span>
                        )}
                        {playlist.favorites_count !== undefined && (
                          <span className="playlist-favorites">❤️ {playlist.favorites_count.toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Favorited Playlists Section */}
          {favoritedPlaylists.length > 0 && (
            <div className="playlist-section">
              <h2 className="section-title">Favorited Playlists</h2>
              <div className="playlists-grid">
                {favoritedPlaylists.map((playlist) => (
                  <div
                    key={playlist.id}
                    className="playlist-card"
                    onClick={() => handlePlaylistClick(playlist)}
                  >
                    <button
                      className={`favorite-btn ${isFavorite(playlist.id) ? 'favorited' : ''}`}
                      onClick={(e) => handleFavoriteClick(e, playlist.id)}
                      aria-label={isFavorite(playlist.id) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      {isFavorite(playlist.id) ? '❤️' : '🤍'}
                    </button>
                    <div className="playlist-info">
                      <h3 className="playlist-title">{playlist.title}</h3>
                      <p className="playlist-description">{playlist.description}</p>
                      {playlist.genre && (
                        <span className="playlist-genre">{playlist.genre}</span>
                      )}
                      <div className="playlist-meta">
                        {playlist.song_count !== undefined && (
                          <span className="playlist-count">{playlist.song_count} songs</span>
                        )}
                        {playlist.favorites_count !== undefined && (
                          <span className="playlist-favorites">❤️ {playlist.favorites_count.toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Other Playlists Section */}
          {otherPlaylists.length > 0 && (
            <div className="playlist-section">
              <h2 className="section-title">All Playlists</h2>
              <div className="playlists-grid">
                {otherPlaylists.map((playlist) => (
                  <div
                    key={playlist.id}
                    className="playlist-card"
                    onClick={() => handlePlaylistClick(playlist)}
                  >
                    <button
                      className={`favorite-btn ${isFavorite(playlist.id) ? 'favorited' : ''}`}
                      onClick={(e) => handleFavoriteClick(e, playlist.id)}
                      aria-label={isFavorite(playlist.id) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      {isFavorite(playlist.id) ? '❤️' : '🤍'}
                    </button>
                    <div className="playlist-info">
                      <h3 className="playlist-title">{playlist.title}</h3>
                      <p className="playlist-description">{playlist.description}</p>
                      {playlist.genre && (
                        <span className="playlist-genre">{playlist.genre}</span>
                      )}
                      <div className="playlist-meta">
                        {playlist.song_count !== undefined && (
                          <span className="playlist-count">{playlist.song_count} songs</span>
                        )}
                        {playlist.favorites_count !== undefined && (
                          <span className="playlist-favorites">❤️ {playlist.favorites_count.toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No results message */}
          {filteredPlaylists.length === 0 && (
            <div className="no-results">
              <h3>No playlists found</h3>
              <p>Try searching with different keywords</p>
            </div>
          )}
        </>
      )}

      <CreatePlaylistModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onPlaylistCreated={handlePlaylistCreated}
      />
    </div>
  )
}

export default Playlists
