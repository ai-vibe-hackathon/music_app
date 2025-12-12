import express from 'express'

const router = express.Router()

// Mock songs
const mockSongs = []

// Get all songs
router.get('/', async (req, res) => {
  res.json(mockSongs)
})

// Get song by id
router.get('/:id', async (req, res) => {
  const { id } = req.params
  const song = mockSongs.find(s => s.id === parseInt(id))

  if (!song) {
    return res.status(404).json({ error: 'Song not found' })
  }

  res.json(song)
})

console.log('✓ Mock songs routes loaded')

export default router
