import express from 'express'
import { exec } from 'child_process'
import { promisify } from 'util'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs/promises'
import fsSync from 'fs'
import { query } from '../db.js'

const execAsync = promisify(exec)
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Path to yt-dlp (uses containerized version by default)
const YT_DLP_PATH = process.env.YT_DLP_PATH || 'python3 -m yt_dlp'

// Audio cache directory
const AUDIO_CACHE_DIR = path.join(__dirname, '..', 'audio_cache')

// Ensure audio cache directory exists
await fs.mkdir(AUDIO_CACHE_DIR, { recursive: true })

const router = express.Router()

// Helper function to extract video ID from YouTube URL
function extractVideoId(url) {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/)
  return match ? match[1] : null
}

// Helper function to download audio and cache it
async function downloadAndCacheAudio(url, videoId) {
  const audioPath = path.join(AUDIO_CACHE_DIR, `${videoId}.m4a`)

  // Check if already cached
  try {
    await fs.access(audioPath)
    console.log(`✓ Audio already cached for ${videoId}`)
    return audioPath
  } catch {
    // Not cached, download it
  }

  console.log(`⬇️  Downloading audio for ${videoId}...`)

  // Download audio to cache directory
  // Using output template to save with video ID
  const downloadCmd = `${YT_DLP_PATH} --no-warnings --ignore-config --no-check-certificate --user-agent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" --extractor-args "youtube:player_client=android" -f "bestaudio[ext=m4a]/bestaudio" -o "${audioPath}" "${url}"`

  try {
    await execAsync(downloadCmd, {
      timeout: 120000, // 2 minute timeout
      maxBuffer: 50 * 1024 * 1024 // 50MB buffer
    })
    console.log(`✓ Audio downloaded and cached: ${videoId}`)
    return audioPath
  } catch (error) {
    console.error(`Failed to download audio for ${videoId}:`, error.message)
    throw error
  }
}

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

    // Use yt-dlp to get video info
    const { stdout } = await execAsync(`${YT_DLP_PATH} --no-warnings --ignore-config --no-check-certificate --user-agent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" --extractor-args "youtube:player_client=android" --dump-json "${url}"`, {
      maxBuffer: 10 * 1024 * 1024 // 10MB buffer
    })
    const videoInfo = JSON.parse(stdout)

    const response = {
      title: videoInfo.title,
      duration: parseInt(videoInfo.duration),
      thumbnail: videoInfo.thumbnail,
      uploader: videoInfo.uploader || videoInfo.channel || 'Unknown',
      view_count: parseInt(videoInfo.view_count) || 0,
    }

    console.log('✓ Video info fetched:', response.title)
    res.json(response)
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
 * Stream audio from cache (downloads if not cached)
 */
router.get('/audio', async (req, res) => {
  try {
    const { url } = req.query

    if (!url) {
      return res.status(400).json({ error: 'URL parameter is required' })
    }

    const videoId = extractVideoId(url)
    if (!videoId) {
      return res.status(400).json({ error: 'Invalid YouTube URL' })
    }

    console.log('Streaming audio for:', videoId)

    // Check if audio is cached
    const audioPath = path.join(AUDIO_CACHE_DIR, `${videoId}.m4a`)

    try {
      await fs.access(audioPath)
      console.log(`✓ Serving cached audio: ${videoId}`)
    } catch {
      // Not cached, try to download it
      console.log(`Audio not cached, downloading: ${videoId}`)
      try {
        await downloadAndCacheAudio(url, videoId)
      } catch (downloadError) {
        console.error('Failed to download audio:', downloadError.message)
        return res.status(500).json({
          error: 'Failed to download audio from YouTube',
          message: downloadError.message
        })
      }
    }

    // Stream the cached audio file
    const stat = await fs.stat(audioPath)
    const fileSize = stat.size

    // Set headers
    res.setHeader('Content-Type', 'audio/mp4')
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type')
    res.setHeader('Accept-Ranges', 'bytes')
    res.setHeader('Content-Length', fileSize)

    // Stream the file
    const fileStream = fsSync.createReadStream(audioPath)
    fileStream.pipe(res)

    fileStream.on('error', (error) => {
      console.error('Error streaming cached audio:', error)
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to stream cached audio' })
      }
    })

  } catch (error) {
    console.error('Error serving audio:', error)
    if (!res.headersSent) {
      res.status(500).json({
        error: 'Failed to serve audio',
        message: error.message,
      })
    }
  }
})

