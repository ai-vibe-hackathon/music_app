import express from 'express'
import playdl from 'play-dl'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const router = express.Router()

/**
 * GET /info
 * Get video information from YouTube URL
 */
router.get('/info', async (req, res) => {
  try {
    const { url } = req.query

    if (!url) {
      return res.status(400).json({ error: 'URL parameter is required' })
    }

    console.log('Fetching video info for:', url)

    // Use play-dl to get video info
    const info = await playdl.video_info(url)
    const videoDetails = info.video_details

    const videoInfo = {
      title: videoDetails.title,
      duration: parseInt(videoDetails.durationInSec),
      thumbnail: videoDetails.thumbnails[videoDetails.thumbnails.length - 1]?.url || '',
      uploader: videoDetails.channel?.name || 'Unknown',
      view_count: parseInt(videoDetails.views) || 0,
    }

    console.log('✓ Video info fetched:', videoInfo.title)
    res.json(videoInfo)
  } catch (error) {
    console.error('Error fetching video info:', error.message)
    res.status(500).json({
      error: 'Failed to fetch video information',
      message: error.message,
    })
  }
})

/**
 * GET /audio
 * Stream audio from YouTube URL
 */
router.get('/audio', async (req, res) => {
  try {
    const { url } = req.query

    if (!url) {
      return res.status(400).json({ error: 'URL parameter is required' })
    }

    console.log('Streaming audio for:', url)

    // Get audio stream using play-dl
    const stream = await playdl.stream(url, { quality: 2 }) // quality 2 = audio only

    // Set appropriate headers for audio streaming
    res.setHeader('Content-Type', 'audio/mpeg')
    res.setHeader('Accept-Ranges', 'bytes')
    res.setHeader('Access-Control-Allow-Origin', '*')

    // Pipe the audio stream to response
    stream.stream.pipe(res)

    stream.stream.on('error', (err) => {
      console.error('Error streaming audio:', err)
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to stream audio' })
      }
    })

  } catch (error) {
    console.error('Error streaming audio:', error.message)
    console.error('Full error:', error)
    if (!res.headersSent) {
      res.status(500).json({
        error: 'Failed to stream audio from YouTube',
        message: error.message,
      })
    }
  }
})

/**
 * GET /generate-notes
 * Generate rhythm game notes from YouTube URL
 */
router.get('/generate-notes', async (req, res) => {
  try {
    const { url, difficulty = 'medium' } = req.query

    if (!url) {
      return res.status(400).json({ error: 'URL parameter is required' })
    }

    // Validate difficulty
    const validDifficulties = ['easy', 'medium', 'hard']
    if (!validDifficulties.includes(difficulty)) {
      return res.status(400).json({
        error: 'Invalid difficulty. Must be: easy, medium, or hard',
      })
    }

    console.log('Generating notes for:', url, 'difficulty:', difficulty)

    // Get video duration
    const info = await playdl.video_info(url)
    const duration = parseInt(info.video_details.durationInSec)

    // Generate notes based on difficulty
    const generateNotes = (difficulty, duration) => {
      const notes = []
      const lanes = 4 // 4 lanes for rhythm game

      let noteInterval
      switch (difficulty) {
        case 'easy':
          noteInterval = 1.33 // 0.75 notes per second
          break
        case 'hard':
          noteInterval = 0.33 // 3 notes per second
          break
        default: // medium
          noteInterval = 0.67 // 1.5 notes per second
      }

      // Priority cycle for note generation: drum -> bass -> guitar -> vocal
      const priorityCycle = ['drum', 'bass', 'guitar', 'vocal']
      let priorityIndex = 0
      let lastLane = -1

      for (let timestamp = 2.0; timestamp < duration; timestamp += noteInterval) {
        // Add some randomness to make it more interesting
        const actualTime = timestamp + (Math.random() * 0.3 - 0.15)

        // Get current priority in the cycle
        const currentPriority = priorityCycle[priorityIndex % priorityCycle.length]

        // Vary lanes but avoid repeating the same lane
        let lane
        if (lastLane === -1) {
          lane = Math.floor(Math.random() * lanes)
        } else {
          const availableLanes = Array.from({length: lanes}, (_, i) => i).filter(l => l !== lastLane)
          lane = availableLanes[Math.floor(Math.random() * availableLanes.length)]
        }
        lastLane = lane

        notes.push({
          time: parseFloat(actualTime.toFixed(2)),
          timestamp: parseFloat(actualTime.toFixed(2)),
          lane: lane,
          type: currentPriority
        })

        priorityIndex++
      }

      return notes
    }

    const notes = generateNotes(difficulty, duration)

    console.log(`✓ Generated ${notes.length} notes for ${duration}s video`)

    res.json({
      success: true,
      notes: notes,
      count: notes.length
    })

  } catch (error) {
    console.error('Error generating notes:', error)
    res.status(500).json({
      error: 'Failed to generate notes',
      message: error.message,
    })
  }
})

console.log('✓ YouTube routes loaded (using play-dl)')
console.log('  Audio will be streamed directly from YouTube')

export default router
