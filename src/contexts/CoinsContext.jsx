import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

const CoinsContext = createContext()

export const useCoins = () => {
  const context = useContext(CoinsContext)
  if (!context) {
    throw new Error('useCoins must be used within a CoinsProvider')
  }
  return context
}

export const CoinsProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth()
  const [coins, setCoins] = useState(0)
  const [totalEarned, setTotalEarned] = useState(0)
  const [totalSpent, setTotalSpent] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'

  // Fetch user's coin balance from backend when user logs in
  useEffect(() => {
    const fetchUserCoins = async () => {
      if (!isAuthenticated || !user?.id) {
        setIsLoading(false)
        return
      }

      try {
        const token = localStorage.getItem('auth_token')
        const response = await fetch(`${BACKEND_URL}/api/users/${user.id}/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.ok) {
          const data = await response.json()
          setCoins(data.coins || 0)

          // Also load from localStorage as backup/cache
          const savedEarned = localStorage.getItem('opheleon_total_earned')
          const savedSpent = localStorage.getItem('opheleon_total_spent')

          if (savedEarned) setTotalEarned(parseInt(savedEarned))
          if (savedSpent) setTotalSpent(parseInt(savedSpent))
        } else {
          console.error('Failed to fetch user coins')
          // Fallback to localStorage
          const savedCoins = localStorage.getItem('opheleon_coins')
          if (savedCoins) setCoins(parseInt(savedCoins))
        }
      } catch (error) {
        console.error('Error fetching user coins:', error)
        // Fallback to localStorage
        const savedCoins = localStorage.getItem('opheleon_coins')
        if (savedCoins) setCoins(parseInt(savedCoins))
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserCoins()
  }, [user?.id, isAuthenticated])

  // Save coins to localStorage whenever it changes (as cache)
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('opheleon_coins', coins.toString())
      localStorage.setItem('opheleon_total_earned', totalEarned.toString())
      localStorage.setItem('opheleon_total_spent', totalSpent.toString())
    }
  }, [coins, totalEarned, totalSpent, isLoading])

  const addCoins = async (amount) => {
    const newCoins = coins + amount
    const newTotalEarned = totalEarned + amount

    setCoins(newCoins)
    setTotalEarned(newTotalEarned)

    // TODO: Sync with backend when coin transaction API is available
    // For now, just update locally
    if (isAuthenticated && user?.id) {
      try {
        const token = localStorage.getItem('auth_token')
        // This endpoint doesn't exist yet, but we're preparing for it
        await fetch(`${BACKEND_URL}/api/users/${user.id}/coins/add`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ amount })
        }).catch(() => {
          // Silently fail for now since endpoint doesn't exist
        })
      } catch (error) {
        // Silently fail for now
      }
    }
  }

  const spendCoins = async (amount) => {
    if (coins >= amount) {
      const newCoins = coins - amount
      const newTotalSpent = totalSpent + amount

      setCoins(newCoins)
      setTotalSpent(newTotalSpent)

      // TODO: Sync with backend when coin transaction API is available
      if (isAuthenticated && user?.id) {
        try {
          const token = localStorage.getItem('auth_token')
          await fetch(`${BACKEND_URL}/api/users/${user.id}/coins/spend`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ amount })
          }).catch(() => {
            // Silently fail for now
          })
        } catch (error) {
          // Silently fail for now
        }
      }

      return true
    }
    return false
  }

  const hasEnoughCoins = (amount) => {
    return coins >= amount
  }

  const refreshCoins = async () => {
    if (!isAuthenticated || !user?.id) return

    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch(`${BACKEND_URL}/api/users/${user.id}/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setCoins(data.coins || 0)
      }
    } catch (error) {
      console.error('Error refreshing coins:', error)
    }
  }

  return (
    <CoinsContext.Provider value={{
      coins,
      totalEarned,
      totalSpent,
      isLoading,
      addCoins,
      spendCoins,
      hasEnoughCoins,
      refreshCoins
    }}>
      {children}
    </CoinsContext.Provider>
  )
}
