# Opheleon Server Configuration

This document explains how to configure the Opheleon backend server using environment variables.

## Quick Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **The `.env` file is already created with default values** for local development with the database and Redis services.

3. **Start the database services** (if not already running):
   ```bash
   cd ../database
   ./setup.sh
   ```

4. **Start the server:**
   ```bash
   npm run dev
   ```

## Environment Variables

All configuration is managed through the `.env` file. The file has been pre-configured with default values for local development.

### Key Configurations

#### Database (PostgreSQL)
```bash
DATABASE_URL=postgresql://opheleon_user:opheleon_password@localhost:5432/opheleon
```

#### Redis Cache
```bash
REDIS_URL=redis://localhost:6379
```

#### Server
```bash
PORT=3002
NODE_ENV=development
```

## Using Configuration in Your Code

Import the config module:

```javascript
import config from './config.js'

// Access configuration values
console.log(config.server.port)          // 3002
console.log(config.database.url)         // postgresql://...
console.log(config.redis.url)            // redis://...
console.log(config.features.redisCache)  // true
```

### Configuration Structure

```javascript
config = {
  server: {
    port: 3002,
    nodeEnv: 'development',
    isDevelopment: true,
    isProduction: false
  },
  database: {
    url: 'postgresql://...',
    host: 'localhost',
    port: 5432,
    name: 'opheleon',
    user: 'opheleon_user',
    password: 'opheleon_password',
    pool: { min: 2, max: 10, idleTimeout: 30000 }
  },
  redis: {
    url: 'redis://localhost:6379',
    host: 'localhost',
    port: 6379,
    ttl: {
      userProfile: 3600,
      favorites: 1800,
      leaderboard: 300,
      playlist: 86400
    }
  },
  features: {
    youtubeDownload: true,
    audioUpload: true,
    beatDetection: true,
    leaderboard: true,
    redisCache: true
  }
  // ... more configuration
}
```

## Docker Configuration

When running the backend in a Docker container (alongside the database services), update these values in `.env`:

```bash
# Change from localhost to container names
DB_HOST=postgres
REDIS_HOST=redis
```

Or uncomment the Docker section at the bottom of `.env`.

## Production Configuration

Before deploying to production:

1. **Change secrets:**
   ```bash
   SESSION_SECRET=<generate-random-secure-string>
   JWT_SECRET=<generate-random-secure-string>
   ```

2. **Set NODE_ENV:**
   ```bash
   NODE_ENV=production
   ```

3. **Update database/Redis URLs** to production values

4. **Review CORS origins:**
   ```bash
   CORS_ORIGIN=https://your-production-domain.com
   ```

## Feature Flags

Enable or disable features without code changes:

```bash
ENABLE_YOUTUBE_DOWNLOAD=true
ENABLE_AUDIO_UPLOAD=true
ENABLE_BEAT_DETECTION=true
ENABLE_LEADERBOARD=true
ENABLE_REDIS_CACHE=true
```

## Cache TTL Settings

Configure how long data stays cached in Redis (in seconds):

```bash
REDIS_TTL_USER_PROFILE=3600     # 1 hour
REDIS_TTL_FAVORITES=1800        # 30 minutes
REDIS_TTL_LEADERBOARD=300       # 5 minutes
REDIS_TTL_PLAYLIST=86400        # 24 hours
```

## Troubleshooting

### Can't connect to database

Check if PostgreSQL is running:
```bash
docker ps | grep postgres
```

Verify connection string in `.env` matches your database setup.

### Can't connect to Redis

Check if Redis is running:
```bash
docker ps | grep redis
```

Verify `REDIS_URL` or `REDIS_HOST` in `.env`.

### Configuration errors on startup

The server validates configuration on startup. Check the error messages:
- Missing required variables
- Invalid values
- Production-specific requirements (secrets)

### Port already in use

Change the port in `.env`:
```bash
PORT=3003  # or any available port
```

## Security Notes

- **Never commit `.env`** to version control (already in `.gitignore`)
- `.env.example` is the template (safe to commit)
- In production, use environment variables from your hosting provider
- Generate strong random secrets for production

## Next Steps

1. Install PostgreSQL and Redis client libraries:
   ```bash
   npm install pg redis ioredis
   ```

2. Create database and cache modules to use the configuration

3. Build API endpoints that query PostgreSQL and cache in Redis

4. Test with the 10 pre-populated test users
