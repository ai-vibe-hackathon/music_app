import express from 'express'
import { query } from '../db.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

// =====================================================
// GET /api/users/search - Search for users
// =====================================================
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query

    if (!q || q.trim().length === 0) {
      return res.json([])
    }

    const searchQuery = `
      SELECT
        u.id,
        u.username,
        u.email,
        us.total_games_played
      FROM users u
      LEFT JOIN user_stats us ON us.user_id = u.id
      WHERE LOWER(u.username) LIKE LOWER($1)
      ORDER BY us.total_games_played DESC NULLS LAST
      LIMIT 20
    `

    const result = await query(searchQuery, [`%${q}%`])

    // Transform to include mock data
    const users = result.rows.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: '👤',
      level: Math.floor((user.total_games_played || 0) / 10) + 1
    }))

    res.json(users)
  } catch (error) {
    console.error('Error searching users:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// POST /api/friends/request - Send friend request
// =====================================================
router.post('/friends/request', requireAuth, async (req, res) => {
  try {
    const { friendId } = req.body
    const userId = req.user.userId

    if (!friendId) {
      return res.status(400).json({ error: 'friendId is required' })
    }

    if (userId === friendId) {
      return res.status(400).json({ error: 'Cannot send friend request to yourself' })
    }

    // Check if friend exists
    const friendCheck = await query('SELECT id FROM users WHERE id = $1', [friendId])
    if (friendCheck.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Insert friend request (or do nothing if already exists)
    await query(
      `INSERT INTO user_friends (user_id, friend_id, created_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (user_id, friend_id) DO NOTHING`,
      [userId, friendId]
    )

    res.json({ success: true, message: 'Friend request sent' })
  } catch (error) {
    console.error('Error sending friend request:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/users/:id/profile - Get user profile
// =====================================================
router.get('/:id/profile', requireAuth, async (req, res) => {
  try {
    const { id } = req.params

    // Get user profile with stats
    const profileQuery = `
      SELECT
        u.id,
        u.username,
        u.email,
        u.created_at,
        us.total_games_played,
        us.total_play_time_minutes,
        us.rhythm_game_plays,
        us.rhythm_game_high_score,
        us.dino_game_plays,
        us.dino_game_high_score
      FROM users u
      LEFT JOIN user_stats us ON us.user_id = u.id
      WHERE u.id = $1
    `

    const profileResult = await query(profileQuery, [id])

    if (profileResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }

    const profile = profileResult.rows[0]

    // Calculate derived stats
    const totalGames = profile.total_games_played || 0
    const avgScore = totalGames > 0 ? Math.round((profile.rhythm_game_high_score + profile.dino_game_high_score) / 2) : 0

    // Mock additional stats not in database yet
    const perfectHits = totalGames * 35
    const greatHits = totalGames * 20
    const goodHits = totalGames * 10
    const missedHits = totalGames * 3
    const totalHits = perfectHits + greatHits + goodHits + missedHits
    const accuracy = totalHits > 0 ? Math.round(((perfectHits + greatHits + goodHits) / totalHits) * 100) : 0

    res.json({
      user: {
        id: profile.id,
        username: profile.username,
        email: profile.email,
        createdAt: profile.created_at
      },
      stats: {
        totalGamesPlayed: totalGames,
        totalTimePlayed: (profile.total_play_time_minutes || 0) * 60, // Convert to seconds
        rhythmGamesPlayed: profile.rhythm_game_plays || 0,
        rhythmHighScore: profile.rhythm_game_high_score || 0,
        rhythmTotalScore: (profile.rhythm_game_high_score || 0) * (profile.rhythm_game_plays || 1),
        dinoGamesPlayed: profile.dino_game_plays || 0,
        dinoHighScore: profile.dino_game_high_score || 0,
        dinoTotalScore: (profile.dino_game_high_score || 0) * (profile.dino_game_plays || 1),
        perfectHits,
        greatHits,
        goodHits,
        missedHits,
        level: Math.floor(totalGames / 10) + 1,
        experiencePoints: totalGames * 500,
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
// GET /api/users/:id/favorites - Get user favorites
// =====================================================
router.get('/:id/favorites', requireAuth, async (req, res) => {
  try {
    const { id } = req.params

    // Get favorite playlists
    const playlistsQuery = `
      SELECT
        p.id,
        p.name,
        p.description,
        p.icon,
        COUNT(ps.song_id) as song_count,
        ufp.favorited_at
      FROM user_favorite_playlists ufp
      JOIN playlists p ON p.id = ufp.playlist_id
      LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
      WHERE ufp.user_id = $1
      GROUP BY p.id, p.name, p.description, p.icon, ufp.favorited_at
      ORDER BY ufp.favorited_at DESC
      LIMIT 20
    `

    const playlistsResult = await query(playlistsQuery, [id])

    res.json({
      playlists: playlistsResult.rows,
      songs: [], // Will be populated when music schema is fully integrated
      artists: []
    })
  } catch (error) {
    console.error('Error fetching favorites:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/users/:id/genres - Get user genre preferences
// =====================================================
router.get('/:id/genres', requireAuth, async (req, res) => {
  try {
    const { id } = req.params

    const genresQuery = `
      SELECT
        g.id,
        g.name,
        g.icon,
        g.icon,
        ug.preference_score
      FROM user_genres ug
      JOIN genres g ON g.name = ug.genre
      WHERE ug.user_id = $1
      ORDER BY ug.preference_score DESC
      LIMIT 10
    `

    const genresResult = await query(genresQuery, [id])

    res.json({
      genres: genresResult.rows
    })
  } catch (error) {
    console.error('Error fetching user genres:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/users/:id/recent-games - Get recent game sessions
// =====================================================
router.get('/:id/recent-games', requireAuth, async (req, res) => {
  try {
    const { id } = req.params
    const limit = parseInt(req.query.limit) || 10

    const gamesQuery = `
      SELECT
        id,
        game_type,
        score,
        duration_seconds as duration,
        started_at as played_at
      FROM game_sessions
      WHERE user_id = $1
      ORDER BY started_at DESC
      LIMIT $2
    `

    const gamesResult = await query(gamesQuery, [id, limit])

    res.json({
      recentGames: gamesResult.rows
    })
  } catch (error) {
    console.error('Error fetching recent games:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/users/:id/stats/detailed - Get detailed stats
// =====================================================
router.get('/:id/stats/detailed', requireAuth, async (req, res) => {
  try {
    const { id } = req.params

    // Get leaderboard positions
    const leaderboardQuery = `
      WITH rhythm_rank AS (
        SELECT user_id, ROW_NUMBER() OVER (ORDER BY rhythm_game_high_score DESC) as rank
        FROM user_stats
        WHERE rhythm_game_high_score > 0
      ),
      dino_rank AS (
        SELECT user_id, ROW_NUMBER() OVER (ORDER BY dino_game_high_score DESC) as rank
        FROM user_stats
        WHERE dino_game_high_score > 0
      )
      SELECT
        rr.rank as rhythm_rank,
        dr.rank as dino_rank
      FROM users u
      LEFT JOIN rhythm_rank rr ON rr.user_id = u.id
      LEFT JOIN dino_rank dr ON dr.user_id = u.id
      WHERE u.id = $1
    `

    const leaderboardResult = await query(leaderboardQuery, [id])
    const leaderboard = leaderboardResult.rows[0] || { rhythm_rank: null, dino_rank: null }

    res.json({
      leaderboard: {
        rhythmRank: leaderboard.rhythm_rank,
        dinoRank: leaderboard.dino_rank
      },
      playHistory: []
    })
  } catch (error) {
    console.error('Error fetching detailed stats:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/users/:id/listening-history
// =====================================================
router.get('/:id/listening-history', requireAuth, async (req, res) => {
  try {
    const { id } = req.params
    const limit = parseInt(req.query.limit) || 20

    const playlistsQuery = `
      SELECT
        p.id,
        p.name,
        p.cover_image_url,
        upl.listen_count,
        upl.last_listened_at,
        upl.total_time_seconds
      FROM user_playlist_listens upl
      JOIN playlists p ON p.id = upl.playlist_id
      WHERE upl.user_id = $1
      ORDER BY upl.listen_count DESC
      LIMIT $2
    `

    const playlistsResult = await query(playlistsQuery, [id, limit])

    res.json({
      mostListenedPlaylists: playlistsResult.rows,
      recentlyPlayedSongs: []
    })
  } catch (error) {
    console.error('Error fetching listening history:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// PATCH /api/users/:id/profile - Update user profile
// =====================================================
router.patch('/:id/profile', requireAuth, async (req, res) => {
  try {
    const { id } = req.params
    const { email } = req.body

    if (req.user.userId !== id) {
      return res.status(403).json({ error: 'Forbidden: Cannot update another user\'s profile' })
    }

    if (email) {
      const updateQuery = `
        UPDATE users
        SET email = $1
        WHERE id = $2
        RETURNING id, username, email
      `
      const result = await query(updateQuery, [email, id])

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' })
      }

      res.json({
        user: result.rows[0]
      })
    } else {
      res.status(400).json({ error: 'No fields to update' })
    }
  } catch (error) {
    console.error('Error updating user profile:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

console.log('✓ User routes loaded')

export default router
