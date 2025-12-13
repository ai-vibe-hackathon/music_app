import express from 'express'
import { query } from '../db.js'
import FormData from 'form-data'
import fetch from 'node-fetch'
import fs from 'fs'
import path from 'path'

const router = express.Router()

// Audio service URL (Python microservice)
const AUDIO_SERVICE_URL = process.env.AUDIO_SERVICE_URL || 'http://localhost:5001'

/**
 * POST /api/mashup/analyze/:songId
 * Analyze a song to extract BPM, key, and other features
 */
router.post('/analyze/:songId', async (req, res) => {
  try {
    const { songId } = req.params

    // Get song info
    const songResult = await query(
      'SELECT * FROM songs WHERE id = $1',
      [songId]
    )

    if (songResult.rows.length === 0) {
      return res.status(404).json({ error: 'Song not found' })
    }

    const song = songResult.rows[0]

    // Download audio from YouTube
    // For now, we'll assume audio file is available locally or via URL
    // In production, you'd download from youtube_url

    // Call audio service for analysis
    const formData = new FormData()
    // formData.append('file', audioFileStream)
    formData.append('song_id', songId)

    const analysisResponse = await fetch(`${AUDIO_SERVICE_URL}/analyze`, {
      method: 'POST',
      body: formData
    })

    if (!analysisResponse.ok) {
      throw new Error('Audio analysis failed')
    }

    const analysisData = await analysisResponse.json()

    // Update song with analysis data
    await query(
      `UPDATE songs
       SET bpm = $1, musical_key = $2, energy = $3, tempo = $4, analyzed_at = NOW()
       WHERE id = $5`,
      [analysisData.bpm, analysisData.musical_key, analysisData.energy, analysisData.tempo, songId]
    )

    res.json({
      message: 'Song analyzed successfully',
      analysis: analysisData
    })

  } catch (error) {
    console.error('Error analyzing song:', error)
    res.status(500).json({ error: 'Failed to analyze song' })
  }
})

/**
 * POST /api/mashup/separate/:songId
 * Separate song into stems (vocals, bass, drums, other, instrumental)
 */
router.post('/separate/:songId', async (req, res) => {
  try {
    const { songId } = req.params

    // Get song info
    const songResult = await query(
      'SELECT * FROM songs WHERE id = $1',
      [songId]
    )

    if (songResult.rows.length === 0) {
      return res.status(404).json({ error: 'Song not found' })
    }

    // Call audio service for stem separation
    const formData = new FormData()
    // formData.append('file', audioFileStream)
    formData.append('song_id', songId)

    const separationResponse = await fetch(`${AUDIO_SERVICE_URL}/separate`, {
      method: 'POST',
      body: formData
    })

    if (!separationResponse.ok) {
      throw new Error('Stem separation failed')
    }

    const separationData = await separationResponse.json()

    // Save stem paths to database
    const stems = ['vocals', 'bass', 'drums', 'other', 'instrumental']

    for (const stemType of stems) {
      if (separationData.stems[stemType]) {
        await query(
          `INSERT INTO song_stems (song_id, stem_type, file_path, file_size_bytes)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (song_id, stem_type)
           DO UPDATE SET file_path = $3, file_size_bytes = $4`,
          [songId, stemType, separationData.stems[stemType], 0]
        )
      }
    }

    // Mark song as having stems
    await query(
      `UPDATE songs SET stems_generated = true WHERE id = $1`,
      [songId]
    )

    res.json({
      message: 'Stems separated successfully',
      stems: separationData.stems
    })

  } catch (error) {
    console.error('Error separating stems:', error)
    res.status(500).json({ error: 'Failed to separate stems' })
  }
})

/**
 * GET /api/mashup/compatible/:songId
 * Find compatible songs for mashup based on BPM and key
 */
