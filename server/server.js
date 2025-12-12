import express from 'express'
import cors from 'cors'
// Use mock auth until jsonwebtoken is installed
import authRoutes from './routes/auth-mock.js'
// Use mock routes until pg package is installed
import userRoutes from './routes/users-mock.js'
import homeRoutes from './routes/home-mock.js'
import playlistsRoutes from './routes/playlists-mock.js'
import songsRoutes from './routes/songs-mock.js'
// Use YouTube routes (mock mode due to network restrictions)
import youtubeRoutes from './routes/youtube.js'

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

// Serve static files from public directory
app.use('/static', express.static('public'))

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

// YouTube routes (for rhythm game features)
app.use('/', youtubeRoutes)

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running with YouTube features enabled' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  console.log(`Test it: http://localhost:${PORT}/health`)
  console.log('YouTube features enabled for rhythm games')
})