/**
 * GET /generate-notes
 * Generate rhythm game notes from YouTube URL (with database caching)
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

    const videoId = extractVideoId(url)
    if (!videoId) {
      return res.status(400).json({ error: 'Invalid YouTube URL' })
    }

    // Check if we have this song in the database
    let songId = null
    let duration = null

    const songResult = await query(
      'SELECT id, duration FROM songs WHERE youtube_url = $1',
      [url]
    )

    if (songResult.rows.length > 0) {
      songId = songResult.rows[0].id
      duration = songResult.rows[0].duration

      // Check if notes already exist in database
      const notesResult = await query(
        'SELECT notes, note_count, duration FROM rhythm_notes WHERE song_id = $1 AND difficulty = $2',
        [songId, difficulty]
      )

      if (notesResult.rows.length > 0) {
        console.log(`✓ Using cached notes from database (${notesResult.rows[0].note_count} notes)`)

        // Download audio in background if not cached (don't wait for it)
        const audioPath = path.join(AUDIO_CACHE_DIR, `${videoId}.m4a`)
        fs.access(audioPath).catch(() => {
          console.log(`⚠️  Audio not cached, downloading in background: ${videoId}`)
          downloadAndCacheAudio(url, videoId).catch(err => {
            console.error(`Background audio download failed: ${err.message}`)
          })
        })

        return res.json({
          success: true,
          notes: notesResult.rows[0].notes,
          count: notesResult.rows[0].note_count,
          cached: true
        })
      }
    }

    // If we don't have duration yet, fetch video info
    if (!duration) {
      const { stdout } = await execAsync(`${YT_DLP_PATH} --no-warnings --ignore-config --no-check-certificate --user-agent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" --extractor-args "youtube:player_client=android" --dump-json "${url}"`, {
        maxBuffer: 10 * 1024 * 1024 // 10MB buffer
      })
      const videoInfo = JSON.parse(stdout)
      duration = parseInt(videoInfo.duration)
    }

    // Download and cache audio (do this BEFORE generating notes)
    console.log(`⬇️  Pre-downloading audio for ${videoId}...`)
    try {
      await downloadAndCacheAudio(url, videoId)
    } catch (audioError) {
      console.warn(`Audio download failed, continuing with note generation: ${audioError.message}`)
      // Continue even if audio download fails - notes can still be generated
    }

    // Generate notes using AI beat detection or fallback to algorithmic generation
    let notes = []
    let usedAIDetection = false

    // Try AI beat detection first (madmom)
    try {
      const beatDetectorPath = path.join(__dirname, '..', 'beat_detector.py')
      console.log('🎵 Running madmom AI beat detection...')

      const { stdout, stderr } = await execAsync(
        `python3 "${beatDetectorPath}" "${url}" ${difficulty}`,
        { timeout: 180000 } // 3 minute timeout for beat detection
      )

      if (stderr) {
        console.warn('Beat detector stderr:', stderr)
      }

      const result = JSON.parse(stdout)

      if (result.success && result.notes && result.notes.length > 0) {
        console.log(`✓ AI detected ${result.beat_count} beats, generated ${result.note_count} notes`)
        notes = result.notes
        usedAIDetection = true
      } else {
        console.warn('Beat detection returned no notes, falling back to algorithmic generation')
      }
    } catch (error) {
      console.warn('Beat detection failed:', error.message)
      console.log('Falling back to algorithmic note generation')
    }

    // Fallback to algorithmic generation if AI detection failed
    if (!usedAIDetection) {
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

      notes = generateNotes(difficulty, duration)
      console.log(`Generated ${notes.length} notes using algorithmic fallback`)
    }

    console.log(`✓ Generated ${notes.length} notes for ${duration}s video`)

    // Save to database if we have a song_id
    if (songId) {
      try {
        await query(
          `INSERT INTO rhythm_notes (song_id, difficulty, notes, note_count, duration)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (song_id, difficulty)
           DO UPDATE SET notes = $3, note_count = $4, duration = $5, updated_at = NOW()`,
          [songId, difficulty, JSON.stringify(notes), notes.length, duration]
        )
        console.log(`✓ Saved notes to database for future use`)
      } catch (dbError) {
        console.error('Error saving notes to database:', dbError)
        // Continue even if saving fails
      }
    }

    res.json({
      success: true,
      notes: notes,
      count: notes.length,
      cached: false
    })

  } catch (error) {
    console.error('Error generating notes:', error)
    res.status(500).json({
      error: 'Failed to generate notes',
      message: error.message,
    })
  }
})

console.log('✓ YouTube routes loaded (using yt-dlp with audio caching)')
console.log(`  Audio cache directory: ${AUDIO_CACHE_DIR}`)

export default router
