import { createContext, useState, useContext, useEffect } from 'react'
import { useAuth } from './AuthContext'

const FavoritesContext = createContext()

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

export const useFavorites = () => {
  const context = useContext(FavoritesContext)
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider')
  }
  return context
}

export const FavoritesProvider = ({ children }) => {
  const { user } = useAuth()
  const [favoritePlaylistIds, setFavoritePlaylistIds] = useState([])
  const [loading, setLoading] = useState(false)

  // Fetch favorites from backend on mount or when user changes
  useEffect(() => {
    if (user?.id) {
      fetchFavorites()
    } else {
      // Clear favorites when logged out
      setFavoritePlaylistIds([])
    }
  }, [user?.id])

  const fetchFavorites = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('auth_token')

      const response = await fetch(`${API_URL}/api/playlists/favorites`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const favorites = await response.json()
        setFavoritePlaylistIds(favorites.map(p => p.id))
      } else if (response.status === 401) {
        // Not authenticated, use localStorage fallback
        const savedFavorites = localStorage.getItem('opheleon_favorite_playlists')
        if (savedFavorites) {
          try {
            setFavoritePlaylistIds(JSON.parse(savedFavorites))
          } catch (error) {
            console.error('Failed to load favorites from localStorage:', error)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching favorites:', error)
      // Fallback to localStorage
      const savedFavorites = localStorage.getItem('opheleon_favorite_playlists')
      if (savedFavorites) {
        try {
          setFavoritePlaylistIds(JSON.parse(savedFavorites))
        } catch (err) {
          console.error('Failed to load favorites from localStorage:', err)
        }
      }
    } finally {
      setLoading(false)
    }
  }

  // Save to localStorage whenever favorites change (backup)
  useEffect(() => {
    localStorage.setItem('opheleon_favorite_playlists', JSON.stringify(favoritePlaylistIds))
  }, [favoritePlaylistIds])

  const toggleFavorite = async (playlistId) => {
    const token = localStorage.getItem('auth_token')
    const isFavorited = favoritePlaylistIds.includes(playlistId)

    // Optimistic update
    setFavoritePlaylistIds(prev => {
      if (isFavorited) {
        return prev.filter(id => id !== playlistId)
      } else {
        return [...prev, playlistId]
      }
    })

    try {
      if (user?.id && token) {
        // Make API call to persist to database
        const method = isFavorited ? 'DELETE' : 'POST'
        const response = await fetch(`${API_URL}/api/playlists/${playlistId}/favorite`, {
          method,
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        if (!response.ok) {
          // Don't throw error for 401 - just means not authenticated, localStorage will handle it
          if (response.status !== 401) {
            console.error('Failed to update favorite status on server')
          }
          return
        }

        console.log(isFavorited ? 'Removed from favorites' : 'Added to favorites')
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      // Revert optimistic update on error
      setFavoritePlaylistIds(prev => {
        if (isFavorited) {
          return [...prev, playlistId]
        } else {
          return prev.filter(id => id !== playlistId)
        }
      })
    }
  }

  const isFavorite = (playlistId) => {
    return favoritePlaylistIds.includes(playlistId)
  }

  return (
    <FavoritesContext.Provider value={{ favoritePlaylistIds, toggleFavorite, isFavorite, loading, refetchFavorites: fetchFavorites }}>
      {children}
    </FavoritesContext.Provider>
  )
}
