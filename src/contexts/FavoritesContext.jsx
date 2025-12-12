import { createContext, useState, useContext, useEffect } from 'react'

const FavoritesContext = createContext()

export const useFavorites = () => {
  const context = useContext(FavoritesContext)
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider')
  }
  return context
}

export const FavoritesProvider = ({ children }) => {
  const [favoritePlaylistIds, setFavoritePlaylistIds] = useState([])

  // Load favorites from localStorage on mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('opheleon_favorite_playlists')
    if (savedFavorites) {
      try {
        setFavoritePlaylistIds(JSON.parse(savedFavorites))
      } catch (error) {
        console.error('Failed to load favorites:', error)
      }
    }
  }, [])

  // Save to localStorage whenever favorites change
  useEffect(() => {
    localStorage.setItem('opheleon_favorite_playlists', JSON.stringify(favoritePlaylistIds))
  }, [favoritePlaylistIds])

  const toggleFavorite = (playlistId) => {
    setFavoritePlaylistIds(prev => {
      if (prev.includes(playlistId)) {
        // Remove from favorites
        return prev.filter(id => id !== playlistId)
      } else {
        // Add to favorites
        return [...prev, playlistId]
      }
    })
  }

  const isFavorite = (playlistId) => {
    return favoritePlaylistIds.includes(playlistId)
  }

  return (
    <FavoritesContext.Provider value={{ favoritePlaylistIds, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  )
}
