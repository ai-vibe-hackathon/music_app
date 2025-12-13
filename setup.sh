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
DB_CONTAINER="opheleon_postgres"
DB_NAME="opheleon"
DB_USER="opheleon_user"
DB_PASSWORD="opheleon_password"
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
if [ "$1" == "--clean" ] || [ "$1" == "-c" ]; then
    CLEAN_SLATE=true
    echo -e "${YELLOW}⚠  Clean slate mode: Will remove all volumes and data${NC}\n"
fi

# Step 1: Tear down existing containers and volumes
echo -e "${YELLOW}Step 1: Tearing down existing containers and volumes...${NC}"

if [ "$CLEAN_SLATE" = true ]; then
    echo -e "${RED}  WARNING: Removing all containers, networks, and volumes (all data will be lost)${NC}"
    echo "  Stopping and removing containers, networks, and volumes..."
    $COMPOSE_CMD down -v --remove-orphans 2>/dev/null || true
    echo -e "${GREEN}✓ Complete teardown finished${NC}\n"
else
    echo "  Stopping containers (preserving volumes)..."
    $COMPOSE_CMD down --remove-orphans 2>/dev/null || true
    echo -e "${GREEN}✓ Containers stopped (data preserved)${NC}\n"
fi

# Step 2: Build and start all services
echo -e "${YELLOW}Step 2: Building and starting all services...${NC}"
echo "This may take a few minutes on first run..."
echo ""

# Build services
echo "  Building services..."
$COMPOSE_CMD build

echo "  Starting services..."
$COMPOSE_CMD up -d

echo -e "${GREEN}✓ All services started${NC}\n"

# Step 3: Wait for services to be healthy
echo -e "${YELLOW}Step 3: Waiting for services to be ready...${NC}"

# Wait for PostgreSQL
echo -n "  Waiting for PostgreSQL... "
MAX_RETRIES=30
RETRY_COUNT=0
until docker exec opheleon_postgres pg_isready -U opheleon_user -d opheleon > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}✗ Timeout${NC}"
        echo "PostgreSQL failed to start. Check logs with: docker-compose logs postgres"
        exit 1
    fi
    sleep 1
done
echo -e "${GREEN}✓${NC}"

# Wait for Redis
echo -n "  Waiting for Redis... "
RETRY_COUNT=0
until docker exec opheleon_redis redis-cli ping > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}✗ Timeout${NC}"
        echo "Redis failed to start. Check logs with: docker-compose logs redis"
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
        echo "Backend failed to start. Check logs with: docker-compose logs backend"
        exit 1
    fi
    sleep 1
done
echo -e "${GREEN}✓${NC}"

# Wait for Frontend
echo -n "  Waiting for Frontend... "
RETRY_COUNT=0
until curl -s http://localhost:3001 > /dev/null 2>&1; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}✗ Timeout${NC}"
        echo "Frontend failed to start. Check logs with: docker-compose logs frontend"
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
USER_COUNT=$(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -t -c "SELECT COUNT(*) FROM users;" 2>/dev/null | tr -d ' ' || echo "0")

if [ "$USER_COUNT" -gt 0 ]; then
    echo "  Found $USER_COUNT users in database"
    echo -n "  Caching user profiles... "

    # Cache user profiles
    docker exec opheleon_postgres psql -U opheleon_user -d opheleon -t -A -F'|' -c \
        "SELECT id, username FROM users;" | while IFS='|' read -r user_id username; do
        if [ -n "$user_id" ]; then
            # Get full profile
            PROFILE=$(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -t -A -F'|' -c \
                "SELECT u.username, uc.current_balance, us.total_games_played, us.rhythm_game_high_score
                 FROM users u
                 LEFT JOIN user_coins uc ON uc.user_id = u.id
                 LEFT JOIN user_stats us ON us.user_id = u.id
                 WHERE u.id = '$user_id';" 2>/dev/null)

            if [ -n "$PROFILE" ]; then
                IFS='|' read -r username coins games score <<< "$PROFILE"
                docker exec opheleon_redis redis-cli HMSET "user:profile:$user_id" \
                    username "$username" coins "$coins" games "$games" score "$score" > /dev/null 2>&1
                docker exec opheleon_redis redis-cli EXPIRE "user:profile:$user_id" 3600 > /dev/null 2>&1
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
docker-compose ps

echo ""
echo -e "${CYAN}Access URLs:${NC}\n"

echo -e "${GREEN}Frontend:${NC}"
echo "  🌐 Application: http://localhost:3001"
echo "  📱 Development: http://localhost:5173 (if running locally)"
echo ""

echo -e "${GREEN}Backend:${NC}"
echo "  🔌 API Server: http://localhost:3002"
echo "  ❤️  Health Check: http://localhost:3002/health"
echo ""

echo -e "${GREEN}Database & Cache:${NC}"
echo "  🐘 PostgreSQL: localhost:5432"
echo "     Database: opheleon"
echo "     Username: opheleon_user"
echo "     Password: opheleon_password"
echo ""
echo "  🔴 Redis: localhost:6379"
echo ""

echo -e "${GREEN}Admin Tools:${NC}"
echo "  📊 pgAdmin: http://localhost:5050"
echo "     Email: admin@opheleon.local"
echo "     Password: admin"
echo ""
echo "  🔧 Redis Commander: http://localhost:8081"
echo ""

# Show database stats
echo -e "${CYAN}Database Status:${NC}\n"
DB_STATS=$(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -c \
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
echo "  View logs:           docker-compose logs -f"
echo "  Stop services:       docker-compose down"
echo "  Restart services:    docker-compose restart"
echo "  Rebuild services:    docker-compose up -d --build"
echo ""
echo "  Backend logs:        docker-compose logs -f backend"
echo "  Frontend logs:       docker-compose logs -f frontend"
echo "  Database logs:       docker-compose logs -f postgres"
echo ""
echo "  Connect to DB:       docker exec -it opheleon_postgres psql -U opheleon_user -d opheleon"
echo "  Connect to Redis:    docker exec -it opheleon_redis redis-cli"
echo ""

echo -e "${GREEN}🎉 Your Opheleon application is ready!${NC}"
echo -e "   Open ${CYAN}http://localhost:3001${NC} to get started\n"