router.get('/compatible/:songId', async (req, res) => {
  try {
    const { songId } = req.params
    const { bpmTolerance = 5, limit = 10 } = req.query

    const result = await query(
      `SELECT * FROM find_compatible_songs($1, $2, $3)`,
      [songId, bpmTolerance, limit]
    )

    res.json(result.rows)

  } catch (error) {
    console.error('Error finding compatible songs:', error)
    res.status(500).json({ error: 'Failed to find compatible songs' })
  }
})

/**
 * POST /api/mashup/create
 * Create a new mashup from two songs
 */
router.post('/create', async (req, res) => {
  try {
    const {
      name,
      description,
      song1_id,
      song2_id,
      vocal_source,
      instrumental_source,
      bpm_adjust = false
    } = req.body

    const userId = req.user?.id

    // Validate songs have stems
    const stemsCheck = await query(
      `SELECT id, stems_generated FROM songs WHERE id IN ($1, $2)`,
      [song1_id, song2_id]
    )

    if (stemsCheck.rows.length !== 2) {
      return res.status(404).json({ error: 'One or both songs not found' })
    }

    const missingStems = stemsCheck.rows.filter(s => !s.stems_generated)
    if (missingStems.length > 0) {
      return res.status(400).json({
        error: 'Stems not generated for one or both songs',
        missing_stems_for: missingStems.map(s => s.id)
      })
    }

    // Create mashup record
    const mashupResult = await query(
      `INSERT INTO mashups (name, description, song1_id, song2_id, vocal_source, instrumental_source, created_by, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'processing')
       RETURNING *`,
      [name, description, song1_id, song2_id, vocal_source, instrumental_source, userId]
    )

    const mashup = mashupResult.rows[0]

    // Call audio service to create mashup
    const mashupResponse = await fetch(`${AUDIO_SERVICE_URL}/mashup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mashup_id: mashup.id,
        song1_id,
        song2_id,
        vocal_source,
        instrumental_source,
        bpm_adjust
      })
    })

    if (!mashupResponse.ok) {
      const errorData = await mashupResponse.json()
      await query(
        `UPDATE mashups SET status = 'failed', error_message = $1 WHERE id = $2`,
        [errorData.error, mashup.id]
      )
      return res.status(500).json({ error: 'Mashup generation failed' })
    }

    const mashupData = await mashupResponse.json()

    // Update mashup with result
    await query(
      `UPDATE mashups
       SET audio_path = $1, duration = $2, status = 'completed'
       WHERE id = $3`,
      [mashupData.mashup_path, Math.floor(mashupData.duration_ms / 1000), mashup.id]
    )

    const updatedMashup = await query(
      `SELECT m.*,
        s1.name as song1_name, a1.name as artist1_name,
        s2.name as song2_name, a2.name as artist2_name
       FROM mashups m
       JOIN songs s1 ON m.song1_id = s1.id
       LEFT JOIN artists a1 ON s1.artist_id = a1.id
       JOIN songs s2 ON m.song2_id = s2.id
       LEFT JOIN artists a2 ON s2.artist_id = a2.id
       WHERE m.id = $1`,
      [mashup.id]
    )

    res.status(201).json(updatedMashup.rows[0])

  } catch (error) {
    console.error('Error creating mashup:', error)
    res.status(500).json({ error: 'Failed to create mashup' })
  }
})

/**
 * GET /api/mashup
 * Get all mashups
 */
router.get('/', async (req, res) => {
  try {
    const userId = req.user?.id

    let queryText
    let queryParams = []

    if (userId) {
      queryText = `
        SELECT m.*,
          s1.name as song1_name, a1.name as artist1_name,
          s2.name as song2_name, a2.name as artist2_name,
          EXISTS(SELECT 1 FROM mashup_likes ml WHERE ml.mashup_id = m.id AND ml.user_id = $1) as is_liked
        FROM mashups m
        JOIN songs s1 ON m.song1_id = s1.id
        LEFT JOIN artists a1 ON s1.artist_id = a1.id
        JOIN songs s2 ON m.song2_id = s2.id
        LEFT JOIN artists a2 ON s2.artist_id = a2.id
        WHERE m.status = 'completed'
        ORDER BY m.created_at DESC
      `
      queryParams = [userId]
    } else {
      queryText = `
        SELECT m.*,
          s1.name as song1_name, a1.name as artist1_name,
          s2.name as song2_name, a2.name as artist2_name
        FROM mashups m
        JOIN songs s1 ON m.song1_id = s1.id
        LEFT JOIN artists a1 ON s1.artist_id = a1.id
        JOIN songs s2 ON m.song2_id = s2.id
        LEFT JOIN artists a2 ON s2.artist_id = a2.id
        WHERE m.status = 'completed'
        ORDER BY m.created_at DESC
      `
    }

    const result = await query(queryText, queryParams)
    res.json(result.rows)

  } catch (error) {
    console.error('Error fetching mashups:', error)
    res.status(500).json({ error: 'Failed to fetch mashups' })
  }
})

/**
 * GET /api/mashup/:id
 * Get specific mashup
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user?.id

    let queryText
    let queryParams

    if (userId) {
      queryText = `
        SELECT m.*,
          s1.name as song1_name, a1.name as artist1_name,
          s2.name as song2_name, a2.name as artist2_name,
          EXISTS(SELECT 1 FROM mashup_likes ml WHERE ml.mashup_id = m.id AND ml.user_id = $1) as is_liked,
          (SELECT COUNT(*) FROM mashup_likes ml WHERE ml.mashup_id = m.id) as likes_count
        FROM mashups m
        JOIN songs s1 ON m.song1_id = s1.id
        LEFT JOIN artists a1 ON s1.artist_id = a1.id
        JOIN songs s2 ON m.song2_id = s2.id
        LEFT JOIN artists a2 ON s2.artist_id = a2.id
        WHERE m.id = $2
      `
      queryParams = [userId, id]
    } else {
      queryText = `
        SELECT m.*,
          s1.name as song1_name, a1.name as artist1_name,
          s2.name as song2_name, a2.name as artist2_name,
          (SELECT COUNT(*) FROM mashup_likes ml WHERE ml.mashup_id = m.id) as likes_count
        FROM mashups m
        JOIN songs s1 ON m.song1_id = s1.id
        LEFT JOIN artists a1 ON s1.artist_id = a1.id
        JOIN songs s2 ON m.song2_id = s2.id
        LEFT JOIN artists a2 ON s2.artist_id = a2.id
        WHERE m.id = $1
      `
      queryParams = [id]
    }

    const result = await query(queryText, queryParams)

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Mashup not found' })
    }

    // Increment plays count
    await query(
      `UPDATE mashups SET plays_count = plays_count + 1 WHERE id = $1`,
      [id]
    )

    res.json(result.rows[0])

  } catch (error) {
    console.error('Error fetching mashup:', error)
    res.status(500).json({ error: 'Failed to fetch mashup' })
  }
})

/**
 * POST /api/mashup/:id/like
 * Like a mashup
 */
router.post('/:id/like', async (req, res) => {
  try {
    const userId = req.user?.id
    const { id: mashupId } = req.params

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    await query(
      `INSERT INTO mashup_likes (mashup_id, user_id)
       VALUES ($1, $2)
       ON CONFLICT (mashup_id, user_id) DO NOTHING`,
      [mashupId, userId]
    )

    res.json({ message: 'Mashup liked successfully', is_liked: true })

  } catch (error) {
    console.error('Error liking mashup:', error)
    res.status(500).json({ error: 'Failed to like mashup' })
  }
})

/**
 * DELETE /api/mashup/:id/like
 * Unlike a mashup
 */
router.delete('/:id/like', async (req, res) => {
  try {
    const userId = req.user?.id
    const { id: mashupId } = req.params

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    await query(
      `DELETE FROM mashup_likes WHERE mashup_id = $1 AND user_id = $2`,
      [mashupId, userId]
    )

    res.json({ message: 'Mashup unliked successfully', is_liked: false })

  } catch (error) {
    console.error('Error unliking mashup:', error)
    res.status(500).json({ error: 'Failed to unlike mashup' })
  }
})

export default router
