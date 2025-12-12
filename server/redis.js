import { createClient } from 'redis'

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6380'

let redisClient = null
let isConnected = false

async function connectRedis() {
  if (redisClient && isConnected) {
    return redisClient
  }

  try {
    redisClient = createClient({
      url: REDIS_URL,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            console.error('Redis: Too many reconnection attempts, giving up')
            return new Error('Too many retries')
          }
          // Exponential backoff: 2^retries * 100ms
          return Math.min(retries * 100, 3000)
        }
      }
    })

    redisClient.on('error', (err) => {
      console.error('Redis Client Error:', err)
      isConnected = false
    })

    redisClient.on('connect', () => {
      console.log('✓ Redis connected')
      isConnected = true
    })

    redisClient.on('disconnect', () => {
      console.log('Redis disconnected')
      isConnected = false
    })

    await redisClient.connect()
    return redisClient
  } catch (error) {
    console.error('Failed to connect to Redis:', error)
    isConnected = false
    throw error
  }
}

async function getCache(key) {
  try {
    if (!redisClient || !isConnected) {
      await connectRedis()
    }
    const data = await redisClient.get(key)
    return data ? JSON.parse(data) : null
  } catch (error) {
    console.error('Redis GET error:', error)
    return null
  }
}

async function setCache(key, value, expirationInSeconds = 3600) {
  try {
    if (!redisClient || !isConnected) {
      await connectRedis()
    }
    await redisClient.setEx(key, expirationInSeconds, JSON.stringify(value))
    return true
  } catch (error) {
    console.error('Redis SET error:', error)
    return false
  }
}

async function deleteCache(key) {
  try {
    if (!redisClient || !isConnected) {
      await connectRedis()
    }
    await redisClient.del(key)
    return true
  } catch (error) {
    console.error('Redis DEL error:', error)
    return false
  }
}

async function disconnectRedis() {
  try {
    if (redisClient && isConnected) {
      await redisClient.quit()
      console.log('Redis disconnected gracefully')
      isConnected = false
    }
  } catch (error) {
    console.error('Error disconnecting Redis:', error)
  }
}

// Initialize connection on module load
connectRedis().catch(err => {
  console.error('Failed to initialize Redis connection:', err)
})

// Graceful shutdown
process.on('SIGINT', async () => {
  await disconnectRedis()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  await disconnectRedis()
  process.exit(0)
})

export { getCache, setCache, deleteCache, connectRedis, disconnectRedis }
