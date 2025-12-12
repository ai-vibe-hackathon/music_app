import express from 'express'
import cors from 'cors'
import youtubedl from 'youtube-dl-exec'
import { spawn } from 'child_process'
import { writeFile, unlink } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'

const app = express()
const PORT = 3002

// Enable CORS for your frontend (both localhost and Docker network)
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true)

    const allowedOrigins = [
      'http://localhost:5173',
      'http://localhost:3001',
      'http://frontend',
      'http://frontend:80'
    ]

    // Allow all Vercel preview and production deployments
    if (origin.endsWith('.vercel.app')) {
      return callback(null, true)
    }

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true
}))

app.use(express.json())

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'YouTube audio server is running' })
})

// YouTube audio extraction endpoint
app.get('/audio', async (req, res) => {
  try {
    let { url } = req.query

    if (!url) {
      return res.status(400).json({ error: 'YouTube URL is required' })
    }

    // Clean the URL - remove playlist and radio parameters
    try {
      const urlObj = new URL(url)
      urlObj.searchParams.delete('list')
      urlObj.searchParams.delete('start_radio')
      urlObj.searchParams.delete('index')
      url = urlObj.toString()
    } catch (e) {
      // If URL parsing fails, use original
    }

    console.log('Streaming audio for:', url)

    // Get video info first
    const info = await youtubedl(url, {
      dumpSingleJson: true,
      noCheckCertificates: true,
      noWarnings: true,
      skipDownload: true,
      noPlaylist: true,
      preferFreeFormats: true,
      addHeader: ['referer:youtube.com', 'user-agent:googlebot']
    })

    const title = info.title
    const author = info.uploader || info.channel

    console.log('Starting audio stream for:', title)

    // Sanitize title for header (keep only alphanumeric, spaces, and basic punctuation)
    const sanitizedTitle = title.replace(/[^a-zA-Z0-9 \-_.]/g, '_').substring(0, 100)

    // Set response headers for MP3
    res.setHeader('Content-Type', 'audio/mpeg')
    res.setHeader('Content-Disposition', `inline; filename="${sanitizedTitle}.mp3"`)
    res.setHeader('X-Video-Title', encodeURIComponent(title))
    res.setHeader('X-Video-Author', encodeURIComponent(author))
    res.setHeader('Accept-Ranges', 'none')

    // Stream audio using yt-dlp and convert to MP3 with ffmpeg
    const ytdlp = spawn('yt-dlp', [
      '-f', 'bestaudio',
      '--no-playlist',
      '-o', '-',
      url
    ])

    const ffmpeg = spawn('ffmpeg', [
      '-i', 'pipe:0',           // Input from stdin
      '-f', 'mp3',              // Output format MP3
      '-ab', '192k',            // Audio bitrate
      '-ar', '44100',           // Sample rate
      '-ac', '2',               // Stereo
      '-vn',                    // No video
      'pipe:1'                  // Output to stdout
    ])

    // Pipe yt-dlp output to ffmpeg input
    ytdlp.stdout.pipe(ffmpeg.stdin)

    // Pipe ffmpeg output to response
    ffmpeg.stdout.pipe(res)

    // Error handling
    ytdlp.stderr.on('data', (data) => {
      console.error('yt-dlp stderr:', data.toString())
    })

    ffmpeg.stderr.on('data', (data) => {
      console.error('ffmpeg stderr:', data.toString())
    })

    ytdlp.on('error', (error) => {
      console.error('yt-dlp error:', error)
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to download audio' })
      }
    })

    ffmpeg.on('error', (error) => {
      console.error('ffmpeg error:', error)
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to convert audio' })
      }
    })

    // Clean up on client disconnect
    res.on('close', () => {
      ytdlp.kill()
      ffmpeg.kill()
    })

  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({
      error: 'Failed to extract audio from YouTube',
      details: error.message
    })
  }
})

