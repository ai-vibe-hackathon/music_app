import express from 'express'
// TODO: Install multer when npm registry is available: npm install multer
// import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import { query } from '../db.js'

const router = express.Router()
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// TODO: Uncomment when multer is installed
// Configure multer for file upload
/*
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/audio')
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp3|wav|ogg|m4a/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype) || file.mimetype.startsWith('audio/')

    if (extname && mimetype) {
      return cb(null, true)
    } else {
      cb(new Error('Only audio files are allowed (MP3, WAV, OGG, M4A)'))
    }
  }
})
*/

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

// Create a new song (multer disabled until package is installed)
router.post('/', async (req, res) => {
  try {
    const { name, artist_name, artist_id, youtube_url, difficulty, cover_image_url, source_type } = req.body

    if (!name) {
      return res.status(400).json({ error: 'Song name is required' })
    }

    // Validate source
    if (source_type === 'youtube' && !youtube_url) {
      return res.status(400).json({ error: 'YouTube URL is required for YouTube source' })
    }

    if (source_type === 'upload' && !req.file) {
      return res.status(400).json({ error: 'Audio file is required for upload source' })
    }

    let finalArtistId = artist_id

    // If artist_name is provided, create or find the artist
    if (artist_name && !artist_id) {
      // Check if artist already exists
      const existingArtist = await query(
        'SELECT id FROM artists WHERE LOWER(name) = LOWER($1)',
        [artist_name]
      )

      if (existingArtist.rows.length > 0) {
        finalArtistId = existingArtist.rows[0].id
      } else {
        // Create new artist
        const newArtist = await query(
          'INSERT INTO artists (name) VALUES ($1) RETURNING id',
          [artist_name]
        )
        finalArtistId = newArtist.rows[0].id
      }
    }

    // Determine the audio source
    let audioUrl = youtube_url
    if (source_type === 'upload' && req.file) {
      // Store the relative path to the uploaded file
      audioUrl = `/uploads/audio/${req.file.filename}`
    }

    // Create the song
    const result = await query(
      `INSERT INTO songs (name, artist_id, youtube_url, audio_file_path, source_type, difficulty, cover_image_url, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6, $7, false)
       RETURNING *`,
      [
        name,
        finalArtistId,
        source_type === 'youtube' ? youtube_url : null,
        source_type === 'upload' ? audioUrl : null,
        source_type || 'youtube',
        difficulty || 'medium',
        cover_image_url || null
      ]
    )

    // Fetch the song with artist name
    const songWithArtist = await query(
      `SELECT s.*, a.name as artist_name
       FROM songs s
       LEFT JOIN artists a ON s.artist_id = a.id
       WHERE s.id = $1`,
      [result.rows[0].id]
    )

    res.status(201).json(songWithArtist.rows[0])
  } catch (error) {
    console.error('Error creating song:', error)
    // Delete uploaded file if there was an error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err)
      })
    }
    res.status(500).json({ error: error.message || 'Failed to create song' })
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
