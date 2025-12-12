import { useState } from 'react'
import playlists from '../config/playlists'
import './SongSelection.scss'

function SongSelection({ onSongSelect, isLoading, loadingProgress }) {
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
        {playlists.topHits.songs.map(song => (
          <div
            key={song.id}
            className={`playlist-song-card ${isLoading ? 'disabled' : ''}`}
            onClick={() => {
              if (!isLoading) {
                onSongSelect(song)
              }
            }}
          >
            <div className="song-icon">{song.icon}</div>
            <div className="song-details">
              <div className="song-title">{song.title}</div>
              <div className="song-artist">{song.artist}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default SongSelection
