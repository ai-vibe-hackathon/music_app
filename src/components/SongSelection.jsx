import { useState } from 'react'
import playlists from '../config/playlists'
import AdCard from './AdCard'
import './SongSelection.scss'

// Generate simulated leaderboard for a song
const generateLeaderboard = (songId) => {
  const names = [
    'RhythmMaster', 'BeatKing', 'MelodyQueen', 'NoteNinja', 'ComboChamp',
    'ScoreHero', 'MusicPro', 'GrooveGod', 'SoundSage', 'TempoTitan'
  ]

  // Generate consistent scores based on song ID
  const seed = typeof songId === 'string'
    ? songId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    : songId
  const baseScore = 5000 + (seed % 5000)

  const scores = [
    baseScore + Math.floor(Math.random() * 3000),
    baseScore - Math.floor(Math.random() * 500),
    baseScore - Math.floor(Math.random() * 1000),
    baseScore - Math.floor(Math.random() * 1500),
    baseScore - Math.floor(Math.random() * 2000)
  ]

  return scores.map((score, index) => ({
    rank: index + 1,
    name: names[Math.floor(Math.random() * names.length)],
    score: score
  }))
}

function SongSelection({ onSongSelect, isLoading, loadingProgress }) {
  const [selectedSong, setSelectedSong] = useState(null)

  // Insert ads every 3 songs
  const ADS_INTERVAL = 3
  const renderItems = []
  let adCounter = 0

  playlists.topHits.songs.forEach((song, index) => {
    // Add an ad every ADS_INTERVAL songs (but not before the first song)
    if (index > 0 && index % ADS_INTERVAL === 0) {
      renderItems.push({ type: 'ad', adIndex: adCounter })
      adCounter++
    }

    renderItems.push({ type: 'song', song, index })
  })

  return (
    <div className="song-selection-container">
      <div className="playlist-header">
        <h2>{playlists.topHits.name}</h2>
        <p className="playlist-description">{playlists.topHits.description}</p>
      </div>

      {isLoading && loadingProgress && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p className="loading-message">{loadingProgress}</p>
        </div>
      )}

      <div className="playlist-grid">
        {renderItems.map((item, idx) => {
          if (item.type === 'ad') {
            return <AdCard key={`ad-${item.adIndex}`} adIndex={item.adIndex} />
          }

          const song = item.song
          const leaderboard = generateLeaderboard(song.id)
          const isSelected = selectedSong?.id === song.id

          return (
            <div
              key={song.id}
              className={`playlist-song-card ${isLoading ? 'disabled' : ''} ${isSelected ? 'selected' : ''}`}
              onClick={() => {
                if (!isLoading) {
                  setSelectedSong(song)
                }
              }}
              onDoubleClick={() => {
                if (!isLoading) {
                  onSongSelect(song)
                }
              }}
            >
              <div className="song-card-main">
                <div className="song-icon">{song.icon}</div>
                <div className="song-details">
                  <div className="song-title">{song.title}</div>
                  <div className="song-artist">{song.artist}</div>
                </div>
              </div>

              {isSelected && (
                <div className="song-leaderboard">
                  <h4 className="leaderboard-title">Top 5</h4>
                  <div className="leaderboard-entries">
                    {leaderboard.map((entry, index) => (
                      <div key={index} className="leaderboard-entry">
                        <span className="entry-rank">#{entry.rank}</span>
                        <span className="entry-name">{entry.name}</span>
                        <span className="entry-score">{entry.score.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    className="play-song-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      onSongSelect(song)
                    }}
                  >
                    Play Song
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default SongSelection
