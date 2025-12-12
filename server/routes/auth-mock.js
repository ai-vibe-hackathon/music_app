import express from 'express'

const router = express.Router()

// Mock database - same users as the real auth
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

// Simple token storage (in-memory, not secure - for development only)
const tokens = new Map()

function generateMockToken(userId) {
  // Simple base64-encoded token for development
  const token = Buffer.from(`${userId}-${Date.now()}`).toString('base64')
  tokens.set(token, { userId, expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000) }) // 7 days
  return token
}

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { username } = req.body

    if (!username) {
      return res.status(400).json({ error: 'Username is required' })
    }

    // Find user by username (case-insensitive)
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase())

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Generate mock token
    const token = generateMockToken(user.id)

    console.log(`✓ User logged in: ${user.username} (mock auth)`)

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
    const tokenData = tokens.get(token)

    if (!tokenData) {
      return res.status(401).json({ error: 'Invalid token' })
    }

    if (tokenData.expiresAt < Date.now()) {
      tokens.delete(token)
      return res.status(401).json({ error: 'Token expired' })
    }

    // Find user
    const user = users.find(u => u.id === tokenData.userId)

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
    console.error('Verify error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Middleware to protect routes (simplified without JWT)
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.substring(7)
  const tokenData = tokens.get(token)

  if (!tokenData) {
    return res.status(401).json({ error: 'Invalid token' })
  }

  if (tokenData.expiresAt < Date.now()) {
    tokens.delete(token)
    return res.status(401).json({ error: 'Token expired' })
  }

  req.user = { userId: tokenData.userId }
  next()
}

console.log('✓ Mock auth routes loaded (without JWT)')

export default router
