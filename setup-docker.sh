#!/bin/bash

################################################################################
# Opheleon Docker Setup Script (Native Docker Commands)
# Uses native docker commands to avoid Docker Compose metadata bugs
################################################################################

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NETWORK_NAME="opheleon_opheleon-network"
POSTGRES_VOLUME="opheleon_postgres-data"
REDIS_VOLUME="opheleon_redis-data"

echo -e "${BLUE}"
echo "╔════════════════════════════════════════════╗"
echo "║       Opheleon Docker Setup                ║"
echo "║   Using Native Docker Commands             ║"
echo "╚════════════════════════════════════════════╝"
echo -e "${NC}\n"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}Error: Docker is not running${NC}"
    echo "Please start Docker Desktop and try again"
    exit 1
fi

echo -e "${GREEN}✓ Docker is running${NC}\n"

# Parse command line arguments
CLEAN_SLATE=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --clean|-c)
            CLEAN_SLATE=true
            shift
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            echo "Usage: ./setup-docker.sh [--clean|-c]"
            echo "  --clean, -c   Clean slate mode (remove all volumes)"
            exit 1
            ;;
    esac
done

if [ "$CLEAN_SLATE" = true ]; then
    echo -e "${YELLOW}⚠  Clean slate mode: Will remove all volumes and data${NC}\n"
fi

# Step 1: Cleanup
echo -e "${YELLOW}Step 1: Cleaning up existing containers...${NC}"

# Stop and remove containers
echo "  Stopping containers..."
docker stop opheleon-database-dev opheleon-redis-dev opheleon-backend-dev opheleon-frontend-dev 2>/dev/null || true
docker rm -f opheleon-database-dev opheleon-redis-dev opheleon-backend-dev opheleon-frontend-dev 2>/dev/null || true

if [ "$CLEAN_SLATE" = true ]; then
    echo -e "${RED}  Removing volumes (all data will be lost)${NC}"
    docker volume rm -f $POSTGRES_VOLUME $REDIS_VOLUME 2>/dev/null || true
fi

echo -e "${GREEN}✓ Cleanup complete${NC}\n"

# Step 2: Create network and volumes
echo -e "${YELLOW}Step 2: Creating network and volumes...${NC}"

docker network create $NETWORK_NAME 2>/dev/null || echo "  Network already exists"
docker volume create $POSTGRES_VOLUME 2>/dev/null || echo "  Postgres volume already exists"
docker volume create $REDIS_VOLUME 2>/dev/null || echo "  Redis volume already exists"

echo -e "${GREEN}✓ Network and volumes ready${NC}\n"

# Step 3: Start PostgreSQL
echo -e "${YELLOW}Step 3: Starting PostgreSQL...${NC}"

docker run -d \
  --name opheleon-database-dev \
  --network $NETWORK_NAME \
  -p 5433:5432 \
  -v $POSTGRES_VOLUME:/var/lib/postgresql/data \
  -e POSTGRES_USER=opheleon \
  -e POSTGRES_PASSWORD=opheleon_dev_password \
  -e POSTGRES_DB=opheleon_dev \
  --restart unless-stopped \
  postgres:16-alpine

echo -e "${GREEN}✓ PostgreSQL container started${NC}\n"

# Step 4: Start Redis
echo -e "${YELLOW}Step 4: Starting Redis...${NC}"

docker run -d \
  --name opheleon-redis-dev \
  --network $NETWORK_NAME \
  -p 6380:6379 \
  -v $REDIS_VOLUME:/data \
  --restart unless-stopped \
  redis:7-alpine redis-server --appendonly yes

echo -e "${GREEN}✓ Redis container started${NC}\n"

# Step 5: Wait for services to be ready
echo -e "${YELLOW}Step 5: Waiting for services to be ready...${NC}"

# Wait for PostgreSQL
echo -n "  Waiting for PostgreSQL... "
MAX_RETRIES=30
RETRY_COUNT=0
until docker exec opheleon-database-dev pg_isready -U opheleon -d opheleon_dev > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}✗ Timeout${NC}"
        echo "PostgreSQL failed to start. Check logs with: docker logs opheleon-database-dev"
        exit 1
    fi
    sleep 1