// Get video info without downloading
app.get('/info', async (req, res) => {
  try {
    let { url } = req.query

    if (!url) {
      return res.status(400).json({ error: 'YouTube URL is required' })
    }

    // Clean the URL - remove playlist and radio parameters
    try {
      const urlObj = new URL(url)
      urlObj.searchParams.delete('list')
      urlObj.searchParams.delete('start_radio')
      urlObj.searchParams.delete('index')
      url = urlObj.toString()
    } catch (e) {
      // If URL parsing fails, use original
    }

    console.log('Fetching info for:', url)

    const info = await youtubedl(url, {
      dumpSingleJson: true,
      noCheckCertificates: true,
      noWarnings: true,
      skipDownload: true,
      noPlaylist: true,
      preferFreeFormats: true,
      addHeader: ['referer:youtube.com', 'user-agent:googlebot']
    })

    console.log('Info fetched successfully:', info.title)

    res.json({
      title: info.title,
      author: info.uploader || info.channel,
      duration: info.duration,
      thumbnail: info.thumbnail
    })
  } catch (error) {
    console.error('Error fetching info:', error)
    res.status(500).json({
      error: 'Failed to get video info',
      details: error.message
    })
  }
})

// Generate notes from YouTube URL using Madmom
app.get('/generate-notes', async (req, res) => {
  try {
    let { url, difficulty = 'medium' } = req.query

    if (!url) {
      return res.status(400).json({ error: 'YouTube URL is required' })
    }

    // Clean the URL
    try {
      const urlObj = new URL(url)
      urlObj.searchParams.delete('list')
      urlObj.searchParams.delete('start_radio')
      urlObj.searchParams.delete('index')
      url = urlObj.toString()
    } catch (e) {
      // If URL parsing fails, use original
    }

    console.log('Generating notes for:', url, 'difficulty:', difficulty)

    // Download audio to temporary file
    const tempFile = join(tmpdir(), `audio-${Date.now()}.wav`)

    console.log('Downloading audio to:', tempFile)

    // Use yt-dlp to download audio as WAV for Madmom processing
    await youtubedl(url, {
      extractAudio: true,
      audioFormat: 'wav',
      audioQuality: 0,
      output: tempFile,
      noPlaylist: true,
      noCheckCertificates: true,
      noWarnings: true,
      preferFreeFormats: true
    })

    console.log('Audio downloaded, running Madmom analysis...')

    // Run Python script to generate notes
    const python = spawn('python3', [
      join(process.cwd(), 'generate_notes.py'),
      tempFile,
      difficulty
    ])

    let output = ''
    let errorOutput = ''

    python.stdout.on('data', (data) => {
      output += data.toString()
    })

    python.stderr.on('data', (data) => {
      errorOutput += data.toString()
      console.error('Python stderr:', data.toString())
    })

    python.on('close', async (code) => {
      // Clean up temp file
      try {
        await unlink(tempFile)
      } catch (e) {
        console.error('Failed to delete temp file:', e)
      }

      if (code !== 0) {
        console.error('Python script failed:', errorOutput)
        return res.status(500).json({
          error: 'Failed to generate notes',
          details: errorOutput
        })
      }

      try {
        const result = JSON.parse(output)
        if (result.success) {
          console.log(`Generated ${result.count} notes`)
          res.json(result)
        } else {
          res.status(500).json({
            error: 'Note generation failed',
            details: result.error
          })
        }
      } catch (e) {
        console.error('Failed to parse Python output:', output)
        res.status(500).json({
          error: 'Failed to parse note generation output',
          details: e.message
        })
      }
    })

  } catch (error) {
    console.error('Error generating notes:', error)
    res.status(500).json({
      error: 'Failed to generate notes',
      details: error.message
    })
  }
})

app.listen(PORT, () => {
  console.log(`YouTube audio server running on http://localhost:${PORT}`)
  console.log(`Test it: http://localhost:${PORT}/health`)
})
