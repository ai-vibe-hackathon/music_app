/**
 * Environment Configuration Loader for Opheleon Server
 *
 * Usage:
 *   import config from './config.js'
 *
 *   console.log(config.server.port)
 *   console.log(config.database.url)
 *   console.log(config.redis.url)
 */

import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

// Load .env file
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
dotenv.config({ path: join(__dirname, '.env') })

/**
 * Get environment variable with optional default value
 */
const getEnv = (key, defaultValue = '') => {
  return process.env[key] || defaultValue
}

/**
 * Get environment variable as boolean
 */
const getEnvBool = (key, defaultValue = false) => {
  const value = process.env[key]
  if (value === undefined) return defaultValue
  return value === 'true' || value === '1'
}

/**
 * Get environment variable as number
 */
const getEnvNumber = (key, defaultValue = 0) => {
  const value = process.env[key]
  if (value === undefined) return defaultValue
  const num = parseInt(value, 10)
  return isNaN(num) ? defaultValue : num
}

/**
 * Application configuration
 */
const config = {
  // Server configuration
  server: {
    port: getEnvNumber('PORT', 3002),
    nodeEnv: getEnv('NODE_ENV', 'development'),
    isDevelopment: getEnv('NODE_ENV', 'development') === 'development',
    isProduction: getEnv('NODE_ENV', 'development') === 'production',
  },

  // Database configuration
  database: {
    url: getEnv('DATABASE_URL', 'postgresql://opheleon_user:opheleon_password@localhost:5432/opheleon'),
    host: getEnv('DB_HOST', 'localhost'),
    port: getEnvNumber('DB_PORT', 5432),
    name: getEnv('DB_NAME', 'opheleon'),
    user: getEnv('DB_USER', 'opheleon_user'),
    password: getEnv('DB_PASSWORD', 'opheleon_password'),
    pool: {
      min: getEnvNumber('DB_POOL_MIN', 2),
      max: getEnvNumber('DB_POOL_MAX', 10),
      idleTimeout: getEnvNumber('DB_POOL_IDLE_TIMEOUT', 30000),
    },
  },

  // Redis configuration
  redis: {
    url: getEnv('REDIS_URL', 'redis://localhost:6379'),
    host: getEnv('REDIS_HOST', 'localhost'),
    port: getEnvNumber('REDIS_PORT', 6379),
    password: getEnv('REDIS_PASSWORD', ''),
    db: getEnvNumber('REDIS_DB', 0),
    ttl: {
      userProfile: getEnvNumber('REDIS_TTL_USER_PROFILE', 3600),
      favorites: getEnvNumber('REDIS_TTL_FAVORITES', 1800),
      leaderboard: getEnvNumber('REDIS_TTL_LEADERBOARD', 300),
      playlist: getEnvNumber('REDIS_TTL_PLAYLIST', 86400),
    },
  },

  // CORS configuration
  cors: {
    origin: getEnv('CORS_ORIGIN', 'http://localhost:5173').split(','),
  },

  // YouTube download configuration
  youtube: {
    dlPath: getEnv('YOUTUBE_DL_PATH', 'youtube-dl'),
    ffmpegPath: getEnv('FFMPEG_PATH', 'ffmpeg'),
  },

  // Audio processing configuration
  audio: {
    tempDir: getEnv('AUDIO_TEMP_DIR', '/tmp/opheleon'),
    maxDuration: getEnvNumber('AUDIO_MAX_DURATION', 600),
    format: getEnv('AUDIO_FORMAT', 'mp3'),
    quality: getEnv('AUDIO_QUALITY', '192k'),
    maxFileSize: getEnvNumber('MAX_FILE_SIZE', 52428800),
    allowedFormats: getEnv('ALLOWED_AUDIO_FORMATS', 'mp3,wav,ogg,m4a').split(','),
  },

  // Beat detection configuration
  beatDetection: {
    pythonPath: getEnv('PYTHON_PATH', 'python3'),
    madmomScriptPath: getEnv('MADMOM_SCRIPT_PATH', './generate_notes.py'),
  },

  // Session & authentication configuration
  auth: {
    sessionSecret: getEnv('SESSION_SECRET', 'your-secret-key-change-this-in-production'),
    jwtSecret: getEnv('JWT_SECRET', 'your-jwt-secret-change-this-in-production'),
    jwtExpiration: getEnv('JWT_EXPIRATION', '7d'),
  },

  // Logging configuration
  logging: {
    level: getEnv('LOG_LEVEL', 'info'),
    format: getEnv('LOG_FORMAT', 'json'),
  },

  // Rate limiting configuration
  rateLimit: {
    windowMs: getEnvNumber('RATE_LIMIT_WINDOW_MS', 900000),
    maxRequests: getEnvNumber('RATE_LIMIT_MAX_REQUESTS', 100),
  },

  // Feature flags
  features: {
    youtubeDownload: getEnvBool('ENABLE_YOUTUBE_DOWNLOAD', true),
    audioUpload: getEnvBool('ENABLE_AUDIO_UPLOAD', true),
    beatDetection: getEnvBool('ENABLE_BEAT_DETECTION', true),
    leaderboard: getEnvBool('ENABLE_LEADERBOARD', true),
    redisCache: getEnvBool('ENABLE_REDIS_CACHE', true),
  },
}

// Validate required configuration
const validateConfig = () => {
  const errors = []

  // Check database configuration
  if (!config.database.url && (!config.database.host || !config.database.name)) {
    errors.push('Database configuration is incomplete (missing DATABASE_URL or DB_HOST/DB_NAME)')
  }

  // Check Redis configuration (only if enabled)
  if (config.features.redisCache && !config.redis.url && !config.redis.host) {
    errors.push('Redis configuration is incomplete (missing REDIS_URL or REDIS_HOST)')
  }

  // Check secrets in production
  if (config.server.isProduction) {
    if (config.auth.sessionSecret.includes('change-this')) {
      errors.push('SESSION_SECRET must be changed in production')
    }
    if (config.auth.jwtSecret.includes('change-this')) {
      errors.push('JWT_SECRET must be changed in production')
    }
  }

  if (errors.length > 0) {
    console.error('Configuration errors:')
    errors.forEach(error => console.error(`  - ${error}`))
    if (config.server.isProduction) {
      throw new Error('Invalid configuration. Please check your .env file.')
    } else {
      console.warn('Warning: Running with incomplete configuration')
    }
  }
}

// Run validation
validateConfig()

// Log configuration on startup (hide sensitive data)
if (config.server.isDevelopment) {
  console.log('Configuration loaded:')
  console.log(`  Server: ${config.server.port} (${config.server.nodeEnv})`)
  console.log(`  Database: ${config.database.host}:${config.database.port}/${config.database.name}`)
  console.log(`  Redis: ${config.redis.host}:${config.redis.port}`)
  console.log(`  Features:`, config.features)
}

export default config
