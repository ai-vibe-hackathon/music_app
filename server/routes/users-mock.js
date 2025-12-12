import express from 'express'
import { authenticateToken } from './auth-mock.js'

const router = express.Router()

// Mock user data (temporary until pg package is installed)
const mockUsers = {
  '550e8400-e29b-41d4-a716-446655440001': {
    id: '550e8400-e29b-41d4-a716-446655440001',
    username: 'RhythmMaster',
    email: 'rhythmmaster@test.com',
    created_at: '2024-01-15T10:30:00.000Z'
  },
  '550e8400-e29b-41d4-a716-446655440007': {
    id: '550e8400-e29b-41d4-a716-446655440007',
    username: 'ProGamer2025',
    email: 'progamer@test.com',
    created_at: '2024-02-01T08:15:00.000Z'
  },
  '550e8400-e29b-41d4-a716-446655440010': {
    id: '550e8400-e29b-41d4-a716-446655440010',
    username: 'LegendaryUser',
    email: 'legendary@test.com',
    created_at: '2023-12-01T12:00:00.000Z'
  }
}

// =====================================================
// GET /api/users/:id/profile - Get user profile (MOCK)
// =====================================================
router.get('/:id/profile', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params

    const user = mockUsers[id] || {
      id,
      username: req.user.username || 'Player',
      email: `${req.user.username}@test.com`,
      created_at: new Date().toISOString()
    }

    // Mock stats
    const stats = {
      totalGamesPlayed: Math.floor(Math.random() * 500) + 50,
      totalTimePlayed: Math.floor(Math.random() * 50000) + 5000,
      rhythmGamesPlayed: Math.floor(Math.random() * 300) + 30,
      rhythmHighScore: Math.floor(Math.random() * 100000) + 10000,
      rhythmTotalScore: Math.floor(Math.random() * 5000000) + 500000,
      dinoGamesPlayed: Math.floor(Math.random() * 200) + 20,
      dinoHighScore: Math.floor(Math.random() * 10000) + 1000,
      dinoTotalScore: Math.floor(Math.random() * 500000) + 50000,
      perfectHits: Math.floor(Math.random() * 3000) + 500,
      greatHits: Math.floor(Math.random() * 2000) + 300,
      goodHits: Math.floor(Math.random() * 1000) + 100,
      missedHits: Math.floor(Math.random() * 500) + 50,
      level: Math.floor(Math.random() * 20) + 1,
      experiencePoints: Math.floor(Math.random() * 100000) + 10000
    }

    const totalHits = stats.perfectHits + stats.greatHits + stats.goodHits + stats.missedHits
    const accuracy = Math.round(((stats.perfectHits + stats.greatHits + stats.goodHits) / totalHits) * 100)
    const avgScore = Math.round((stats.rhythmTotalScore + stats.dinoTotalScore) / stats.totalGamesPlayed)

    res.json({
      user,
      coins: Math.floor(Math.random() * 50000) + 5000,
      gameTries: {
        'rhythm-game': {
          today: Math.floor(Math.random() * 2) // 0-1 tries used (out of 3)
        },
        'dino-game': {
          today: Math.floor(Math.random() * 2) // 0-1 tries used (out of 3)
        }
      },
      stats: {
        ...stats,
        avgScore,
        accuracy
      }
    })
  } catch (error) {
    console.error('Error fetching user profile:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/users/:id/favorites - Get user favorites (MOCK)
// =====================================================
router.get('/:id/favorites', authenticateToken, async (req, res) => {
  try {
    res.json({
      playlists: [
        {
          id: 'playlist-1',
          title: 'Lo-fi Beats',
          description: 'Chill beats for studying',
          cover_image_url: null,
          song_count: 25,
          total_duration: 5400,
          favorited_at: new Date(Date.now() - 86400000 * 5).toISOString()
        },
        {
          id: 'playlist-2',
          title: 'Epic Gaming Mix',
          description: 'High energy tracks for gaming',
          cover_image_url: null,
          song_count: 30,
          total_duration: 7200,
          favorited_at: new Date(Date.now() - 86400000 * 3).toISOString()
        }
      ],
      songs: [],
      artists: []
    })
  } catch (error) {
    console.error('Error fetching favorites:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/users/:id/genres - Get user genre preferences (MOCK)
// =====================================================
router.get('/:id/genres', authenticateToken, async (req, res) => {
  try {
    res.json({
      genres: [
        { id: '1', name: 'Electronic', color: '#00D9FF', icon: '🎛️', listen_count: 125, preference_score: 0.95 },
        { id: '2', name: 'Lo-fi', color: '#95A5A6', icon: '☕', listen_count: 89, preference_score: 0.82 },
        { id: '3', name: 'Synthwave', color: '#FF1493', icon: '🌆', listen_count: 67, preference_score: 0.75 }
      ]
    })
  } catch (error) {
    console.error('Error fetching user genres:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/users/:id/recent-games - Get recent game sessions (MOCK)
// =====================================================
router.get('/:id/recent-games', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10

    const games = []
    for (let i = 0; i < Math.min(limit, 5); i++) {
      games.push({
        id: `game-${i}`,
        game_type: i % 2 === 0 ? 'rhythm' : 'dino',
        score: Math.floor(Math.random() * 50000) + 10000,
        duration: Math.floor(Math.random() * 300) + 60,
        difficulty: ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)],
        perfect_hits: Math.floor(Math.random() * 50) + 10,
        great_hits: Math.floor(Math.random() * 30) + 5,
        good_hits: Math.floor(Math.random() * 20) + 2,
        missed_hits: Math.floor(Math.random() * 10),
        max_combo: Math.floor(Math.random() * 50) + 10,
        coins_earned: Math.floor(Math.random() * 500) + 100,
        played_at: new Date(Date.now() - 86400000 * i).toISOString()
      })
    }

    res.json({ recentGames: games })
  } catch (error) {
    console.error('Error fetching recent games:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/users/:id/listening-history - Get listening history (MOCK)
// =====================================================
router.get('/:id/listening-history', authenticateToken, async (req, res) => {
  try {
    res.json({
      mostListenedPlaylists: [],
      recentlyPlayedSongs: []
    })
  } catch (error) {
    console.error('Error fetching listening history:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/users/:id/stats/detailed - Get detailed stats (MOCK)
// =====================================================
router.get('/:id/stats/detailed', authenticateToken, async (req, res) => {
  try {
    res.json({
      leaderboard: {
        rhythmRank: Math.floor(Math.random() * 100) + 1,
        dinoRank: Math.floor(Math.random() * 100) + 1
      },
      playHistory: []
    })
  } catch (error) {
    console.error('Error fetching detailed stats:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// PATCH /api/users/:id/profile - Update user profile (MOCK)
// =====================================================
router.patch('/:id/profile', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params
    const { email } = req.body

    if (req.user.userId !== id) {
      return res.status(403).json({ error: 'Forbidden: Cannot update another user\'s profile' })
    }

    if (email) {
      res.json({
        user: {
          id,
          username: req.user.username,
          email
        }
      })
    } else {
      res.status(400).json({ error: 'No fields to update' })
    }
  } catch (error) {
    console.error('Error updating user profile:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

console.log('⚠️  User routes loaded with MOCK data (PostgreSQL not connected)')
console.log('   Install "pg" package and restart to use real database')

export default router
