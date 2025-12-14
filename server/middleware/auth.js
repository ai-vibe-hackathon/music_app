import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-change-this-in-production'

/**
 * Optional authentication middleware
 * Attempts to authenticate the user but doesn't reject if no auth is provided
 * This allows routes to work for both authenticated and unauthenticated users
 */
export const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // No auth provided - continue without user
    req.user = null
    return next()
  }

  const token = authHeader.substring(7)

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    // Map userId to id for consistency with database queries
    req.user = {
      id: decoded.userId,
      username: decoded.username
    }
    next()
  } catch (error) {
    // Invalid token - continue without user
    req.user = null
    next()
  }
}

/**
 * Required authentication middleware
 * Rejects requests that don't have valid authentication
 */
export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  const token = authHeader.substring(7)

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    // Map userId to id for consistency with database queries
    req.user = {
      id: decoded.userId,
      username: decoded.username
    }
    next()
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}
