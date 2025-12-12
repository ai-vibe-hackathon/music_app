import { useState, useEffect } from 'react'
import './CreatePlaylistModal.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function CreatePlaylistModal({ isOpen, onClose, onPlaylistCreated }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [genre, setGenre] = useState('')
  const [coverEmoji, setCoverEmoji] = useState('🎵')
  const [songs, setSongs] = useState([])
  const [selectedSongs, setSelectedSongs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [songsLoading, setSongsLoading] = useState(true)

  // Fetch songs from API
  useEffect(() => {
    if (isOpen) {
      fetchSongs()
    }
  }, [isOpen])

  const fetchSongs = async () => {
    try {
      setSongsLoading(true)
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
      setSongsLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!title.trim()) {
      setError('Please enter a playlist title')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_URL}/api/playlists`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          genre: genre.trim(),
          cover_emoji: coverEmoji,
          song_ids: selectedSongs
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create playlist')
      }

      const newPlaylist = await response.json()

      // Reset form
      setTitle('')
      setDescription('')
      setGenre('')
      setCoverEmoji('🎵')
      setSelectedSongs([])

      // Notify parent component
      if (onPlaylistCreated) {
        onPlaylistCreated(newPlaylist)
      }

      onClose()
    } catch (err) {
      console.error('Error creating playlist:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleSongSelection = (songId) => {
    setSelectedSongs(prev =>
      prev.includes(songId)
        ? prev.filter(id => id !== songId)
        : [...prev, songId]
    )
  }

  if (!isOpen) return null

  const emojiOptions = ['🎵', '🎶', '🎸', '🎹', '🎤', '🎧', '🎼', '🎺', '🥁', '🎻', '🎷', '🔥', '⭐', '💎', '🌟', '✨']

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Playlist</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="playlist-form">
          <div className="form-group">
            <label htmlFor="title">Playlist Title *</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter playlist name..."
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your playlist..."
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="genre">Genre</label>
              <input
                id="genre"
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="e.g., Pop, Rock..."
              />
            </div>

            <div className="form-group">
              <label>Cover Emoji</label>
              <div className="emoji-selector">
                {emojiOptions.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    className={`emoji-option ${coverEmoji === emoji ? 'selected' : ''}`}
                    onClick={() => setCoverEmoji(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Select Songs (Optional)</label>
            {songsLoading ? (
              <p className="loading-text">Loading songs...</p>
            ) : songs.length === 0 ? (
              <p className="no-songs">No songs available</p>
            ) : (
              <div className="songs-list">
                {songs.map((song) => (
                  <div
                    key={song.id}
                    className={`song-item ${selectedSongs.includes(song.id) ? 'selected' : ''}`}
                    onClick={() => toggleSongSelection(song.id)}
                  >
                    <div className="song-checkbox">
                      {selectedSongs.includes(song.id) ? '✓' : ''}
                    </div>
                    <div className="song-info">
                      <div className="song-name">{song.name}</div>
                      <div className="song-artist">{song.artist_name || 'Unknown Artist'}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Creating...' : 'Create Playlist'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreatePlaylistModal
