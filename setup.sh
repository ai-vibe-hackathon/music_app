#!/bin/bash

################################################################################
# Opheleon Complete Setup Script (Idempotent)
# This script sets up the entire Opheleon application stack
# Can be run multiple times safely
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
MIGRATIONS_DIR="$SCRIPT_DIR/server/migrations"

echo -e "${BLUE}"
echo "╔════════════════════════════════════════════╗"
echo "║       Opheleon Complete Setup              ║"
echo "║   Database + Cache + Backend + Frontend    ║"
echo "╔════════════════════════════════════════════╗"
echo -e "${NC}"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}Error: Docker is not running${NC}"
    echo "Please start Docker Desktop and try again"
    exit 1
fi

echo -e "${GREEN}✓ Docker is running${NC}\n"

# Navigate to project root
cd "$SCRIPT_DIR"

# Detect docker-compose command
if docker compose version > /dev/null 2>&1; then
    COMPOSE_CMD="docker compose"
else
    COMPOSE_CMD="docker-compose"
fi

# Parse command line arguments
CLEAN_SLATE=false
DEV_MODE=true
COMPOSE_FILE="docker-compose.dev.yml"

while [[ $# -gt 0 ]]; do
    case $1 in
        --clean|-c)
            CLEAN_SLATE=true
            shift
            ;;
        --prod|-p)
            DEV_MODE=false
            COMPOSE_FILE="docker-compose.yml"
            shift
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            echo "Usage: ./setup.sh [--clean|-c] [--prod|-p]"
            echo "  --clean, -c   Clean slate mode (remove all volumes)"
            echo "  --prod, -p    Production mode (default: development with hot reload)"
            exit 1
            ;;
    esac
done

if [ "$CLEAN_SLATE" = true ]; then
    echo -e "${YELLOW}⚠  Clean slate mode: Will remove all volumes and data${NC}\n"
fi

if [ "$DEV_MODE" = true ]; then
    # Development mode container names and database config
    DB_CONTAINER="opheleon-database-dev"
    REDIS_CONTAINER="opheleon-redis-dev"
    BACKEND_CONTAINER="opheleon-backend-dev"
    FRONTEND_CONTAINER="opheleon-frontend-dev"
    DB_NAME="opheleon_dev"
    DB_USER="opheleon"
    DB_PASSWORD="opheleon_dev_password"

    echo -e "${CYAN}🔧 Development mode enabled: Hot reloading active${NC}"
    echo -e "${CYAN}   Frontend: http://localhost:5173${NC}"
    echo -e "${CYAN}   Backend: http://localhost:3002${NC}\n"
else
    # Production mode container names and database config
    DB_CONTAINER="opheleon_postgres"
    REDIS_CONTAINER="opheleon_redis"
    BACKEND_CONTAINER="opheleon_backend"
    FRONTEND_CONTAINER="opheleon_frontend"
    DB_NAME="opheleon"
    DB_USER="opheleon_user"
    DB_PASSWORD="opheleon_password"

    echo -e "${CYAN}🚀 Production mode enabled${NC}"
    echo -e "${CYAN}   Frontend: http://localhost:3001${NC}"
    echo -e "${CYAN}   Backend: http://localhost:3002${NC}\n"
fi

# Step 1: Tear down existing containers and volumes
echo -e "${YELLOW}Step 1: Tearing down existing containers and volumes...${NC}"

# First, try docker-compose down
if [ "$CLEAN_SLATE" = true ]; then
    echo -e "${RED}  WARNING: Removing all containers, networks, and volumes (all data will be lost)${NC}"
    echo "  Stopping and removing containers, networks, and volumes..."
    $COMPOSE_CMD -f $COMPOSE_FILE down -v --remove-orphans 2>/dev/null || true
    echo -e "${GREEN}✓ Complete teardown finished${NC}\n"
else
    echo "  Stopping containers (preserving volumes)..."
    $COMPOSE_CMD -f $COMPOSE_FILE down --remove-orphans 2>/dev/null || true
    echo -e "${GREEN}✓ Containers stopped (data preserved)${NC}\n"
fi

