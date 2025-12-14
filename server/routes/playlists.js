import express from 'express'
import { query } from '../db.js'

const router = express.Router()

// Get all playlists with song count and favorite status
router.get('/', async (req, res) => {
  try {
    const userId = req.user?.id // From auth middleware if available

    let queryText
    let queryParams = []

    if (userId) {
      // Include favorite status for authenticated user
      queryText = `
        SELECT p.*,
          g.name as genre_name,
          COUNT(ps.song_id) as song_count,
          EXISTS(
            SELECT 1 FROM user_favorite_playlists ufp
            WHERE ufp.playlist_id = p.id AND ufp.user_id = $1
          ) as is_favorited
        FROM playlists p
        LEFT JOIN genres g ON p.genre_id = g.id
        LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
        GROUP BY p.id, g.name
        ORDER BY p.is_featured DESC, p.created_at DESC
      `
      queryParams = [userId]
    } else {
      // Public view without favorite status
      queryText = `
        SELECT p.*, g.name as genre_name, COUNT(ps.song_id) as song_count
        FROM playlists p
        LEFT JOIN genres g ON p.genre_id = g.id
        LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
        GROUP BY p.id, g.name
        ORDER BY p.is_featured DESC, p.created_at DESC
      `
    }

    const result = await query(queryText, queryParams)
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching playlists:', error)
    res.status(500).json({ error: 'Failed to fetch playlists' })
  }
})

/**
 * GET /api/playlists/favorites
 * Get user's favorited playlists
 */
router.get('/favorites', async (req, res) => {
  try {
    const userId = req.user?.id

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    const result = await query(
      `SELECT
        p.*,
        g.name as genre_name,
        COUNT(ps.song_id) as song_count,
        ufp.favorited_at,
        true as is_favorited
      FROM user_favorite_playlists ufp
      JOIN playlists p ON p.id = ufp.playlist_id
      LEFT JOIN genres g ON p.genre = g.name
      LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
      WHERE ufp.user_id = $1
      GROUP BY p.id, g.name, ufp.favorited_at
      ORDER BY ufp.favorited_at DESC`,
      [userId]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching favorite playlists:', error)
    res.status(500).json({ error: 'Failed to fetch favorite playlists' })
  }
})

// Create a new playlist
router.post('/', async (req, res) => {
  try {
    const { title, description, genre, cover_emoji, song_ids = [] } = req.body

    if (!title) {
      return res.status(400).json({ error: 'Title is required' })
    }

    // Find genre_id if genre name is provided
    let genre_id = null
    if (genre) {
      const genreResult = await query(
        `SELECT id FROM genres WHERE LOWER(name) = LOWER($1) LIMIT 1`,
        [genre.trim()]
      )
      if (genreResult.rows.length > 0) {
        genre_id = genreResult.rows[0].id
      }
    }

    // Create playlist
    const playlistResult = await query(
      `INSERT INTO playlists (name, description, genre_id, icon, is_featured)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, description || null, genre_id, cover_emoji || '🎵', false]
    )

    const playlist = playlistResult.rows[0]

    // If song_ids were provided, add them to playlist_songs
    if (song_ids && song_ids.length > 0) {
      for (let i = 0; i < song_ids.length; i++) {
        await query(
          `INSERT INTO playlist_songs (playlist_id, song_id, position)
           VALUES ($1, $2, $3)
           ON CONFLICT (playlist_id, song_id) DO NOTHING`,
          [playlist.id, song_ids[i], i + 1]
        )
      }
    }

    res.status(201).json(playlist)
  } catch (error) {
    console.error('Error creating playlist:', error)
    res.status(500).json({ error: error.message || 'Failed to create playlist' })
  }
})

// Get songs for a specific playlist
router.get('/:id/songs', async (req, res) => {
  try {
    const { id } = req.params

    const result = await query(
      `SELECT s.*, a.name as artist_name, ps.position
       FROM playlist_songs ps
       INNER JOIN songs s ON ps.song_id = s.id
       LEFT JOIN artists a ON s.artist_id = a.id
       WHERE ps.playlist_id = $1
       ORDER BY ps.position ASC`,
      [id]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching playlist songs:', error)
    res.status(500).json({ error: 'Failed to fetch playlist songs' })
  }
})

// Get single playlist by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user?.id

    let queryText
    let queryParams

    if (userId) {
      // Include favorite status for authenticated user
      queryText = `
        SELECT p.*,
          g.name as genre_name,
          COUNT(ps.song_id) as song_count,
          EXISTS(
            SELECT 1 FROM user_favorite_playlists ufp
            WHERE ufp.playlist_id = p.id AND ufp.user_id = $1
          ) as is_favorited
        FROM playlists p
        LEFT JOIN genres g ON p.genre = g.name
        LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
        WHERE p.id = $2
        GROUP BY p.id, g.name
      `
      queryParams = [userId, id]
    } else {
      // Public view without favorite status
      queryText = `
        SELECT p.*, g.name as genre_name, COUNT(ps.song_id) as song_count
        FROM playlists p
        LEFT JOIN genres g ON p.genre = g.name
        LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
        WHERE p.id = $1
        GROUP BY p.id, g.name
      `
      queryParams = [id]
    }

    const playlistResult = await query(queryText, queryParams)

    if (playlistResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' })
    }

    res.json(playlistResult.rows[0])
  } catch (error) {
    console.error('Error fetching playlist:', error)
    res.status(500).json({ error: 'Failed to fetch playlist' })
  }
})

/**
 * POST /api/playlists/:id/favorite
 * Add a playlist to user's favorites
 */
router.post('/:id/favorite', async (req, res) => {
  try {
    const userId = req.user?.id
    const { id: playlistId } = req.params

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    // Check if playlist exists
    const playlistCheck = await query(
      'SELECT id FROM playlists WHERE id = $1',
      [playlistId]
    )

    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' })
    }

    // Add to favorites (upsert to handle duplicates gracefully)
    const insertQuery = `
      INSERT INTO user_favorite_playlists (user_id, playlist_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, playlist_id) DO NOTHING
      RETURNING *
    `

    const result = await query(insertQuery, [userId, playlistId])

    if (result.rows.length === 0) {
      // Already favorited
      return res.json({ message: 'Playlist already in favorites', is_favorited: true })
    }

    res.status(201).json({
      message: 'Playlist added to favorites',
      is_favorited: true,
      favorited_at: result.rows[0].favorited_at
    })
  } catch (error) {
    console.error('Error adding playlist to favorites:', error)
    res.status(500).json({ error: 'Failed to add playlist to favorites' })
  }
})

/**
 * DELETE /api/playlists/:id/favorite
 * Remove a playlist from user's favorites
 */
router.delete('/:id/favorite', async (req, res) => {
  try {
    const userId = req.user?.id
    const { id: playlistId } = req.params

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    const deleteQuery = `
      DELETE FROM user_favorite_playlists
      WHERE user_id = $1 AND playlist_id = $2
      RETURNING *
    `

    const result = await query(deleteQuery, [userId, playlistId])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Favorite not found' })
    }

    res.json({ message: 'Playlist removed from favorites', is_favorited: false })
  } catch (error) {
    console.error('Error removing playlist from favorites:', error)
    res.status(500).json({ error: 'Failed to remove playlist from favorites' })
  }
})

export default router
