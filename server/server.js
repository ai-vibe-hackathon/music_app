import express from 'express'
import cors from 'cors'
// Use real database routes with PostgreSQL
import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import homeRoutes from './routes/home.js'
import playlistsRoutes from './routes/playlists.js'
import songsRoutes from './routes/songs.js'
import artistsRoutes from './routes/artists.js'
import mashupRoutes from './routes/mashup.js'
import displayedRewardsRoutes from './routes/displayedRewards.js'
import eventsRoutes from './routes/events.js'
import rhythmNotesRoutes from './routes/rhythm-notes.js'
import listeningRoutes from './routes/listening.js'
// Use real YouTube routes with play-dl for streaming actual videos
import youtubeRoutes from './routes/youtube-real.js'
// Authentication middleware
import { optionalAuth } from './middleware/auth.js'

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
app.use(express.urlencoded({ extended: true }))

// Apply optional authentication middleware globally
// This allows routes to access req.user if a valid token is provided
app.use(optionalAuth)

// Serve static files from public directory
app.use('/static', express.static('public'))

// Serve uploaded audio files
app.use('/uploads', express.static('uploads'))

// Auth routes
app.use('/api/auth', authRoutes)

// User routes
app.use('/api/users', userRoutes)

// Home page routes
app.use('/api/home', homeRoutes)

// Playlists routes
app.use('/api/playlists', playlistsRoutes)

// Songs routes
app.use('/api/songs', songsRoutes)

// Artists routes
app.use('/api/artists', artistsRoutes)

// Mashup routes
app.use('/api/mashup', mashupRoutes)

// Displayed rewards routes
app.use('/api/displayed-rewards', displayedRewardsRoutes)

// Events routes
app.use('/api/events', eventsRoutes)

// Rhythm notes routes (for saving/loading note maps)
app.use('/api/rhythm-notes', rhythmNotesRoutes)

// Listening session routes (for tracking song playback)
app.use('/api/listening', listeningRoutes)

// YouTube routes (for rhythm game features)
app.use('/', youtubeRoutes)

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running with PostgreSQL database connected' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  console.log(`Test it: http://localhost:${PORT}/health`)
  console.log('PostgreSQL database connected')
})
