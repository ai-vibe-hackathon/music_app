import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const router = express.Router()

// Mock video info endpoint
router.get('/info', async (req, res) => {
  const { url } = req.query

  if (!url) {
    return res.status(400).json({ error: 'URL parameter is required' })
  }

  // Return mock video info
  res.json({
    title: 'Mock Song Title',
    duration: 180,
    thumbnail: 'https://via.placeholder.com/480x360',
    uploader: 'Mock Artist',
    view_count: 1000000
  })
})

// Mock audio streaming endpoint
router.get('/audio', async (req, res) => {
  const { url } = req.query

  if (!url) {
    return res.status(400).json({ error: 'URL parameter is required' })
  }

  // Serve the test audio file directly instead of redirecting
  const audioPath = path.join(__dirname, '..', 'public', 'test-audio.mp3')

  res.setHeader('Content-Type', 'audio/mpeg')
  res.setHeader('Accept-Ranges', 'bytes')
  res.setHeader('Access-Control-Allow-Origin', '*')

  res.sendFile(audioPath, (err) => {
    if (err) {
      console.error('Error sending audio file:', err)
      res.status(500).json({ error: 'Failed to load audio file' })
    }
  })
})

// Mock generate notes endpoint
router.get('/generate-notes', async (req, res) => {
  const { url, difficulty = 'medium' } = req.query

  if (!url) {
    return res.status(400).json({ error: 'URL parameter is required' })
  }

  // Generate mock notes based on difficulty
  const generateMockNotes = (difficulty) => {
    const notes = []
    const duration = 30 // 30 second test audio
    const lanes = 4

    let noteInterval
    switch (difficulty) {
      case 'easy':
        noteInterval = 1.0 // 1 note per second
        break
      case 'hard':
        noteInterval = 0.25 // 4 notes per second
        break
      default: // medium
        noteInterval = 0.5 // 2 notes per second
    }

    for (let time = 1.0; time < duration; time += noteInterval) {
      notes.push({
        time: parseFloat(time.toFixed(2)),
        lane: Math.floor(Math.random() * lanes)
      })
    }

    return notes
  }

  const notes = generateMockNotes(difficulty)

  // Return mock notes
  res.json({
    success: true,
    notes: notes,
    count: notes.length
  })
})

console.log('✓ Mock YouTube routes loaded')

export default router
