import { useEffect, useState } from 'react'
import { featuredSongs } from '../config/playlists'
import './Playlist.scss'

function Playlist({ playlistId }) {
  const [playlist, setPlaylist] = useState(null)

  useEffect(() => {
    // For now, we'll show all songs for any playlist
    // In the future, we can map playlist IDs to specific song lists
    const playlistData = {
      'top-hits-2025': {
        name: 'Top Hits 2025',
        description: 'Most popular songs on YouTube',
        songs: featuredSongs
      },
      'pop-classics': {
        name: 'Pop Classics',
        description: 'Timeless pop anthems',
        songs: featuredSongs.slice(0, 8)
      },
      'dance-party': {
        name: 'Dance Party',
        description: 'Get up and move',
        songs: featuredSongs.slice(2, 9)
      },
      'chill-vibes': {
        name: 'Chill Vibes',
        description: 'Relax and unwind',
        songs: featuredSongs.slice(0, 6)
      }
    }

    setPlaylist(playlistData[playlistId] || playlistData['top-hits-2025'])
  }, [playlistId])

  const handleSongClick = (song) => {
    // Store selected song and navigate to games
    sessionStorage.setItem('selectedSong', JSON.stringify(song))
    window.history.pushState({}, '', '/games')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handleBackClick = () => {
    window.history.pushState({}, '', '/')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  if (!playlist) return null

  return (
    <div className="playlist-page-container">
      <div className="playlist-header-section">
        <button onClick={handleBackClick} className="back-button">
          ← Back to Home
        </button>
        <div className="playlist-header-content">
          <div className="playlist-cover-large">🔥</div>
          <div className="playlist-info-large">
            <h1 className="playlist-title-large">{playlist.name}</h1>
            <p className="playlist-description-large">{playlist.description}</p>
            <span className="playlist-song-count">{playlist.songs.length} songs</span>
          </div>
        </div>
      </div>

      <div className="playlist-songs-section">
        <div className="songs-list">
          {playlist.songs.map((song, index) => (
            <div
              key={song.id}
              className="song-row"
              onClick={() => handleSongClick(song)}
            >
              <div className="song-number">{index + 1}</div>
              <div className="song-cover-small">{song.cover}</div>
              <div className="song-details-row">
                <h3 className="song-title-row">{song.title}</h3>
                <p className="song-artist-row">{song.artist}</p>
              </div>
              <button className="play-button">▶ Play</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Playlist