# Clean up any orphaned containers that might cause conflicts
echo "  Cleaning up any orphaned containers..."
# Remove named containers
docker rm -f opheleon_postgres opheleon_redis opheleon_backend opheleon_frontend opheleon_pgadmin opheleon_redis_commander \
    opheleon-database-dev opheleon-redis-dev opheleon-backend-dev opheleon-frontend-dev 2>/dev/null || true

# Find and remove all redis and postgres containers (including unnamed ones)
REDIS_CONTAINERS=$(docker ps -a --filter "ancestor=redis:7-alpine" --format "{{.ID}}")
if [ -n "$REDIS_CONTAINERS" ]; then
    echo "  Removing all Redis containers to clear state..."
    echo "$REDIS_CONTAINERS" | xargs docker rm -f 2>/dev/null || true
fi

POSTGRES_CONTAINERS=$(docker ps -a --filter "ancestor=postgres:16-alpine" --format "{{.ID}}")
if [ -n "$POSTGRES_CONTAINERS" ]; then
    echo "  Removing all Postgres containers to clear state..."
    echo "$POSTGRES_CONTAINERS" | xargs docker rm -f 2>/dev/null || true
fi

echo -e "${GREEN}✓ Cleanup complete${NC}\n"

# Kill any processes using the required ports
echo "  Checking for port conflicts..."
PORTS=(3001 3002 5173 5432 5433 6379 6380 5050 8081)
for PORT in "${PORTS[@]}"; do
    PIDS=$(lsof -ti:$PORT 2>/dev/null || true)
    if [ ! -z "$PIDS" ]; then
        echo "  Killing processes using port $PORT..."
        echo "$PIDS" | xargs kill -9 2>/dev/null || true
        sleep 0.5  # Give processes time to die
    fi
done
echo -e "${GREEN}✓ Port conflicts resolved${NC}\n"

# Step 2: Build and start all services
echo -e "${YELLOW}Step 2: Building and starting all services...${NC}"
echo "This may take a few minutes on first run..."
echo ""

# Build services
echo "  Building services (this may take a while)..."
$COMPOSE_CMD -f $COMPOSE_FILE build --progress=plain 2>&1 | grep -E "^#|^=>|FINISHED|ERROR" || true

echo ""
echo "  Starting services in stages to avoid orphan container bugs..."

# Stage 1: Start database and Redis first
echo "  Stage 1: Starting database and Redis..."
$COMPOSE_CMD -f $COMPOSE_FILE up -d database redis 2>&1 | tail -5 || true
sleep 2

# Stage 2: Start backend and frontend
echo "  Stage 2: Starting backend and frontend..."
$COMPOSE_CMD -f $COMPOSE_FILE up -d backend frontend 2>&1 | tail -5 || true
sleep 1

echo -e "${GREEN}✓ All services started${NC}\n"

# Step 3: Wait for services to be healthy
echo -e "${YELLOW}Step 3: Waiting for services to be ready...${NC}"

# Wait for PostgreSQL
echo -n "  Waiting for PostgreSQL... "
MAX_RETRIES=30
RETRY_COUNT=0
until docker exec $DB_CONTAINER pg_isready -U $DB_USER -d $DB_NAME > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}✗ Timeout${NC}"
        echo "PostgreSQL failed to start. Check logs with: $COMPOSE_CMD -f $COMPOSE_FILE logs database"
        exit 1
    fi
    sleep 1
done
echo -e "${GREEN}✓${NC}"

# Wait for Redis
echo -n "  Waiting for Redis... "
RETRY_COUNT=0
until docker exec $REDIS_CONTAINER redis-cli ping > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}✗ Timeout${NC}"
        echo "Redis failed to start. Check logs with: $COMPOSE_CMD -f $COMPOSE_FILE logs redis"
        exit 1
    fi
    sleep 1
done
echo -e "${GREEN}✓${NC}"

# Wait for Backend
echo -n "  Waiting for Backend... "
RETRY_COUNT=0
until curl -s http://localhost:3002/health > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}✗ Timeout${NC}"
        echo "Backend failed to start. Check logs with: $COMPOSE_CMD -f $COMPOSE_FILE logs backend"
        exit 1
    fi
    sleep 1
done
echo -e "${GREEN}✓${NC}"

# Wait for Frontend
echo -n "  Waiting for Frontend... "
RETRY_COUNT=0
if [ "$DEV_MODE" = true ]; then
    FRONTEND_URL="http://localhost:5173"
