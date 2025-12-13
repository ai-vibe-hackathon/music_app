import express from 'express'
import jwt from 'jsonwebtoken'

const router = express.Router()

// Mock database for now - in production, this would query PostgreSQL
const users = [
  { id: '550e8400-e29b-41d4-a716-446655440001', username: 'RhythmMaster', email: 'rhythmmaster@test.com' },
  { id: '550e8400-e29b-41d4-a716-446655440002', username: 'DinoRunner', email: 'dinorunner@test.com' },
  { id: '550e8400-e29b-41d4-a716-446655440003', username: 'MusicLover99', email: 'musiclover@test.com' },
  { id: '550e8400-e29b-41d4-a716-446655440004', username: 'BeatSeeker', email: 'beatseeker@test.com' },
  { id: '550e8400-e29b-41d4-a716-446655440005', username: 'GrooveKing', email: 'grooveking@test.com' },
  { id: '550e8400-e29b-41d4-a716-446655440006', username: 'CasualPlayer', email: 'casualplayer@test.com' },
  { id: '550e8400-e29b-41d4-a716-446655440007', username: 'ProGamer2025', email: 'progamer@test.com' },
  { id: '550e8400-e29b-41d4-a716-446655440008', username: 'ChillVibes', email: 'chillvibes@test.com' },
  { id: '550e8400-e29b-41d4-a716-446655440009', username: 'NewbieBeat', email: 'newbiebeat@test.com' },
  { id: '550e8400-e29b-41d4-a716-446655440010', username: 'LegendaryUser', email: 'legendary@test.com' }
]

// JWT secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-change-this-in-production'

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { username, email } = req.body

    if (!username && !email) {
      return res.status(400).json({ error: 'Username or email is required' })
    }

    // Find user by username or email (case-insensitive)
    const user = users.find(u =>
      (username && u.username.toLowerCase() === username.toLowerCase()) ||
      (email && u.email.toLowerCase() === email.toLowerCase())
    )

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    // Return user data and token
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Verify token endpoint
router.get('/verify', (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' })
    }

    const token = authHeader.substring(7)

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET)

    // Find user
    const user = users.find(u => u.id === decoded.userId)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    })
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' })
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' })
    }
    console.error('Verify error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Middleware to protect routes
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.substring(7)

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded
    next()
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

export default router
