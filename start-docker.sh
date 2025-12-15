#!/bin/bash

set -e  # Exit on error

echo "🚀 Starting Opheleon Docker Development Environment"
echo ""

# ============================================
# 1. Clean up local processes on required ports
# ============================================
echo "🔍 Checking for local processes on required ports..."

# Kill local processes on ports (not Docker containers)
for port in 3002 5173 5433 6380; do
  if lsof -ti:$port >/dev/null 2>&1; then
    echo "   Killing local process on port $port..."
    lsof -ti:$port | xargs kill -9 2>/dev/null || true
  fi
done

echo "✅ Local ports cleared"
echo ""

# ============================================
# 2. Check Docker daemon
# ============================================
if ! docker info >/dev/null 2>&1; then
  echo "❌ Docker is not running. Please start Docker Desktop and try again."
  exit 1
fi

echo "✅ Docker daemon is running"
echo ""

# ============================================
# 3. Stop and remove only Opheleon containers
# ============================================
echo "🛑 Stopping Opheleon containers (if running)..."

# Get Opheleon container IDs
OPHELEON_CONTAINERS=$(docker ps -aq --filter "name=opheleon-" 2>/dev/null || true)

if [ -n "$OPHELEON_CONTAINERS" ]; then
  echo "   Found Opheleon containers, stopping..."
  docker stop $OPHELEON_CONTAINERS 2>/dev/null || true
  docker rm -f $OPHELEON_CONTAINERS 2>/dev/null || true
  echo "✅ Opheleon containers removed"
else
  echo "   No Opheleon containers found"
fi

echo ""

# ============================================
# 4. Ensure network and volumes exist
# ============================================
echo "🔧 Ensuring Docker network and volumes exist..."

# Create network if it doesn't exist
if ! docker network inspect opheleon-network >/dev/null 2>&1; then
  echo "   Creating opheleon-network..."
  docker network create opheleon-network
fi

# Create volumes if they don't exist
if ! docker volume inspect postgres-data >/dev/null 2>&1; then
  echo "   Creating postgres-data volume..."
  docker volume create postgres-data
fi

if ! docker volume inspect redis-data >/dev/null 2>&1; then
  echo "   Creating redis-data volume..."
  docker volume create redis-data
fi

echo "✅ Network and volumes ready"
echo ""

# ============================================
# 5. Start services with Docker Compose
# ============================================
echo "🔨 Starting services..."

# Use --no-build to avoid rebuilding unless needed
# Remove --build flag to make it faster and preserve existing images
docker-compose -f docker-compose.dev.yml up -d --remove-orphans

echo ""

# ============================================
# 6. Wait for database to be ready
# ============================================
echo "⏳ Waiting for database to be ready..."

MAX_TRIES=30
COUNT=0

while [ $COUNT -lt $MAX_TRIES ]; do
  if docker exec opheleon-database-dev pg_isready -U opheleon >/dev/null 2>&1; then
    echo "✅ Database is ready"
    break
  fi

  COUNT=$((COUNT + 1))
  if [ $COUNT -eq $MAX_TRIES ]; then
    echo "❌ Database failed to start after $MAX_TRIES attempts"
    echo "   Check logs: docker logs opheleon-database-dev"
    exit 1
  fi

  echo "   Waiting... ($COUNT/$MAX_TRIES)"
  sleep 2
done

echo ""

# ============================================
# 7. Run database migrations
# ============================================
echo "📊 Running database migrations..."

# Wait a bit more to ensure database is fully ready
sleep 2

# Run migrations using the backend container
if docker exec opheleon-backend-dev npm run migrate 2>&1 | grep -E "(✨|✅|❌|Running migration|completed)"; then
  echo ""
  echo "✅ Migrations completed"
else
  echo "⚠️  Migration output not available (container may still be starting)"
  echo "   You can run migrations manually later with: docker exec opheleon-backend-dev npm run migrate"
fi

echo ""

# ============================================
# 8. Wait for all services to be healthy
# ============================================
echo "⏳ Waiting for all services to be healthy..."
sleep 3

# ============================================
# 9. Display service status
# ============================================
echo ""
echo "📊 Service Status:"
echo ""
docker-compose -f docker-compose.dev.yml ps

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Opheleon development environment is ready!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🌐 Services:"
echo "   • Frontend:  http://localhost:5173"
echo "   • Backend:   http://localhost:3002"
echo "   • Database:  localhost:5433 (postgres)"
echo "   • Redis:     localhost:6380"
echo ""
echo "📝 Useful commands:"
echo "   • View logs:       docker-compose -f docker-compose.dev.yml logs -f"
echo "   • View backend:    docker-compose -f docker-compose.dev.yml logs -f backend"
echo "   • View database:   docker-compose -f docker-compose.dev.yml logs -f database"
echo "   • Run migrations:  docker exec opheleon-backend-dev npm run migrate"
echo "   • Stop services:   docker-compose -f docker-compose.dev.yml down"
echo "   • Rebuild:         docker-compose -f docker-compose.dev.yml up -d --build"
echo ""
