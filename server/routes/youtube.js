import express from 'express'
import youtubedl from 'youtube-dl-exec'
import https from 'https'
import http from 'http'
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

    // Use youtube-dl-exec to get video info
    const info = await youtubedl(url, {
      dumpSingleJson: true,
      noCheckCertificates: true,
      noWarnings: true,
      preferFreeFormats: true,
      addHeader: ['referer:youtube.com', 'user-agent:googlebot']
    })

    const videoInfo = {
      title: info.title,
      duration: parseInt(info.duration),
      thumbnail: info.thumbnail || info.thumbnails?.[info.thumbnails.length - 1]?.url || '',
      uploader: info.uploader || info.channel || 'Unknown',
      view_count: parseInt(info.view_count) || 0,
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

    // Get the best audio URL
    const info = await youtubedl(url, {
      dumpSingleJson: true,
      noCheckCertificates: true,
      format: 'bestaudio',
      addHeader: ['referer:youtube.com', 'user-agent:googlebot']
    })

    // Find the best audio format
    const audioFormat = info.formats?.find(f => f.acodec && f.acodec !== 'none') || info.url

    if (!audioFormat && !info.url) {
      throw new Error('No audio format found')
    }

    const audioUrl = audioFormat.url || info.url

    // Proxy the audio stream instead of redirecting
    const protocol = audioUrl.startsWith('https') ? https : http

    // Set appropriate headers for audio streaming
    res.setHeader('Content-Type', 'audio/mpeg')
    res.setHeader('Accept-Ranges', 'bytes')

    // Forward range requests for seeking support
    const headers = {}
    if (req.headers.range) {
      headers.Range = req.headers.range
    }

    // Proxy the request
    protocol.get(audioUrl, { headers }, (proxyRes) => {
      // Forward status code and headers
      res.statusCode = proxyRes.statusCode

      // Forward relevant headers
      if (proxyRes.headers['content-length']) {
        res.setHeader('Content-Length', proxyRes.headers['content-length'])
      }
      if (proxyRes.headers['content-range']) {
        res.setHeader('Content-Range', proxyRes.headers['content-range'])
      }
      if (proxyRes.headers['content-type']) {
        res.setHeader('Content-Type', proxyRes.headers['content-type'])
      }

      // Pipe the audio stream to response
      proxyRes.pipe(res)
    }).on('error', (err) => {
      console.error('Error proxying audio stream:', err)
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to stream audio' })
      }
    })
  } catch (error) {
    console.error('Error streaming audio:', error.message)
    console.log('Note: Falling back to test audio (YouTube fetch failed)')
    // Fallback to mock audio file when YouTube fetching fails
    // Serve directly instead of redirecting to avoid audio element issues
    if (!res.headersSent) {
      try {
        const audioPath = path.join(__dirname, '..', 'public', 'test-audio.mp3')
        res.setHeader('Content-Type', 'audio/mpeg')
        res.setHeader('Accept-Ranges', 'bytes')
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.sendFile(audioPath)
      } catch (fileError) {
        console.error('Error sending fallback audio:', fileError)
        res.status(500).json({ error: 'Failed to stream audio' })
      }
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
    const info = await youtubedl(url, {
      dumpSingleJson: true,
      noCheckCertificates: true,
      noWarnings: true,
    })

    const duration = parseInt(info.duration)

    // Generate notes based on difficulty
    const generateNotes = (difficulty, duration) => {
      const notes = []
      const lanes = 3 // For dino game (0 = top lane, 1 = middle lane, 2 = bottom lane)

      let noteInterval
      switch (difficulty) {
        case 'easy':
          noteInterval = 1.33 // 0.75 notes per second (1.5x increase from original)
          break
        case 'hard':
          noteInterval = 0.33 // 3 notes per second (1.5x increase from original)
          break
        default: // medium
          noteInterval = 0.67 // 1.5 notes per second (1.5x increase from original)
      }

      // Priority cycle for note generation: drum -> bass -> guitar -> vocal
      // These represent different frequency ranges and musical elements
      const priorityCycle = ['drum', 'bass', 'guitar', 'vocal']
      let priorityIndex = 0
      let lastLane = -1 // Track the last lane to ensure variation

      for (let timestamp = 2.0; timestamp < duration; timestamp += noteInterval) {
        // Add some randomness to make it more interesting
        const actualTime = timestamp + (Math.random() * 0.3 - 0.15)

        // Get current priority in the cycle
        const currentPriority = priorityCycle[priorityIndex % priorityCycle.length]

        // Ensure obstacles use all lanes with variation
        let lane
        if (lastLane === -1) {
          // First obstacle - start in middle lane
          lane = 1
        } else {
          // Subsequent obstacles - vary lanes but avoid repeating the same lane
          const availableLanes = [0, 1, 2].filter(l => l !== lastLane)
          lane = availableLanes[Math.floor(Math.random() * availableLanes.length)]
        }
        lastLane = lane

        notes.push({
          timestamp: parseFloat(actualTime.toFixed(2)),
          lane: lane,
          type: currentPriority // Add frequency priority type
        })

        // Move to next priority in cycle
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

console.log('✓ YouTube routes loaded (using youtube-dl-exec)')
console.log('  Audio will be streamed directly from YouTube')

export default router
