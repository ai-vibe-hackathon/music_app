import { useEffect, useState } from 'react'
import { getYouTubeThumbnail } from '../utils/youtube'
import './Playlist.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function Playlist({ playlistId }) {
  const [playlist, setPlaylist] = useState(null)
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState('')
  const [editedDescription, setEditedDescription] = useState('')
  const [editedGenre, setEditedGenre] = useState('')
  const [editedCoverEmoji, setEditedCoverEmoji] = useState('🎵')
  const [editedSongIds, setEditedSongIds] = useState([])
  const [allSongs, setAllSongs] = useState([])
  const [songSearchQuery, setSongSearchQuery] = useState('')
  const [saving, setSaving] = useState(false)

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

        // Initialize edit fields
        setEditedTitle(playlistData.title || '')
        setEditedDescription(playlistData.description || '')
        setEditedGenre(playlistData.genre || '')
        setEditedCoverEmoji(playlistData.cover_emoji || '🎵')

        // Fetch songs for this playlist
        const songsResponse = await fetch(`${API_URL}/api/playlists/${playlistId}/songs`)
        if (!songsResponse.ok) {
          throw new Error('Failed to fetch playlist songs')
        }
        const songsData = await songsResponse.json()
        setSongs(songsData)
        setEditedSongIds(songsData.map(s => s.id))

        // Fetch all available songs
        const allSongsResponse = await fetch(`${API_URL}/api/songs`)
        if (!allSongsResponse.ok) {
          throw new Error('Failed to fetch songs')
        }
        const allSongsData = await allSongsResponse.json()
        setAllSongs(allSongsData)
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

  const handleEditClick = () => {
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    // Reset to original values
    setEditedTitle(playlist.title || '')
    setEditedDescription(playlist.description || '')
    setEditedGenre(playlist.genre || '')
    setEditedCoverEmoji(playlist.cover_emoji || '🎵')
    setEditedSongIds(songs.map(s => s.id))
    setSongSearchQuery('')
  }

  const toggleSongSelection = (songId) => {
    setEditedSongIds(prev =>
      prev.includes(songId)
        ? prev.filter(id => id !== songId)
        : [...prev, songId]
    )
  }

  const handleSaveEdit = async () => {
    if (!editedTitle.trim()) {
      setError('Title is required')
      return
    }

    try {
      setSaving(true)
      setError(null)

      const response = await fetch(`${API_URL}/api/playlists/${playlistId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: editedTitle.trim(),
          description: editedDescription.trim(),
          genre: editedGenre.trim(),
          cover_emoji: editedCoverEmoji,
          song_ids: editedSongIds
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update playlist')
      }

      const updatedPlaylist = await response.json()
      setPlaylist(updatedPlaylist)

      // Refetch songs to get updated list
      const songsResponse = await fetch(`${API_URL}/api/playlists/${playlistId}/songs`)
      if (songsResponse.ok) {
        const songsData = await songsResponse.json()
        setSongs(songsData)
      }

      setIsEditing(false)
      setSongSearchQuery('')
    } catch (err) {
      console.error('Error updating playlist:', err)
      setError(err.message)
    } finally {
      setSaving(false)
    }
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

  const emojiOptions = ['🎵', '🎶', '🎸', '🎹', '🎤', '🎧', '🎼', '🎺', '🥁', '🎻', '🎷', '🔥', '⭐', '💎', '🌟', '✨']

  // Filter songs based on search query
  const filteredSongs = allSongs.filter(song => {
    const query = songSearchQuery.toLowerCase()
    const songName = (song.name || '').toLowerCase()
    const artistName = (song.artist_name || '').toLowerCase()
    return songName.includes(query) || artistName.includes(query)
  })

  return (
    <div className="playlist-page-container">
      <div className="playlist-header-section">
        <button onClick={handleBackClick} className="playlist-back-button">
          ← Back to Home
        </button>
        <div className="playlist-header-content">
          {isEditing ? (
            <div className="playlist-edit-form">
              <div className="emoji-edit-section">
                <div className="emoji-selector-grid">
                  {emojiOptions.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      className={`emoji-option ${editedCoverEmoji === emoji ? 'selected' : ''}`}
                      onClick={() => setEditedCoverEmoji(emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <div className="playlist-edit-fields">
                <input
                  type="text"
                  className="playlist-title-input"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  placeholder="Playlist title..."
                />
                <textarea
                  className="playlist-description-input"
                  value={editedDescription}
                  onChange={(e) => setEditedDescription(e.target.value)}
                  placeholder="Description..."
                  rows="3"
                />
                <input
                  type="text"
                  className="playlist-genre-input"
                  value={editedGenre}
                  onChange={(e) => setEditedGenre(e.target.value)}
                  placeholder="Genre..."
                />

                {/* Song Selection Section */}
                <div className="playlist-songs-edit-section">
                  <label className="songs-edit-label">Songs ({editedSongIds.length} selected)</label>

                  {/* Search input */}
                  <div className="song-search-container">
                    <input
                      type="text"
                      className="song-search-input"
                      placeholder="Search songs by name or artist..."
                      value={songSearchQuery}
                      onChange={(e) => setSongSearchQuery(e.target.value)}
                    />
                    {songSearchQuery && (
                      <button
                        type="button"
                        className="search-clear-btn"
                        onClick={() => setSongSearchQuery('')}
                        aria-label="Clear search"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Selected songs tags */}
                  {editedSongIds.length > 0 && (
                    <div className="selected-songs-tags">
                      {editedSongIds.map((songId) => {
                        const song = allSongs.find(s => s.id === songId)
                        if (!song) return null
                        return (
                          <div key={songId} className="song-tag">
                            <span className="song-tag-name">{song.name}</span>
                            <button
                              type="button"
                              className="song-tag-remove"
                              onClick={() => toggleSongSelection(songId)}
                              aria-label="Remove song"
                            >
                              ✕
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Available songs list */}
                  {filteredSongs.length === 0 ? (
                    <p className="no-songs">
                      {songSearchQuery ? `No songs found matching "${songSearchQuery}"` : 'No songs available'}
                    </p>
                  ) : (
                    <div className="playlist-edit-songs-list">
                      {filteredSongs.map((song) => (
                        <div
                          key={song.id}
                          className={`song-item ${editedSongIds.includes(song.id) ? 'selected' : ''}`}
                          onClick={() => toggleSongSelection(song.id)}
                        >
                          <div className="song-checkbox">
                            {editedSongIds.includes(song.id) ? '✓' : ''}
                          </div>
                          <div className="playlist-edit-song-info">
                            <div className="song-name">{song.name}</div>
                            <div className="song-artist">{song.artist_name || 'Unknown Artist'}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="edit-actions">
                  <button
                    onClick={handleCancelEdit}
                    className="cancel-edit-btn"
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="save-edit-btn"
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="playlist-cover-large">{playlist.cover_emoji || playlist.icon || '🎵'}</div>
              <div className="playlist-info-large">
                <h1 className="playlist-title-large">{playlist.title || playlist.name}</h1>
                <p className="playlist-description-large">{playlist.description}</p>
                {playlist.genre && <span className="playlist-genre-badge">{playlist.genre}</span>}
                <span className="playlist-song-count">{songs.length} songs</span>
                <button onClick={handleEditClick} className="playlist-edit-btn">
                  ✏️ Edit Playlist
                </button>
              </div>
            </>
          )}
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
