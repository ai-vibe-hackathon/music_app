import { useState, useEffect } from 'react'
import './CreateSongModal.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function CreateSongModal({ isOpen, onClose, onSongCreated }) {
  const [name, setName] = useState('')
  const [artistName, setArtistName] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [audioFile, setAudioFile] = useState(null)
  const [sourceType, setSourceType] = useState('youtube') // 'youtube' or 'upload'
  const [difficulty, setDifficulty] = useState('medium')
  const [coverImageUrl, setCoverImageUrl] = useState('')
  const [artists, setArtists] = useState([])
  const [selectedArtistId, setSelectedArtistId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [artistsLoading, setArtistsLoading] = useState(true)
  const [useExistingArtist, setUseExistingArtist] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  // Fetch artists from API
  useEffect(() => {
    if (isOpen) {
      fetchArtists()
    }
  }, [isOpen])

  const fetchArtists = async () => {
    try {
      setArtistsLoading(true)
      const response = await fetch(`${API_URL}/api/artists`)
      if (!response.ok) {
        throw new Error('Failed to fetch artists')
      }
      const data = await response.json()
      setArtists(data)
      setError(null)
    } catch (err) {
      console.error('Error fetching artists:', err)
      setError(err.message)
    } finally {
      setArtistsLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!name.trim()) {
      setError('Please enter a song name')
      return
    }

    if (!useExistingArtist && !artistName.trim()) {
      setError('Please enter an artist name')
      return
    }

    if (useExistingArtist && !selectedArtistId) {
      setError('Please select an artist')
      return
    }

    if (sourceType === 'youtube' && !youtubeUrl.trim()) {
      setError('Please enter a YouTube URL')
      return
    }

    if (sourceType === 'upload' && !audioFile) {
      setError('Please select an audio file to upload')
      return
    }

    // Validate YouTube URL if provided
    if (sourceType === 'youtube') {
      const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/
      if (!youtubeRegex.test(youtubeUrl.trim())) {
        setError('Please enter a valid YouTube URL')
        return
      }
    }

    // Validate audio file format
    if (sourceType === 'upload') {
      const allowedFormats = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a']
      if (!allowedFormats.includes(audioFile.type) && !audioFile.name.match(/\.(mp3|wav|ogg|m4a)$/i)) {
        setError('Please upload a valid audio file (MP3, WAV, OGG, or M4A)')
        return
      }
    }

    try {
      setLoading(true)
      setError(null)
      setUploadProgress(0)

      const formData = new FormData()
      formData.append('name', name.trim())
      formData.append('difficulty', difficulty)

      if (useExistingArtist) {
        formData.append('artist_id', selectedArtistId)
      } else {
        formData.append('artist_name', artistName.trim())
      }

      if (sourceType === 'youtube') {
        formData.append('youtube_url', youtubeUrl.trim())
        formData.append('source_type', 'youtube')
      } else {
        formData.append('audio_file', audioFile)
        formData.append('source_type', 'upload')
      }

      if (coverImageUrl.trim()) {
        formData.append('cover_image_url', coverImageUrl.trim())
      }

      const xhr = new XMLHttpRequest()

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = Math.round((e.loaded / e.total) * 100)
          setUploadProgress(percentComplete)
        }
      })

      // Handle response
      const response = await new Promise((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText))
          } else {
            reject(new Error(JSON.parse(xhr.responseText).error || 'Failed to create song'))
          }
        }
        xhr.onerror = () => reject(new Error('Network error'))
        xhr.open('POST', `${API_URL}/api/songs`)
        xhr.send(formData)
      })

      // Reset form
      setName('')
      setArtistName('')
      setYoutubeUrl('')
      setAudioFile(null)
      setDifficulty('medium')
      setCoverImageUrl('')
      setSelectedArtistId(null)
      setUseExistingArtist(false)
      setSourceType('youtube')
      setUploadProgress(0)

      // Notify parent component
      if (onSongCreated) {
        onSongCreated(response)
      }

      onClose()
    } catch (err) {
      console.error('Error creating song:', err)
      setError(err.message)
      setUploadProgress(0)
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setAudioFile(file)
      setError(null)
    }
  }

  if (!isOpen) return null

  const difficultyOptions = ['easy', 'medium', 'hard']

  return (
    <div className="song-modal-overlay" onClick={onClose}>
      <div className="song-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="song-modal-header">
          <h2>Add New Song</h2>
          <button className="song-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="song-form">
          <div className="song-form-group">
            <label htmlFor="song-name">Song Name *</label>
            <input
              id="song-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter song name..."
              required
            />
          </div>

          <div className="song-form-group">
            <label className="song-artist-toggle">
              <input
                type="checkbox"
                checked={useExistingArtist}
                onChange={(e) => setUseExistingArtist(e.target.checked)}
              />
              <span>Use existing artist</span>
            </label>
          </div>

          {useExistingArtist ? (
            <div className="song-form-group">
              <label htmlFor="existing-artist">Select Artist *</label>
              {artistsLoading ? (
                <p className="song-loading-text">Loading artists...</p>
              ) : artists.length === 0 ? (
                <p className="song-no-artists">No artists available</p>
              ) : (
                <select
                  id="existing-artist"
                  value={selectedArtistId || ''}
                  onChange={(e) => setSelectedArtistId(e.target.value ? parseInt(e.target.value) : null)}
                  required
                >
                  <option value="">Choose an artist...</option>
                  {artists.map((artist) => (
                    <option key={artist.id} value={artist.id}>
                      {artist.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ) : (
            <div className="song-form-group">
              <label htmlFor="artist-name">Artist Name *</label>
              <input
                id="artist-name"
                type="text"
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                placeholder="Enter artist name..."
                required={!useExistingArtist}
              />
            </div>
          )}

          <div className="song-form-group">
            <label>Audio Source *</label>
            <div className="song-source-toggle">
              <button
                type="button"
                className={`song-source-btn ${sourceType === 'youtube' ? 'active' : ''}`}
                onClick={() => setSourceType('youtube')}
              >
                YouTube URL
              </button>
              <button
                type="button"
                className={`song-source-btn ${sourceType === 'upload' ? 'active' : ''}`}
                onClick={() => setSourceType('upload')}
              >
                Upload File
              </button>
            </div>
          </div>

          {sourceType === 'youtube' ? (
            <div className="song-form-group">
              <label htmlFor="youtube-url">YouTube URL *</label>
              <input
                id="youtube-url"
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                required={sourceType === 'youtube'}
              />
            </div>
          ) : (
            <div className="song-form-group">
              <label htmlFor="audio-file">Audio File * (MP3, WAV, OGG, M4A)</label>
              <input
                id="audio-file"
                type="file"
                accept=".mp3,.wav,.ogg,.m4a,audio/mpeg,audio/wav,audio/ogg,audio/m4a"
                onChange={handleFileChange}
                className="song-file-input"
                required={sourceType === 'upload'}
              />
              {audioFile && (
                <div className="song-file-info">
                  <span className="song-file-name">📁 {audioFile.name}</span>
                  <span className="song-file-size">
                    {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>
              )}
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="song-upload-progress">
                  <div className="song-progress-bar">
                    <div
                      className="song-progress-fill"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <span className="song-progress-text">{uploadProgress}%</span>
                </div>
              )}
            </div>
          )}

          <div className="song-form-row">
            <div className="song-form-group">
              <label htmlFor="difficulty">Difficulty</label>
              <select
                id="difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                {difficultyOptions.map((level) => (
                  <option key={level} value={level}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="song-form-group">
            <label htmlFor="cover-image">Cover Image URL (Optional)</label>
            <input
              id="cover-image"
              type="url"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
            {coverImageUrl && (
              <div className="song-cover-preview">
                <img src={coverImageUrl} alt="Cover preview" onError={(e) => e.target.style.display = 'none'} />
              </div>
            )}
          </div>

          {error && <div className="song-error-message">{error}</div>}

          <div className="song-modal-actions">
            <button type="button" onClick={onClose} className="song-cancel-btn">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="song-submit-btn">
              {loading ? (uploadProgress > 0 ? `Uploading... ${uploadProgress}%` : 'Adding...') : 'Add Song'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateSongModal
