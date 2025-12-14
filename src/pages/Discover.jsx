import { useState, useEffect } from 'react'
import { useFavorites } from '../contexts/FavoritesContext'
import CreatePlaylistModal from '../components/CreatePlaylistModal'
import CreateSongModal from '../components/CreateSongModal'
import { getYouTubeThumbnail } from '../utils/youtube'
import './Discover.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function Discover() {
  const [activeTab, setActiveTab] = useState('songs') // 'songs' or 'playlists'
  const [searchQuery, setSearchQuery] = useState('')
  const [songs, setSongs] = useState([])
  const [playlists, setPlaylists] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false)
  const [isSongModalOpen, setIsSongModalOpen] = useState(false)
  const { toggleFavorite, isFavorite } = useFavorites()

  // Fetch songs from API
  useEffect(() => {
    const fetchSongs = async () => {
      try {
        setLoading(true)
        const response = await fetch(`${API_URL}/api/songs`)
        if (!response.ok) {
          throw new Error('Failed to fetch songs')
        }
        const data = await response.json()
        setSongs(data)
        setError(null)
      } catch (err) {
        console.error('Error fetching songs:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (activeTab === 'songs') {
      fetchSongs()
    }
  }, [activeTab])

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

    if (activeTab === 'playlists') {
      fetchPlaylists()
    }
  }, [activeTab])

  // Filter songs based on search query
  const filteredSongs = songs.filter(song =>
    song.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    song.artist_name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Filter playlists based on search query
  const filteredPlaylists = playlists.filter(playlist =>
    playlist.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    playlist.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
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

  const handleSongClick = (song) => {
    // Navigate to song page
    window.history.pushState({}, '', `/song/${song.id}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handlePlaylistClick = (playlist) => {
    // Navigate to playlist page
    window.history.pushState({}, '', `/playlist/${playlist.id}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handleFavoriteClick = (e, id) => {
    e.stopPropagation()
    toggleFavorite(id)
  }

  const handlePlaylistCreated = (newPlaylist) => {
    const playlistWithOwnership = { ...newPlaylist, is_mine: true }
    setPlaylists(prev => [playlistWithOwnership, ...prev])
  }

  const handleSongCreated = (newSong) => {
    setSongs(prev => [newSong, ...prev])
  }

  const renderSongsTab = () => (
    <>
      {loading ? (
        <div className="discover-loading-state">
          <p>Loading songs...</p>
        </div>
      ) : error ? (
        <div className="discover-error-state">
          <h3>Error loading songs</h3>
          <p>{error}</p>
        </div>
      ) : (
        <div className="discover-songs-grid">
          {filteredSongs.length > 0 ? (
            filteredSongs.map((song) => (
              <div
                key={song.id}
                className="discover-song-card"
                onClick={() => handleSongClick(song)}
              >
                <div className="discover-song-cover">
                  {getYouTubeThumbnail(song.youtube_url) || song.cover_image_url ? (
                    <img
                      src={getYouTubeThumbnail(song.youtube_url) || song.cover_image_url}
                      alt={song.name}
                      onError={(e) => {
                        e.target.style.display = 'none'
                        const placeholder = e.target.nextElementSibling
                        if (placeholder) {
                          placeholder.style.display = 'flex'
                        }
                      }}
                    />
                  ) : null}
                  <div
                    className="discover-song-cover-placeholder"
                    style={{ display: getYouTubeThumbnail(song.youtube_url) || song.cover_image_url ? 'none' : 'flex' }}
                  >
                    <span className="discover-song-icon">🎵</span>
                  </div>
                </div>
                <div className="discover-song-info">
                  <h3 className="discover-song-title">{song.name}</h3>
                  <p className="discover-song-artist">{song.artist_name || 'Unknown Artist'}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="discover-no-results">
              <h3>No songs found</h3>
              <p>Try searching with different keywords</p>
            </div>
          )}
        </div>
      )}
    </>
  )

  const renderPlaylistsTab = () => (
    <>
      {loading ? (
        <div className="discover-loading-state">
          <p>Loading playlists...</p>
        </div>
      ) : error ? (
        <div className="discover-error-state">
          <h3>Error loading playlists</h3>
          <p>{error}</p>
        </div>
      ) : (
        <>
          {/* My Playlists Section */}
          {myPlaylists.length > 0 && (
            <div className="discover-playlist-section">
              <h2 className="discover-section-title">My Playlists</h2>
              <div className="discover-playlists-grid">
                {myPlaylists.map((playlist) => (
                  <div
                    key={playlist.id}
                    className="discover-playlist-card"
                    onClick={() => handlePlaylistClick(playlist)}
                  >
                    <button
                      className={`discover-favorite-btn ${isFavorite(playlist.id) ? 'favorited' : ''}`}
                      onClick={(e) => handleFavoriteClick(e, playlist.id)}
                      aria-label={isFavorite(playlist.id) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      {isFavorite(playlist.id) ? '❤️' : '🤍'}
                    </button>
                    <div className="discover-playlist-cover">
                      <span className="discover-playlist-icon">{playlist.cover_emoji || playlist.icon || '🎵'}</span>
                    </div>
                    <div className="discover-playlist-info">
                      <h3 className="discover-playlist-title">{playlist.title || playlist.name}</h3>
                      <p className="discover-playlist-description">{playlist.description}</p>
                      {playlist.genre && (
                        <span className="discover-playlist-genre">{playlist.genre}</span>
                      )}
                      <div className="discover-playlist-meta">
                        {playlist.song_count !== undefined && (
                          <span className="discover-playlist-count">{playlist.song_count} songs</span>
                        )}
                        {playlist.favorites_count !== undefined && (
                          <span className="discover-playlist-favorites">❤️ {playlist.favorites_count.toLocaleString()}</span>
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
            <div className="discover-playlist-section">
              <h2 className="discover-section-title">Favorited Playlists</h2>
              <div className="discover-playlists-grid">
                {favoritedPlaylists.map((playlist) => (
                  <div
                    key={playlist.id}
                    className="discover-playlist-card"
                    onClick={() => handlePlaylistClick(playlist)}
                  >
                    <button
                      className={`discover-favorite-btn ${isFavorite(playlist.id) ? 'favorited' : ''}`}
                      onClick={(e) => handleFavoriteClick(e, playlist.id)}
                      aria-label={isFavorite(playlist.id) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      {isFavorite(playlist.id) ? '❤️' : '🤍'}
                    </button>
                    <div className="discover-playlist-cover">
                      <span className="discover-playlist-icon">{playlist.cover_emoji || playlist.icon || '🎵'}</span>
                    </div>
                    <div className="discover-playlist-info">
                      <h3 className="discover-playlist-title">{playlist.title || playlist.name}</h3>
                      <p className="discover-playlist-description">{playlist.description}</p>
                      {playlist.genre && (
                        <span className="discover-playlist-genre">{playlist.genre}</span>
                      )}
                      <div className="discover-playlist-meta">
                        {playlist.song_count !== undefined && (
                          <span className="discover-playlist-count">{playlist.song_count} songs</span>
                        )}
                        {playlist.favorites_count !== undefined && (
                          <span className="discover-playlist-favorites">❤️ {playlist.favorites_count.toLocaleString()}</span>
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
            <div className="discover-playlist-section">
              <h2 className="discover-section-title">All Playlists</h2>
              <div className="discover-playlists-grid">
                {otherPlaylists.map((playlist) => (
                  <div
                    key={playlist.id}
                    className="discover-playlist-card"
                    onClick={() => handlePlaylistClick(playlist)}
                  >
                    <button
                      className={`discover-favorite-btn ${isFavorite(playlist.id) ? 'favorited' : ''}`}
                      onClick={(e) => handleFavoriteClick(e, playlist.id)}
                      aria-label={isFavorite(playlist.id) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      {isFavorite(playlist.id) ? '❤️' : '🤍'}
                    </button>
                    <div className="discover-playlist-cover">
                      <span className="discover-playlist-icon">{playlist.cover_emoji || playlist.icon || '🎵'}</span>
                    </div>
                    <div className="discover-playlist-info">
                      <h3 className="discover-playlist-title">{playlist.title || playlist.name}</h3>
                      <p className="discover-playlist-description">{playlist.description}</p>
                      {playlist.genre && (
                        <span className="discover-playlist-genre">{playlist.genre}</span>
                      )}
                      <div className="discover-playlist-meta">
                        {playlist.song_count !== undefined && (
                          <span className="discover-playlist-count">{playlist.song_count} songs</span>
                        )}
                        {playlist.favorites_count !== undefined && (
                          <span className="discover-playlist-favorites">❤️ {playlist.favorites_count.toLocaleString()}</span>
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
            <div className="discover-no-results">
              <h3>No playlists found</h3>
              <p>Try searching with different keywords</p>
            </div>
          )}
        </>
      )}
    </>
  )

  return (
    <div className="discover-container">
      <div className="discover-header">
        <div className="discover-header-content">
          <div>
            <h1 className="discover-title">Discover</h1>
            <p className="discover-subtitle">Find new music and curated playlists</p>
          </div>
          {activeTab === 'playlists' && (
            <button className="discover-create-playlist-btn" onClick={() => setIsPlaylistModalOpen(true)}>
              <span className="discover-plus-icon">+</span> Create Playlist
            </button>
          )}
          {activeTab === 'songs' && (
            <button className="discover-create-playlist-btn" onClick={() => setIsSongModalOpen(true)}>
              <span className="discover-plus-icon">+</span> Create Song
            </button>
          )}
        </div>
      </div>

      <div className="discover-tabs">
        <button
          className={`discover-tab ${activeTab === 'songs' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('songs')
            setSearchQuery('')
          }}
        >
          Songs
        </button>
        <button
          className={`discover-tab ${activeTab === 'playlists' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('playlists')
            setSearchQuery('')
          }}
        >
          Playlists
        </button>
      </div>

      <div className="discover-search-section">
        <div className="discover-search-container">
          <svg
            className="discover-search-icon"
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
            placeholder={`Search ${activeTab}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="discover-search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="discover-clear-search"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="discover-content">
        {activeTab === 'songs' ? renderSongsTab() : renderPlaylistsTab()}
      </div>

      <CreateSongModal
        isOpen={isSongModalOpen}
        onClose={() => setIsSongModalOpen(false)}
        onSongCreated={handleSongCreated}
      />

      <CreatePlaylistModal
        isOpen={isPlaylistModalOpen}
        onClose={() => setIsPlaylistModalOpen(false)}
        onPlaylistCreated={handlePlaylistCreated}
      />
    </div>
  )
}

export default Discover
