import express from 'express'
import { query } from '../db.js'

const router = express.Router()

// Get all playlists with song count
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT p.*, p.genre as genre_name, COALESCE(p.song_count, 0) as song_count
       FROM playlists p
       ORDER BY p.is_featured DESC, p.created_at DESC`,
      []
    )
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching playlists:', error)
    res.status(500).json({ error: 'Failed to fetch playlists' })
  }
})

// Create a new playlist
router.post('/', async (req, res) => {
  try {
    const { title, description, genre, cover_emoji, song_ids = [] } = req.body

    if (!title) {
      return res.status(400).json({ error: 'Title is required' })
    }

    // Generate external_id
    const external_id = `playlist_${Date.now()}_${Math.random().toString(36).substring(7)}`

    // Create playlist
    const playlistResult = await query(
      `INSERT INTO playlists (external_id, title, description, genre, cover_emoji, song_count, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [external_id, title, description || null, genre || null, cover_emoji || '🎵', song_ids.length, false]
    )

    const playlist = playlistResult.rows[0]

    res.status(201).json(playlist)
  } catch (error) {
    console.error('Error creating playlist:', error)
    res.status(500).json({ error: 'Failed to create playlist' })
  }
})

// Get single playlist by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    // Get playlist details
    const playlistResult = await query(
      `SELECT p.*, p.genre as genre_name, COALESCE(p.song_count, 0) as song_count
       FROM playlists p
       WHERE p.id = $1`,
      [id]
    )

    if (playlistResult.rows.length === 0) {
      return res.status(404).json({ error: 'Playlist not found' })
    }

    res.json(playlistResult.rows[0])
  } catch (error) {
    console.error('Error fetching playlist:', error)
    res.status(500).json({ error: 'Failed to fetch playlist' })
  }
})

export default router
