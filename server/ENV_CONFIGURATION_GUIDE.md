# Environment Variables Configuration Guide

This guide explains how to configure environment variables for different deployment scenarios.

## 📁 Available Environment Files

### `.env` - Docker Development (Default)
**Use when**: Running server locally but connecting to Docker PostgreSQL & Redis
```bash
DATABASE_URL=postgresql://opheleon:opheleon_dev_password@localhost:5433/opheleon_dev
REDIS_URL=redis://localhost:6380
```

### `.env.local` - Local Development
**Use when**: Running everything locally (local PostgreSQL & Redis)
```bash
DATABASE_URL=postgresql://opheleon_user:opheleon_password@localhost:5432/opheleon
REDIS_URL=redis://localhost:6379
```

### `.env.docker` - Docker Container
**Use when**: Backend runs INSIDE Docker container
```bash
DATABASE_URL=postgresql://opheleon:opheleon_dev_password@postgres:5432/opheleon_dev
REDIS_URL=redis://redis:6379
```

### `.env.example` - Template
Reference template showing all available environment variables

## 🔄 Switching Between Configurations

### Method 1: Copy the appropriate .env file

**For Docker development:**
```bash
# Already set up - .env is configured for Docker
# No action needed
```

**For local development:**
```bash
cp .env.local .env
```

**For Docker container:**
```bash
cp .env.docker .env
```

### Method 2: Use environment-specific variables

Add this to your package.json scripts:
```json
{
  "scripts": {
    "dev": "node server.js",
    "dev:local": "cp .env.local .env && node server.js",
    "dev:docker": "cp .env .env && node server.js"
  }
}
```

### Method 3: Export DATABASE_URL directly

```bash
# For Docker database
export DATABASE_URL="postgresql://opheleon:opheleon_dev_password@localhost:5433/opheleon_dev"

# For local database
export DATABASE_URL="postgresql://opheleon_user:opheleon_password@localhost:5432/opheleon"
```

## 🗄️ Database Connection Strings

### Docker PostgreSQL (Port 5433)
```
postgresql://opheleon:opheleon_dev_password@localhost:5433/opheleon_dev
```
- **When to use**: Server running locally, database in Docker
- **Container**: opheleon-database-dev
- **Users**: RhythmMaster, ProGamer2025, LegendaryUser

### Local PostgreSQL (Port 5432)
```
postgresql://opheleon_user:opheleon_password@localhost:5432/opheleon
```
- **When to use**: Everything running locally (no Docker)
- **Users**: RhythmMaster, ProGamer2025, LegendaryUser

### Docker Network (From Container)
```
postgresql://opheleon:opheleon_dev_password@postgres:5432/opheleon_dev
```
- **When to use**: Backend running inside Docker container
- **Uses service name**: `postgres` instead of `localhost`

## 🔴 Redis Connection Strings

### Docker Redis (Port 6380)
```
redis://localhost:6380
```

### Local Redis (Port 6379)
```
redis://localhost:6379
```

### Docker Network (From Container)
```
redis://redis:6379
```

## 🧪 Testing Your Configuration

### Test Database Connection
```bash
# For Docker database
psql "postgresql://opheleon:opheleon_dev_password@localhost:5433/opheleon_dev" -c "SELECT username FROM users;"

# For local database
psql "postgresql://opheleon_user:opheleon_password@localhost:5432/opheleon" -c "SELECT username FROM users;"
```

### Test Redis Connection
```bash
# For Docker Redis
redis-cli -p 6380 ping

# For local Redis
redis-cli -p 6379 ping
```

### Test from Server
```bash
cd server
node -e "import('./db.js').then(() => console.log('Database connected!'))"
```

## ⚙️ Key Environment Variables

### Required
- `DATABASE_URL` - PostgreSQL connection string
- `PORT` - Server port (default: 3002)
- `NODE_ENV` - Environment (development/production)

### Optional
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - Secret for JWT tokens
- `CORS_ORIGIN` - Allowed CORS origins
- `LOG_LEVEL` - Logging level (debug/info/warn/error)

## 🚨 Common Issues

### "Cannot connect to database"
- Check if PostgreSQL container is running: `docker ps | grep postgres`
- Verify port is correct (5433 for Docker, 5432 for local)
- Check DATABASE_URL in .env matches your setup

### "Connection refused on port 5433"
- Start Docker containers: `docker-compose up -d database`
- Or use local database: `cp .env.local .env`

### "Role does not exist"
- For Docker: Use `opheleon` user
- For Local: Use `opheleon_user` user

## 📝 Production Considerations

For production deployment:
1. Never commit `.env` file with real secrets
2. Use strong passwords (not the dev defaults)
3. Set `NODE_ENV=production`
4. Use environment variables from your hosting platform
5. Enable SSL for database connections

## 🎯 Quick Start Guide

**Current Setup (Docker Development):**
```bash
# 1. Ensure Docker containers are running
docker ps | grep opheleon-database-dev

# 2. Database already configured in .env
cat .env | grep DATABASE_URL
# Should show: postgresql://opheleon:opheleon_dev_password@localhost:5433/opheleon_dev

# 3. Start server
cd server
npm run dev
```

**Switch to Local PostgreSQL:**
```bash
# 1. Stop using Docker, use local PostgreSQL
cp .env.local .env

# 2. Verify local database exists
psql -U opheleon_user -d opheleon -c "\dt"

# 3. Start server
cd server
npm run dev
```
