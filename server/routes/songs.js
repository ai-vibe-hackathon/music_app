import express from 'express'
import { query } from '../db.js'

const router = express.Router()

// Get all songs
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT s.*, a.name as artist_name
       FROM songs s
       LEFT JOIN artists a ON s.artist_id = a.id
       ORDER BY s.name ASC`,
      []
    )
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching songs:', error)
    res.status(500).json({ error: 'Failed to fetch songs' })
  }
})

// Get song by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const result = await query(
      `SELECT s.*, a.name as artist_name
       FROM songs s
       LEFT JOIN artists a ON s.artist_id = a.id
       WHERE s.id = $1`,
      [id]
    )
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Song not found' })
    }
    
    res.json(result.rows[0])
  } catch (error) {
    console.error('Error fetching song:', error)
    res.status(500).json({ error: 'Failed to fetch song' })
  }
})

export default router
