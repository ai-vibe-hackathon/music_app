# Opheleon Docker Setup Guide

All dependencies (yt-dlp, ffmpeg, Python, madmom) are containerized - no local installation required.

## Quick Start (Recommended)

Due to a Docker Compose metadata caching bug with ghost containers, use native Docker commands:

```bash
# 1. Create network if it doesn't exist
docker network create opheleon_opheleon-network 2>/dev/null || true

# 2. Create volumes if they don't exist
docker volume create opheleon_postgres-data 2>/dev/null || true
docker volume create opheleon_redis-data 2>/dev/null || true

# 3. Start PostgreSQL
docker run -d \
  --name opheleon-database-dev \
  --network opheleon_opheleon-network \
  -p 5433:5432 \
  -v opheleon_postgres-data:/var/lib/postgresql/data \
  -e POSTGRES_USER=opheleon \
  -e POSTGRES_PASSWORD=opheleon_dev_password \
  -e POSTGRES_DB=opheleon_dev \
  --restart unless-stopped \
  postgres:16-alpine

# 4. Start Redis
docker run -d \
  --name opheleon-redis-dev \
  --network opheleon_opheleon-network \
  -p 6380:6379 \
  -v opheleon_redis-data:/data \
  --restart unless-stopped \
  redis:7-alpine redis-server --appendonly yes

# 5. Build and start backend (wait for DB/Redis to be ready first)
sleep 5
docker build -t opheleon-backend:latest -f server/Dockerfile.dev ./server
docker run -d \
  --name opheleon-backend-dev \
  --network opheleon_opheleon-network \
  -p 3002:3002 \
  -v "$(pwd)/server:/app" \
  -v /app/node_modules \
  -e NODE_ENV=development \
  -e DATABASE_URL=postgresql://opheleon:opheleon_dev_password@opheleon-database-dev:5432/opheleon_dev \
  -e REDIS_URL=redis://opheleon-redis-dev:6379 \
  --restart unless-stopped \
  opheleon-backend:latest

# 6. Build and start frontend
docker build -t opheleon-frontend:latest -f Dockerfile.dev .
docker run -d \
  --name opheleon-frontend-dev \
  --network opheleon_opheleon-network \
  -p 5173:5173 \
  -v "$(pwd):/app" \
  -v /app/node_modules \
  -e NODE_ENV=development \
  -e CHOKIDAR_USEPOLLING=true \
  --restart unless-stopped \
  opheleon-frontend:latest
```

### Alternative: Using docker-compose (may hit ghost container bug)

```bash
# Complete cleanup first
docker-compose -f docker-compose.dev.yml down --remove-orphans
docker rm -f $(docker ps -aq) 2>/dev/null || true

# Build and start
docker-compose -f docker-compose.dev.yml build
docker-compose -f docker-compose.dev.yml up -d database redis
docker-compose -f docker-compose.dev.yml up -d backend frontend
```

## Access URLs

- **Frontend** (with hot reload): http://localhost:5173
- **Backend API**: http://localhost:3002
- **Database**: localhost:5433
- **Redis**: localhost:6380

## Troubleshooting

### Orphan Container Errors

If you see "No such container: 6370d4f137cb" or similar errors:

```bash
# Complete cleanup
docker-compose -f docker-compose.dev.yml down -v --remove-orphans
docker rm -f $(docker ps -aq) 2>/dev/null || true
docker system prune -f

# Then restart with manual commands above
```

### Check Running Containers

```bash
docker ps
```

You should see:
- `opheleon-database-dev` (Port 5433)
- `opheleon-redis-dev` (Port 6380)
- `opheleon-backend-dev` (Port 3002)
- `opheleon-frontend-dev` (Port 5173)

### View Logs

```bash
# All services
docker-compose -f docker-compose.dev.yml logs -f

# Specific service
docker-compose -f docker-compose.dev.yml logs -f backend
docker-compose -f docker-compose.dev.yml logs -f frontend
```

### Manual Container Start (if needed)

```bash
docker start opheleon-database-dev opheleon-redis-dev opheleon-backend-dev opheleon-frontend-dev
```

## What's Included in the Backend Container

- **yt-dlp**: YouTube audio extraction
- **ffmpeg**: Audio processing
- **Python 3** with **madmom**: Beat detection
- **Node.js 20**: Backend runtime

No local installation required!
