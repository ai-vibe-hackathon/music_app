import express from 'express'
import { query } from '../db.js'
import { optionalAuth } from '../middleware/auth.js'

const router = express.Router()

// =====================================================
// POST /api/listening/start - Start a listening session
// =====================================================
router.post('/start', optionalAuth, async (req, res) => {
  try {
    const { songId, playlistId } = req.body
    const userId = req.user?.userId

    if (!songId) {
      return res.status(400).json({ error: 'Song ID is required' })
    }

    // Create new listening session
    const insertQuery = `
      INSERT INTO listening_sessions (user_id, song_id, playlist_id, started_at)
      VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
      RETURNING id, started_at
    `

    const result = await query(insertQuery, [userId || null, songId, playlistId || null])

    res.json({
      sessionId: result.rows[0].id,
      startedAt: result.rows[0].started_at
    })
  } catch (error) {
    console.error('Error starting listening session:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// PATCH /api/listening/:sessionId - Update listening session
// =====================================================
router.patch('/:sessionId', optionalAuth, async (req, res) => {
  try {
    const { sessionId } = req.params
    const { currentTime, duration, ended } = req.body

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' })
    }

    let updateQuery
    let queryParams

    if (ended) {
      // End the session and calculate final stats
      const completionPercentage = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

      updateQuery = `
        UPDATE listening_sessions
        SET
          ended_at = CURRENT_TIMESTAMP,
          duration_seconds = $1,
          completion_percentage = $2,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING id, started_at, ended_at, duration_seconds, completion_percentage
      `
      queryParams = [Math.floor(currentTime), completionPercentage.toFixed(2), sessionId]
    } else {
      // Update current progress
      const completionPercentage = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

      updateQuery = `
        UPDATE listening_sessions
        SET
          duration_seconds = $1,
          completion_percentage = $2,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $3
        RETURNING id, duration_seconds, completion_percentage
      `
      queryParams = [Math.floor(currentTime), completionPercentage.toFixed(2), sessionId]
    }

    const result = await query(updateQuery, queryParams)

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Session not found' })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error('Error updating listening session:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/listening/stats/user/:userId - Get user listening stats
// =====================================================
router.get('/stats/user/:userId', optionalAuth, async (req, res) => {
  try {
    const { userId } = req.params
    const { limit = 20, offset = 0 } = req.query

    // Get top played songs
    const topSongsQuery = `
      SELECT
        usp.song_id,
        s.name as song_name,
        s.cover_emoji,
        s.cover_image_url,
        a.name as artist_name,
        usp.total_plays,
        usp.total_listen_time_seconds,
        usp.last_played_at
      FROM user_song_plays usp
      JOIN songs s ON s.id = usp.song_id
      LEFT JOIN artists a ON a.id = s.artist_id
      WHERE usp.user_id = $1
      ORDER BY usp.total_plays DESC, usp.total_listen_time_seconds DESC
      LIMIT $2 OFFSET $3
    `

    const topSongs = await query(topSongsQuery, [userId, limit, offset])

    // Get overall stats
    const overallStatsQuery = `
      SELECT
        COUNT(DISTINCT song_id) as unique_songs_played,
        SUM(total_plays) as total_plays,
        SUM(total_listen_time_seconds) as total_listen_time_seconds,
        MAX(last_played_at) as last_activity
      FROM user_song_plays
      WHERE user_id = $1
    `

    const overallStats = await query(overallStatsQuery, [userId])

    // Get listening trends (last 7 days)
    const trendsQuery = `
      SELECT
        DATE(started_at) as date,
        COUNT(*) as sessions_count,
        SUM(duration_seconds) as total_seconds
      FROM listening_sessions
      WHERE user_id = $1
        AND started_at >= CURRENT_DATE - INTERVAL '7 days'
      GROUP BY DATE(started_at)
      ORDER BY date DESC
    `

    const trends = await query(trendsQuery, [userId])

    res.json({
      topSongs: topSongs.rows,
      overallStats: overallStats.rows[0],
      weeklyTrends: trends.rows
    })
  } catch (error) {
    console.error('Error fetching user listening stats:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/listening/stats/song/:songId - Get song listening stats
// =====================================================
router.get('/stats/song/:songId', async (req, res) => {
  try {
    const { songId } = req.params

    // Get song listening stats
    const statsQuery = `
      SELECT
        COUNT(DISTINCT user_id) as unique_listeners,
        COUNT(*) as total_sessions,
        SUM(duration_seconds) as total_listen_time_seconds,
        AVG(completion_percentage) as avg_completion_percentage,
        MAX(started_at) as last_played_at
      FROM listening_sessions
      WHERE song_id = $1 AND ended_at IS NOT NULL
    `

    const stats = await query(statsQuery, [songId])

    // Get recent listeners (last 10)
    const recentListenersQuery = `
      SELECT
        u.id,
        u.username,
        ls.started_at,
        ls.duration_seconds,
        ls.completion_percentage
      FROM listening_sessions ls
      JOIN users u ON u.id = ls.user_id
      WHERE ls.song_id = $1 AND ls.ended_at IS NOT NULL
      ORDER BY ls.started_at DESC
      LIMIT 10
    `

    const recentListeners = await query(recentListenersQuery, [songId])

    res.json({
      stats: stats.rows[0],
      recentListeners: recentListeners.rows
    })
  } catch (error) {
    console.error('Error fetching song listening stats:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// =====================================================
// GET /api/listening/history - Get user's listening history
// =====================================================
router.get('/history', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?.userId

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    const { limit = 50, offset = 0 } = req.query

    const historyQuery = `
      SELECT
        ls.id,
        ls.song_id,
        s.name as song_name,
        s.cover_emoji,
        s.cover_image_url,
        a.name as artist_name,
        ls.started_at,
        ls.ended_at,
        ls.duration_seconds,
        ls.completion_percentage,
        p.id as playlist_id,
        p.name as playlist_name
      FROM listening_sessions ls
      JOIN songs s ON s.id = ls.song_id
      LEFT JOIN artists a ON a.id = s.artist_id
      LEFT JOIN playlists p ON p.id = ls.playlist_id
      WHERE ls.user_id = $1
      ORDER BY ls.started_at DESC
      LIMIT $2 OFFSET $3
    `

    const result = await query(historyQuery, [userId, limit, offset])

    res.json({
      history: result.rows,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: result.rows.length === parseInt(limit)
      }
    })
  } catch (error) {
    console.error('Error fetching listening history:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

console.log('✓ Listening session routes loaded')

export default router
