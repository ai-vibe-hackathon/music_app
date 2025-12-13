import { useState, useEffect } from 'react'
import './MashupCreator.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function MashupCreator() {
  const [step, setStep] = useState(1) // 1: select song 1, 2: find compatible, 3: select song 2, 4: create mashup
  const [song1, setSong1] = useState(null)
  const [song2, setSong2] = useState(null)
  const [compatibleSongs, setCompatibleSongs] = useState([])
  const [allSongs, setAllSongs] = useState([])
  const [mashupConfig, setMashupConfig] = useState({
    vocalSource: 1, // 1 or 2
    name: '',
    description: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [createdMashup, setCreatedMashup] = useState(null)

  // Fetch all songs on mount
  useEffect(() => {
    fetchSongs()
  }, [])

  const fetchSongs = async () => {
    try {
      const response = await fetch(`${API_URL}/api/songs`)
      if (response.ok) {
        const data = await response.json()
        setAllSongs(data)
      }
    } catch (err) {
      console.error('Error fetching songs:', err)
    }
  }

  const handleSelectSong1 = async (song) => {
    setSong1(song)
    setLoading(true)
    setError(null)

    try {
      // Find compatible songs
      const response = await fetch(`${API_URL}/api/mashup/compatible/${song.id}?limit=20`)

      if (!response.ok) {
        throw new Error('Failed to find compatible songs')
      }

      const compatible = await response.json()
      setCompatibleSongs(compatible)
      setStep(2)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectSong2 = (song) => {
    setSong2(song)
    setStep(3)
  }

  const handleCreateMashup = async () => {
    setLoading(true)
    setError(null)

    try {
      const vocalSource = mashupConfig.vocalSource
      const instrumentalSource = vocalSource === 1 ? 2 : 1

      const response = await fetch(`${API_URL}/api/mashup/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: mashupConfig.name || `${song1.name} x ${song2.name}`,
          description: mashupConfig.description || `Mashup of ${song1.name} and ${song2.name}`,
          song1_id: song1.id,
          song2_id: song2.id,
          vocal_source: vocalSource,
          instrumental_source: instrumentalSource,
          bpm_adjust: true
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create mashup')
      }

      const mashup = await response.json()
      setCreatedMashup(mashup)
      setStep(4)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setSong1(null)
    setSong2(null)
    setCompatibleSongs([])
    setMashupConfig({ vocalSource: 1, name: '', description: '' })
    setCreatedMashup(null)
    setStep(1)
  }

  return (
    <div className="mashup-creator">
      <div className="mashup-header">
        <h1 className="mashup-title">🎛️ Mashup Creator</h1>
        <p className="mashup-subtitle">
          Combine vocals from one song with instrumentals from another
        </p>
      </div>

      {/* Progress Steps */}
      <div className="progress-steps">
        <div className={`step ${step >= 1 ? 'active' : ''}`}>
          <div className="step-number">1</div>
          <div className="step-label">Select First Song</div>
        </div>
        <div className="step-line"></div>
        <div className={`step ${step >= 2 ? 'active' : ''}`}>
          <div className="step-number">2</div>
          <div className="step-label">Find Compatible</div>
        </div>
        <div className="step-line"></div>
        <div className={`step ${step >= 3 ? 'active' : ''}`}>
          <div className="step-number">3</div>
          <div className="step-label">Configure Mashup</div>
        </div>
        <div className="step-line"></div>
        <div className={`step ${step >= 4 ? 'active' : ''}`}>
          <div className="step-number">4</div>
          <div className="step-label">Create!</div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {/* Step 1: Select First Song */}
      {step === 1 && (
        <div className="step-content">
          <h2>Select Your First Song</h2>
          <div className="songs-grid">
            {allSongs.map(song => (
              <div
                key={song.id}
                className="song-card"
                onClick={() => handleSelectSong1(song)}
              >
                <div className="song-cover">{song.cover_emoji || '🎵'}</div>
                <div className="song-info">
                  <h3>{song.name}</h3>
                  <p>{song.artist_name}</p>
                  {song.bpm && (
                    <div className="song-meta">
                      <span className="bpm">{Math.round(song.bpm)} BPM</span>
                      {song.musical_key && <span className="key">{song.musical_key}</span>}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Compatible Songs */}
      {step === 2 && (
        <div className="step-content">
          <div className="selected-song-banner">
            <div className="banner-label">First Song:</div>
            <div className="banner-song">
              <span className="banner-emoji">{song1.cover_emoji || '🎵'}</span>
              <span className="banner-name">{song1.name}</span>
              <span className="banner-artist">by {song1.artist_name}</span>
              {song1.bpm && <span className="banner-bpm">{Math.round(song1.bpm)} BPM</span>}
              {song1.musical_key && <span className="banner-key">{song1.musical_key}</span>}
            </div>
          </div>

          <h2>Select Compatible Song for Mashup</h2>
          <p className="compatibility-note">
            Songs are ranked by compatibility based on BPM and musical key
          </p>

          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Finding compatible songs...</p>
            </div>
          ) : compatibleSongs.length === 0 ? (
            <div className="no-results">
              <p>No compatible songs found. Try selecting a different song.</p>
              <button onClick={handleReset} className="reset-btn">Start Over</button>
            </div>
          ) : (
            <div className="songs-grid">
              {compatibleSongs.map(song => (
                <div
                  key={song.song_id}
                  className="song-card compatible"
                  onClick={() => handleSelectSong2({
                    id: song.song_id,
                    name: song.song_name,
                    artist_name: song.artist_name,
                    bpm: song.bpm,
                    musical_key: song.musical_key
                  })}
                >
                  <div className="compatibility-badge">
                    {Math.round(song.compatibility_score)}% Match
                  </div>
                  <div className="song-info">
                    <h3>{song.song_name}</h3>
                    <p>{song.artist_name}</p>
                    <div className="song-meta">
                      <span className="bpm">{Math.round(song.bpm)} BPM</span>
                      {song.musical_key && <span className="key">{song.musical_key}</span>}
                      {song.key_match && <span className="key-match">🔑 Key Match!</span>}
                    </div>
                    <div className="bpm-diff">
                      BPM Difference: {song.bpm_diff.toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 3: Configure Mashup */}
      {step === 3 && song1 && song2 && (
        <div className="step-content">
          <h2>Configure Your Mashup</h2>

          <div className="mashup-preview">
            <div className={`preview-song ${mashupConfig.vocalSource === 1 ? 'active-vocals' : 'active-instrumental'}`}>
              <div className="song-header">
                <span className="song-emoji">{song1.cover_emoji || '🎵'}</span>
                <div>
                  <h3>{song1.name}</h3>
                  <p>{song1.artist_name}</p>
                </div>
              </div>
              <div className="role-badge">
                {mashupConfig.vocalSource === 1 ? '🎤 Vocals' : '🎸 Instrumental'}
              </div>
            </div>

            <div className="swap-button">
              <button
                onClick={() => setMashupConfig(prev => ({
                  ...prev,
                  vocalSource: prev.vocalSource === 1 ? 2 : 1
                }))}
                className="swap-btn"
              >
                ⇄ Swap
              </button>
            </div>

            <div className={`preview-song ${mashupConfig.vocalSource === 2 ? 'active-vocals' : 'active-instrumental'}`}>
              <div className="song-header">
                <span className="song-emoji">{song2.cover_emoji || '🎵'}</span>
                <div>
                  <h3>{song2.name}</h3>
                  <p>{song2.artist_name}</p>
                </div>
              </div>
              <div className="role-badge">
                {mashupConfig.vocalSource === 2 ? '🎤 Vocals' : '🎸 Instrumental'}
              </div>
            </div>
          </div>

          <div className="mashup-form">
            <div className="form-group">
              <label>Mashup Name (Optional)</label>
              <input
                type="text"
                value={mashupConfig.name}
                onChange={(e) => setMashupConfig(prev => ({ ...prev, name: e.target.value }))}
                placeholder={`${song1.name} x ${song2.name}`}
              />
            </div>

            <div className="form-group">
              <label>Description (Optional)</label>
              <textarea
                value={mashupConfig.description}
                onChange={(e) => setMashupConfig(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe your mashup..."
                rows="3"
              />
            </div>

            <div className="action-buttons">
              <button onClick={handleReset} className="secondary-btn">Start Over</button>
              <button
                onClick={handleCreateMashup}
                className="create-btn"
                disabled={loading}
              >
                {loading ? 'Creating Mashup...' : '✨ Create Mashup'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Success */}
      {step === 4 && createdMashup && (
        <div className="step-content success-content">
          <div className="success-animation">
            <div className="success-icon">✅</div>
            <h2>Mashup Created Successfully!</h2>
          </div>

          <div className="mashup-result">
            <h3>{createdMashup.name}</h3>
            <p className="mashup-description">{createdMashup.description}</p>

            <div className="mashup-details">
              <div className="detail-item">
                <span className="label">Vocals from:</span>
                <span className="value">{createdMashup.song1_name} by {createdMashup.artist1_name}</span>
              </div>
              <div className="detail-item">
                <span className="label">Instrumental from:</span>
                <span className="value">{createdMashup.song2_name} by {createdMashup.artist2_name}</span>
              </div>
              <div className="detail-item">
                <span className="label">Duration:</span>
                <span className="value">{Math.floor(createdMashup.duration / 60)}:{(createdMashup.duration % 60).toString().padStart(2, '0')}</span>
              </div>
            </div>

            <div className="action-buttons">
              <button onClick={handleReset} className="secondary-btn">Create Another</button>
              <button
                onClick={() => window.location.href = '/mashups'}
                className="view-btn"
              >
                View All Mashups
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MashupCreator