done
echo -e "${GREEN}✓${NC}"

# Wait for Redis
echo -n "  Waiting for Redis... "
RETRY_COUNT=0
until docker exec opheleon-redis-dev redis-cli ping > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}✗ Timeout${NC}"
        echo "Redis failed to start. Check logs with: docker logs opheleon-redis-dev"
        exit 1
    fi
    sleep 1
done
echo -e "${GREEN}✓${NC}\n"

# Step 6: Build backend image
echo -e "${YELLOW}Step 6: Building backend image...${NC}"

cd "$SCRIPT_DIR"
docker build -t opheleon-backend:latest -f server/Dockerfile.dev ./server

echo -e "${GREEN}✓ Backend image built${NC}\n"

# Step 7: Start backend
echo -e "${YELLOW}Step 7: Starting backend...${NC}"

docker run -d \
  --name opheleon-backend-dev \
  --network $NETWORK_NAME \
  -p 3002:3002 \
  -v "$SCRIPT_DIR/server:/app" \
  -v /app/node_modules \
  -e NODE_ENV=development \
  -e DATABASE_URL=postgresql://opheleon:opheleon_dev_password@opheleon-database-dev:5432/opheleon_dev \
  -e REDIS_URL=redis://opheleon-redis-dev:6379 \
  --restart unless-stopped \
  opheleon-backend:latest

echo -e "${GREEN}✓ Backend container started${NC}\n"

# Step 8: Build frontend image
echo -e "${YELLOW}Step 8: Building frontend image...${NC}"

docker build -t opheleon-frontend:latest -f Dockerfile.dev .

echo -e "${GREEN}✓ Frontend image built${NC}\n"

# Step 9: Start frontend
echo -e "${YELLOW}Step 9: Starting frontend...${NC}"

docker run -d \
  --name opheleon-frontend-dev \
  --network $NETWORK_NAME \
  -p 5173:5173 \
  -v "$SCRIPT_DIR:/app" \
  -v /app/node_modules \
  -e NODE_ENV=development \
  -e CHOKIDAR_USEPOLLING=true \
  --restart unless-stopped \
  opheleon-frontend:latest

echo -e "${GREEN}✓ Frontend container started${NC}\n"

# Step 10: Run migrations
echo -e "${YELLOW}Step 10: Running database migrations...${NC}"

sleep 2  # Give backend time to start
docker exec opheleon-backend-dev npm run migrate 2>&1 || echo -e "${YELLOW}  Note: Migrations may have already been applied${NC}"

echo -e "${GREEN}✓ Migrations complete${NC}\n"

# Final status
echo -e "${BLUE}"
echo "╔════════════════════════════════════════════╗"
echo "║          Setup Complete! ✓                 ║"
echo "╚════════════════════════════════════════════╝"
echo -e "${NC}\n"

echo -e "${GREEN}All services are running:${NC}"
echo "  ✓ PostgreSQL (port 5433)"
echo "  ✓ Redis (port 6380)"
echo "  ✓ Backend (port 3002)"
echo "  ✓ Frontend (port 5173)"
echo ""

echo -e "${CYAN}Access your application:${NC}"
echo "  Frontend: ${GREEN}http://localhost:5173${NC}"
echo "  Backend:  ${GREEN}http://localhost:3002${NC}"
echo ""

echo -e "${CYAN}Useful commands:${NC}"
echo "  View logs:     ${YELLOW}docker logs -f opheleon-backend-dev${NC}"
echo "  Stop all:      ${YELLOW}docker stop opheleon-database-dev opheleon-redis-dev opheleon-backend-dev opheleon-frontend-dev${NC}"
echo "  Restart:       ${YELLOW}./setup-docker.sh${NC}"
echo "  Clean slate:   ${YELLOW}./setup-docker.sh --clean${NC}"
echo ""
