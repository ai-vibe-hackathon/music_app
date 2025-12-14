import { useState, useEffect } from 'react'
import Carousel from '../components/Carousel'
import { useAuth } from '../contexts/AuthContext'
import { getYouTubeThumbnail } from '../utils/youtube'
import './Home.scss'

const API_URL = 'http://localhost:3002'

function Home() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [homeData, setHomeData] = useState({
    featuredPlaylists: [],
    featuredSongs: [],
    featuredArtists: [],
    featuredGenres: [],
    favoritePlaylists: []
  })

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true)
        const endpoint = user?.id
          ? `${API_URL}/api/home/all/${user.id}`
          : `${API_URL}/api/home/all`

        const response = await fetch(endpoint)

        if (!response.ok) {
          console.error('Failed to fetch home page data, using empty state')
          setError(null)
          return
        }

        const data = await response.json()

        // Transform data to match component expectations
        const transformedData = {
          featuredPlaylists: data.featuredPlaylists.map(p => ({
            id: p.id,
            title: p.name || p.title,
            description: p.description,
            cover: p.icon || p.cover_emoji || '🎵',
            genre: p.genre_name || p.genre,
            songCount: parseInt(p.song_count) || 0,
            favoritesCount: p.favorites_count
          })),
          featuredSongs: data.featuredSongs.map(s => ({
            id: s.id,
            title: s.name || s.title,
            artist: s.artist_name || 'Unknown Artist',
            youtubeUrl: s.youtube_url,
            icon: s.icon_emoji || '🎵',
            cover: s.cover_emoji || '🎵',
            image: getYouTubeThumbnail(s.youtube_url) || s.cover_image_url
          })),
          featuredArtists: data.featuredArtists.map(a => ({
            id: a.id,
            name: a.name,
            genre: a.genre,
            icon: a.icon_emoji || '🎤',
            image: a.image_url,
            songCount: parseInt(a.song_count) || 0
          })),
          featuredGenres: data.featuredGenres.map(g => ({
            id: g.id,
            name: g.name,
            description: g.description,
            icon: g.icon || g.icon_emoji || '🎵',
            playlistCount: parseInt(g.playlist_count) || 0
          })),
          favoritePlaylists: (data.favoritePlaylists || []).map(p => ({
            id: p.id,
            title: p.name || p.title,
            description: p.description,
            cover: p.icon || p.cover_emoji || '🎵',
            genre: p.genre_name || p.genre,
            songCount: parseInt(p.song_count) || 0,
            favoritesCount: p.favorites_count
          }))
        }

        setHomeData(transformedData)
        setError(null)
      } catch (err) {
        console.error('Error fetching home data:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchHomeData()
  }, [user?.id])

  const handleSongClick = (song) => {
    // Navigate to song page using the database song ID
    window.history.pushState({}, '', `/song/${song.id}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handlePlaylistClick = (playlist) => {
    // Navigate to playlist page
    window.history.pushState({}, '', `/playlist/${playlist.id}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handleArtistClick = (artist) => {
    // Navigate to artist view (can be implemented later)
    console.log('Artist clicked:', artist)
  }

  const handleGenreClick = (genre) => {
    // Navigate to playlists page with genre filter
    console.log('Genre clicked:', genre)
  }

  const handleEventClick = (event) => {
    // Navigate to event detail page
    window.history.pushState({}, '', `/event/${event.id}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  if (loading) {
    return (
      <div className="home-container">
        <div className="home-content">
          <div className="loading-spinner">Loading...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="home-container">
        <div className="home-content">
          <div className="error-message">Error: {error}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="home-container">
      <div className="home-content">
        {homeData.favoritePlaylists.length > 0 && (
          <Carousel
            title="Your Favorites"
            items={homeData.favoritePlaylists}
            type="playlist"
            onItemClick={handlePlaylistClick}
            size="large"
          />
        )}

        {homeData.featuredPlaylists.length > 0 && (
          <Carousel
            title="Featured Playlists"
            items={homeData.featuredPlaylists}
            type="playlist"
            onItemClick={handlePlaylistClick}
            size="large"
          />
        )}

        {homeData.featuredSongs.length > 0 && (
          <Carousel
            title="Trending Songs"
            items={homeData.featuredSongs}
            type="song"
            onItemClick={handleSongClick}
            size="normal"
          />
        )}

        {homeData.featuredGenres.length > 0 && (
          <Carousel
            title="Browse by Genre"
            items={homeData.featuredGenres}
            type="genre"
            onItemClick={handleGenreClick}
            size="normal"
          />
        )}

        {homeData.featuredArtists.length > 0 && (
          <Carousel
            title="Featured Artists"
            items={homeData.featuredArtists}
            type="artist"
            onItemClick={handleArtistClick}
            size="small"
          />
        )}
      </div>
    </div>
  )
}

export default Home
