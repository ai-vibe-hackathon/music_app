import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import ThemedEventCard from '../components/ThemedEventCard'
import './Games.scss'

const API_URL = 'http://localhost:3002'

function Games({ onGameSelect, onSongSelect }) {
  const { user } = useAuth()
  const [events, setEvents] = useState([])
  const [playlists, setPlaylists] = useState([])
  const [selectedGame, setSelectedGame] = useState(null)
  const [selectedPlaylist, setSelectedPlaylist] = useState(null)
  const [playlistSongs, setPlaylistSongs] = useState([])
  const [loadingPlaylists, setLoadingPlaylists] = useState(false)
  const [loadingSongs, setLoadingSongs] = useState(false)

  const games = [
    {
      id: 'rhythm-game',
      title: 'Rhythm Rush',
      description: 'A Guitar Hero inspired rhythm game. Hit the notes in sync with the music!',
      thumbnail: '🎸'
    },
    {
      id: 'geo-runner',
      title: 'Rhythm Runner',
      description: 'Navigate through geometric obstacles in this rhythm-based platformer!',
      thumbnail: '🔷'
    },
    {
      id: 'jump-game',
      title: 'Rhythm Circle',
      description: 'Click circles in perfect timing! Osu-inspired rhythm clicking game.',
      thumbnail: '⭕'
    }
  ]

  useEffect(() => {
    fetchEvents()
    if (user) {
      fetchUserPlaylists()
    }
  }, [user])

  useEffect(() => {
    if (selectedPlaylist) {
      fetchPlaylistSongs(selectedPlaylist.id)
    }
  }, [selectedPlaylist])

  const fetchEvents = async () => {
    try {
      const response = await fetch(`${API_URL}/api/events`)
      if (response.ok) {
        const data = await response.json()
        setEvents(data)
      }
    } catch (error) {
      console.error('Error fetching events:', error)
    }
  }

  const fetchUserPlaylists = async () => {
    setLoadingPlaylists(true)
    try {
      // Fetch both favorited playlists and all playlists
      const [favoritesResponse, allPlaylistsResponse] = await Promise.all([
        fetch(`${API_URL}/api/playlists/favorites`, {
          headers: {
            'Authorization': `Bearer ${user?.token}`
          }
        }),
        fetch(`${API_URL}/api/playlists`, {
          headers: {
            'Authorization': `Bearer ${user?.token}`
          }
        })
      ])

      const favorites = favoritesResponse.ok ? await favoritesResponse.json() : []
      const allPlaylists = allPlaylistsResponse.ok ? await allPlaylistsResponse.json() : []

      // Combine and deduplicate (favorites take precedence)
      const favoriteIds = new Set(favorites.map(p => p.id))
      const nonFavoritePlaylists = allPlaylists.filter(p => !favoriteIds.has(p.id) && !p.is_featured)

      // Combine: favorites first, then user-created playlists
      const combined = [
        ...favorites.map(p => ({ ...p, is_favorited: true })),
        ...nonFavoritePlaylists.map(p => ({ ...p, is_favorited: false }))
      ]

      setPlaylists(combined)
    } catch (error) {
      console.error('Error fetching playlists:', error)
      setPlaylists([])
    } finally {
      setLoadingPlaylists(false)
    }
  }

  const fetchPlaylistSongs = async (playlistId) => {
    setLoadingSongs(true)
    try {
      const response = await fetch(`${API_URL}/api/playlists/${playlistId}/songs`)
      if (response.ok) {
        const songs = await response.json()
        setPlaylistSongs(songs)
      }
    } catch (error) {
      console.error('Error fetching playlist songs:', error)
    } finally {
      setLoadingSongs(false)
    }
  }

  const handleGameClick = (game) => {
    setSelectedGame(game)
    // Reset downstream selections
    setSelectedPlaylist(null)
    setPlaylistSongs([])
  }

  const handlePlaylistClick = (playlist) => {
    setSelectedPlaylist(playlist)
  }

  const handleSongClick = (song) => {
    if (onSongSelect && selectedGame) {
      onSongSelect(song, selectedGame)
    }
  }

  const handleEventClick = (event) => {
    window.history.pushState({}, '', `/event/${event.id}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handleBack = () => {
    if (selectedPlaylist) {
      setSelectedPlaylist(null)
      setPlaylistSongs([])
    } else if (selectedGame) {
      setSelectedGame(null)
    }
  }

  return (
    <div className="games__container">
      {events.length > 0 && (
        <section className="games__events-section">
          <h2 className="games__section-title">🎉 Limited Time Events</h2>
          <div className="games__events-grid">
            {events.map(event => (
              <ThemedEventCard
                key={event.id}
                event={event}
                onClick={() => handleEventClick(event)}
              />
            ))}
          </div>
        </section>
      )}

      <section className="games__regular-games-section">
        <h2 className="games__section-title">🎮 Regular Games</h2>

        {!user && (
          <div className="games__login-prompt">
            <p>Please log in to select games and play with your music!</p>
          </div>
        )}

        {user && (
          <>
            {/* Breadcrumb Navigation */}
            {selectedGame && (
              <div className="games__breadcrumb">
                <button className="breadcrumb-btn" onClick={() => setSelectedGame(null)}>
                  ← Back to Games
                </button>
                <span className="breadcrumb-path">
                  {selectedGame.thumbnail} {selectedGame.title}
                  {selectedPlaylist && (
                    <>
                      {' '}&gt; {selectedPlaylist.cover_emoji || selectedPlaylist.icon || '🎵'} {selectedPlaylist.title || selectedPlaylist.name}
                    </>
                  )}
                </span>
              </div>
            )}

            {/* Step 1: Game Selection */}
            {!selectedGame && (
              <div className="games__game-selection">
                <h3 className="games__subsection-title">Step 1: Select a Game</h3>
                <div className="games__games-grid">
                  {games.map(game => (
                    <div
                      key={game.id}
                      className="games__game-card"
                      onClick={() => handleGameClick(game)}
                    >
                      <div className="game-thumbnail">{game.thumbnail}</div>
                      <div className="game-info">
                        <h4 className="game-title">{game.title}</h4>
                        <p className="game-description">{game.description}</p>
                      </div>
                      <button className="game-select-btn">
                        Play →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Playlist Selection */}
            {selectedGame && !selectedPlaylist && (
              <div className="games__playlist-section">
                <h3 className="games__subsection-title">
                  Step 2: Select a Playlist
                </h3>

                {loadingPlaylists ? (
                  <div className="games__loading">Loading playlists...</div>
                ) : playlists.length > 0 ? (
                  <div className="games__playlists-grid">
                    {playlists.map(playlist => (
                      <div
                        key={playlist.id}
                        className="games__playlist-card"
                        onClick={() => handlePlaylistClick(playlist)}
                      >
                        <div className="playlist-icon">{playlist.cover_emoji || playlist.icon || '🎵'}</div>
                        <div className="playlist-info">
                          <h4 className="playlist-name">
                            {playlist.title || playlist.name}
                            {playlist.is_favorited && <span className="favorite-badge">⭐</span>}
                          </h4>
                          <p className="playlist-meta">
                            {playlist.song_count} {playlist.song_count === 1 ? 'song' : 'songs'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="games__empty-state">
                    <p>No playlists found. Create or favorite playlists to see them here!</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Song Selection */}
            {selectedGame && selectedPlaylist && (
              <div className="games__songs-section">
                <h3 className="games__subsection-title">
                  Step 3: Select a Song
                </h3>

                {loadingSongs ? (
                  <div className="games__loading">Loading songs...</div>
                ) : playlistSongs.length > 0 ? (
                  <div className="games__songs-grid">
                    {playlistSongs.map(song => (
                      <div
                        key={song.id}
                        className="games__song-card"
                        onClick={() => handleSongClick(song)}
                      >
                        <div className="song-info">
                          <h4 className="song-title">{song.name}</h4>
                          <p className="song-artist">{song.artist_name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="games__empty-state">
                    <p>This playlist has no songs yet.</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}

export default Games