else
    FRONTEND_URL="http://localhost:3001"
fi
until curl -s $FRONTEND_URL > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}✗ Timeout${NC}"
        echo "Frontend failed to start. Check logs with: $COMPOSE_CMD -f $COMPOSE_FILE logs frontend"
        exit 1
    fi
    sleep 1
done
echo -e "${GREEN}✓${NC}"

echo -e "${GREEN}All services are ready!${NC}\n"

# Step 4: Run database migrations
echo -e "${YELLOW}Step 4: Running database migrations...${NC}"

# Check if migrations directory exists
if [ ! -d "$MIGRATIONS_DIR" ]; then
    echo -e "${RED}  Migrations directory not found at: $MIGRATIONS_DIR${NC}"
    exit 1
fi

# Get all migration files sorted by name
migration_files=($(ls -1 "$MIGRATIONS_DIR"/*.sql 2>/dev/null | sort))

if [ ${#migration_files[@]} -eq 0 ]; then
    echo -e "${YELLOW}  No migration files found${NC}"
else
    echo "  Found ${#migration_files[@]} migration file(s)"
    echo ""

    # Run each migration (idempotent - will skip if already applied)
    for migration_file in "${migration_files[@]}"; do
        migration_name=$(basename "$migration_file")
        echo -n "  Running $migration_name... "

        # Run migration and check for errors
        if docker exec -i $DB_CONTAINER psql -U $DB_USER -d $DB_NAME < "$migration_file" > /tmp/migration_output.log 2>&1; then
            # Check output for errors
            if grep -qi "ERROR" /tmp/migration_output.log; then
                if grep -qi "already exists" /tmp/migration_output.log; then
                    echo -e "${YELLOW}✓ (already exists)${NC}"
                else
                    echo -e "${YELLOW}⚠  (had warnings)${NC}"
                fi
            else
                echo -e "${GREEN}✓${NC}"
            fi
        else
            # Even if command failed, check if it's just "already exists"
            if grep -qi "already exists" /tmp/migration_output.log; then
                echo -e "${YELLOW}✓ (already exists)${NC}"
            else
                echo -e "${RED}✗ Failed${NC}"
                cat /tmp/migration_output.log
                exit 1
            fi
        fi
    done
fi

echo ""
echo -e "${GREEN}✓ Migrations completed${NC}\n"

# Step 5: Populate Redis cache
echo -e "${YELLOW}Step 5: Populating Redis cache...${NC}"

# Get user count
USER_COUNT=$(docker exec $DB_CONTAINER psql -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM users;" 2>/dev/null | tr -d ' ' || echo "0")

if [ "$USER_COUNT" -gt 0 ]; then
    echo "  Found $USER_COUNT users in database"
    echo -n "  Caching user profiles... "

    # Cache user profiles
    docker exec $DB_CONTAINER psql -U $DB_USER -d $DB_NAME -t -A -F'|' -c \
        "SELECT id, username FROM users;" | while IFS='|' read -r user_id username; do
        if [ -n "$user_id" ]; then
            # Get full profile
            PROFILE=$(docker exec $DB_CONTAINER psql -U $DB_USER -d $DB_NAME -t -A -F'|' -c \
                "SELECT u.username, uc.current_balance, us.total_games_played, us.rhythm_game_high_score
                 FROM users u
                 LEFT JOIN user_coins uc ON uc.user_id = u.id
                 LEFT JOIN user_stats us ON us.user_id = u.id
                 WHERE u.id = '$user_id';" 2>/dev/null)

            if [ -n "$PROFILE" ]; then
                IFS='|' read -r username coins games score <<< "$PROFILE"
                docker exec $REDIS_CONTAINER redis-cli HMSET "user:profile:$user_id" \
                    username "$username" coins "$coins" games "$games" score "$score" > /dev/null 2>&1
                docker exec $REDIS_CONTAINER redis-cli EXPIRE "user:profile:$user_id" 3600 > /dev/null 2>&1
            fi
        fi
    done

    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}  No users found in database, skipping cache population${NC}"
fi

echo -e "${GREEN}✓ Cache populated${NC}\n"

# Step 5: Display service information
echo -e "${BLUE}"
echo "╔════════════════════════════════════════════╗"
echo "║          Setup Complete! ✓                 ║"
echo "╔════════════════════════════════════════════╗"
echo -e "${NC}\n"

echo -e "${CYAN}Running Services:${NC}\n"

# Show running containers
$COMPOSE_CMD -f $COMPOSE_FILE ps

echo ""
echo -e "${CYAN}Access URLs:${NC}\n"

if [ "$DEV_MODE" = true ]; then
    echo -e "${GREEN}Frontend (Development - Hot Reload):${NC}"
    echo "  🌐 Application: http://localhost:5173"
    echo ""
    echo -e "${GREEN}Backend (Development - Hot Reload):${NC}"
    echo "  🔌 API Server: http://localhost:3002"
    echo "  ❤️  Health Check: http://localhost:3002/health"
    echo ""
else
    echo -e "${GREEN}Frontend (Production):${NC}"
    echo "  🌐 Application: http://localhost:3001"
    echo ""
    echo -e "${GREEN}Backend:${NC}"
    echo "  🔌 API Server: http://localhost:3002"
    echo "  ❤️  Health Check: http://localhost:3002/health"
    echo ""
fi
echo ""

echo -e "${GREEN}Database & Cache:${NC}"
if [ "$DEV_MODE" = true ]; then
    echo "  🐘 PostgreSQL: localhost:5433"
    echo "     Database: $DB_NAME"
    echo "     Username: $DB_USER"
    echo "     Password: $DB_PASSWORD"
    echo ""
    echo "  🔴 Redis: localhost:6380"
else
    echo "  🐘 PostgreSQL: localhost:5432"
    echo "     Database: $DB_NAME"
    echo "     Username: $DB_USER"
    echo "     Password: $DB_PASSWORD"
    echo ""
    echo "  🔴 Redis: localhost:6379"
fi
echo ""

echo -e "${GREEN}Admin Tools:${NC}"
if [ "$DEV_MODE" = false ]; then
    echo "  📊 pgAdmin: http://localhost:5050"
    echo "     Email: admin@opheleon.local"
    echo "     Password: admin"
    echo ""
    echo "  🔧 Redis Commander: http://localhost:8081"
else
    echo "  (Admin tools not included in development mode)"
fi
echo ""

# Show database stats
echo -e "${CYAN}Database Status:${NC}\n"
DB_STATS=$(docker exec $DB_CONTAINER psql -U $DB_USER -d $DB_NAME -c \
    "SELECT
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COALESCE(SUM(current_balance), 0) FROM user_coins) as total_coins,
        (SELECT COALESCE(SUM(total_games_played), 0) FROM user_stats) as total_games;" 2>/dev/null | grep -A 2 "users" || echo "")

if [ -n "$DB_STATS" ]; then
    echo "$DB_STATS"
else
    echo "  No data in database yet"
    echo "  Run migrations to populate test data:"
    echo "  cd database && ./run-migrations.sh"
fi

echo ""
echo -e "${CYAN}Useful Commands:${NC}\n"
echo "  View logs:           $COMPOSE_CMD -f $COMPOSE_FILE logs -f"
echo "  Stop services:       $COMPOSE_CMD -f $COMPOSE_FILE down"
echo "  Restart services:    $COMPOSE_CMD -f $COMPOSE_FILE restart"
echo "  Rebuild services:    $COMPOSE_CMD -f $COMPOSE_FILE up -d --build"
echo ""
echo "  Backend logs:        $COMPOSE_CMD -f $COMPOSE_FILE logs -f backend"
echo "  Frontend logs:       $COMPOSE_CMD -f $COMPOSE_FILE logs -f frontend"
echo "  Database logs:       $COMPOSE_CMD -f $COMPOSE_FILE logs -f database"
echo ""
echo "  Connect to DB:       docker exec -it $DB_CONTAINER psql -U $DB_USER -d $DB_NAME"
echo "  Connect to Redis:    docker exec -it $REDIS_CONTAINER redis-cli"
echo ""

if [ "$DEV_MODE" = true ]; then
    echo -e "${GREEN}🎉 Your Opheleon application is ready!${NC}"
    echo -e "   Open ${CYAN}http://localhost:5173${NC} to get started (with hot reload)\\n"
else
    echo -e "${GREEN}🎉 Your Opheleon application is ready!${NC}"
    echo -e "   Open ${CYAN}http://localhost:3001${NC} to get started\\n"
fi
