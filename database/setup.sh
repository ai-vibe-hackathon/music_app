#!/bin/bash

# Opheleon Database and Cache Setup Script
# This script sets up PostgreSQL, Redis, and populates test data

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "╔════════════════════════════════════════════╗"
echo "║   Opheleon Database & Cache Setup         ║"
echo "╔════════════════════════════════════════════╗"
echo -e "${NC}"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}Error: Docker is not running${NC}"
    echo "Please start Docker Desktop and try again"
    exit 1
fi

echo -e "${GREEN}✓ Docker is running${NC}\n"

# Navigate to database directory
cd "$(dirname "$0")"

# Step 1: Start services
echo -e "${YELLOW}Step 1: Starting PostgreSQL and Redis services...${NC}"
docker-compose up -d

echo -e "${GREEN}✓ Services started${NC}"
echo ""

# Wait for services to be healthy
echo -e "${YELLOW}Step 2: Waiting for services to be ready...${NC}"

# Wait for PostgreSQL
echo -n "Waiting for PostgreSQL... "
until docker exec opheleon_postgres pg_isready -U opheleon_user -d opheleon > /dev/null 2>&1; do
    sleep 1
done
echo -e "${GREEN}✓${NC}"

# Wait for Redis
echo -n "Waiting for Redis... "
until docker exec opheleon_redis redis-cli ping > /dev/null 2>&1; do
    sleep 1
done
echo -e "${GREEN}✓${NC}"

echo -e "${GREEN}All services are ready!${NC}\n"

# Step 3: Run migrations
echo -e "${YELLOW}Step 3: Running database migrations...${NC}"
./run-migrations.sh

echo -e "${GREEN}✓ Migrations completed${NC}\n"

# Step 4: Populate Redis cache
echo -e "${YELLOW}Step 4: Populating Redis cache with test data...${NC}"

# Get all user IDs and usernames
USER_DATA=$(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -t -c \
    "SELECT id, username FROM users;")

# Function to cache user profile
cache_user_profile() {
    local user_id=$1
    local username=$2

    echo -n "  Caching profile for $username... "

    # Get full user profile from database
    PROFILE=$(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -t -A -F'|' -c \
        "SELECT
            u.username,
            u.email,
            u.profile_subtitle,
            uc.current_balance,
            uc.total_earned,
            uc.total_spent,
            us.total_games_played,
            us.total_play_time_minutes,
            us.rhythm_game_high_score,
            us.dino_game_high_score
        FROM users u
        LEFT JOIN user_coins uc ON uc.user_id = u.id
        LEFT JOIN user_stats us ON us.user_id = u.id
        WHERE u.id = '$user_id';")

    if [ -n "$PROFILE" ]; then
        IFS='|' read -r username email subtitle coins earned spent games playtime rhythm_score dino_score <<< "$PROFILE"

        # Cache user profile in Redis (Hash)
        docker exec opheleon_redis redis-cli HMSET "user:profile:$user_id" \
            username "$username" \
            email "$email" \
            profile_subtitle "$subtitle" \
            coins "$coins" \
            total_earned "$earned" \
            total_spent "$spent" \
            total_games_played "$games" \
            total_play_time_minutes "$playtime" \
            rhythm_high_score "$rhythm_score" \
            dino_high_score "$dino_score" > /dev/null

        # Set TTL to 1 hour
        docker exec opheleon_redis redis-cli EXPIRE "user:profile:$user_id" 3600 > /dev/null

        echo -e "${GREEN}✓${NC}"
    fi
}

# Cache all user profiles
echo "$USER_DATA" | while read -r line; do
    if [ -n "$line" ]; then
        user_id=$(echo $line | awk '{print $1}')
        username=$(echo $line | awk '{print $2}')
        cache_user_profile "$user_id" "$username"
    fi
done

# Cache favorite playlists
echo -e "\n${YELLOW}Caching favorite playlists...${NC}"
FAVORITES=$(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -t -A -F'|' -c \
    "SELECT user_id, p.external_id
     FROM user_favorite_playlists ufp
     JOIN playlists p ON p.id = ufp.playlist_id;")

echo "$FAVORITES" | while read -r line; do
    if [ -n "$line" ]; then
        user_id=$(echo $line | cut -d'|' -f1)
        playlist_id=$(echo $line | cut -d'|' -f2)
        docker exec opheleon_redis redis-cli SADD "user:favorites:$user_id" "$playlist_id" > /dev/null
    fi
done
echo -e "${GREEN}✓ Cached favorite playlists${NC}"

# Cache genre preferences
echo -e "${YELLOW}Caching genre preferences...${NC}"
GENRES=$(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -t -A -F'|' -c \
    "SELECT user_id, genre, preference_score FROM user_genres;")

echo "$GENRES" | while read -r line; do
    if [ -n "$line" ]; then
        user_id=$(echo $line | cut -d'|' -f1)
        genre=$(echo $line | cut -d'|' -f2)
        score=$(echo $line | cut -d'|' -f3)
        docker exec opheleon_redis redis-cli ZADD "user:genres:$user_id" "$score" "$genre" > /dev/null
    fi
done
echo -e "${GREEN}✓ Cached genre preferences${NC}"

# Cache leaderboards
echo -e "${YELLOW}Caching leaderboards...${NC}"

# Rhythm game leaderboard
RHYTHM_LEADERS=$(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -t -A -F'|' -c \
    "SELECT u.id, u.username, us.rhythm_game_high_score
     FROM users u
     JOIN user_stats us ON us.user_id = u.id
     WHERE us.rhythm_game_high_score > 0
     ORDER BY us.rhythm_game_high_score DESC;")

echo "$RHYTHM_LEADERS" | while read -r line; do
    if [ -n "$line" ]; then
        user_id=$(echo $line | cut -d'|' -f1)
        username=$(echo $line | cut -d'|' -f2)
        score=$(echo $line | cut -d'|' -f3)
        docker exec opheleon_redis redis-cli ZADD "leaderboard:rhythm" "$score" "user:$user_id:$username" > /dev/null
    fi
done

# Dino game leaderboard
DINO_LEADERS=$(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -t -A -F'|' -c \
    "SELECT u.id, u.username, us.dino_game_high_score
     FROM users u
     JOIN user_stats us ON us.user_id = u.id
     WHERE us.dino_game_high_score > 0
     ORDER BY us.dino_game_high_score DESC;")

echo "$DINO_LEADERS" | while read -r line; do
    if [ -n "$line" ]; then
        user_id=$(echo $line | cut -d'|' -f1)
        username=$(echo $line | cut -d'|' -f2)
        score=$(echo $line | cut -d'|' -f3)
        docker exec opheleon_redis redis-cli ZADD "leaderboard:dino" "$score" "user:$user_id:$username" > /dev/null
    fi
done

echo -e "${GREEN}✓ Cached leaderboards${NC}\n"

# Step 5: Verify everything
echo -e "${YELLOW}Step 5: Verifying setup...${NC}\n"

# PostgreSQL verification
echo -e "${BLUE}PostgreSQL Status:${NC}"
PG_STATS=$(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -c \
    "SELECT
        (SELECT COUNT(*) FROM users) as users,
        (SELECT SUM(current_balance) FROM user_coins) as total_coins,
        (SELECT SUM(total_games_played) FROM user_stats) as total_games,
        (SELECT COUNT(*) FROM user_favorite_playlists) as favorites;" \
    | grep -A 2 "users")
echo "$PG_STATS"
echo ""

# Redis verification
echo -e "${BLUE}Redis Status:${NC}"
CACHED_PROFILES=$(docker exec opheleon_redis redis-cli KEYS "user:profile:*" | wc -l)
CACHED_FAVORITES=$(docker exec opheleon_redis redis-cli KEYS "user:favorites:*" | wc -l)
CACHED_GENRES=$(docker exec opheleon_redis redis-cli KEYS "user:genres:*" | wc -l)
RHYTHM_LEADERBOARD=$(docker exec opheleon_redis redis-cli ZCARD "leaderboard:rhythm")
DINO_LEADERBOARD=$(docker exec opheleon_redis redis-cli ZCARD "leaderboard:dino")

echo "  Cached user profiles: $CACHED_PROFILES"
echo "  Cached favorites: $CACHED_FAVORITES"
echo "  Cached genres: $CACHED_GENRES"
echo "  Rhythm leaderboard entries: $RHYTHM_LEADERBOARD"
echo "  Dino leaderboard entries: $DINO_LEADERBOARD"
echo ""

# Show sample data
echo -e "${BLUE}Sample Cached Data:${NC}"
echo -e "${YELLOW}Top 5 Rhythm Game Leaderboard:${NC}"
docker exec opheleon_redis redis-cli ZREVRANGE leaderboard:rhythm 0 4 WITHSCORES | \
    awk 'NR%2{printf "  %s - ", $0; next} {print $0 " points"}'
echo ""

# Connection info
echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║            Setup Complete! ✓               ║${NC}"
echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo ""
echo -e "${GREEN}Services are running and ready:${NC}"
echo ""
echo -e "${YELLOW}PostgreSQL:${NC}"
echo "  Host: localhost"
echo "  Port: 5432"
echo "  Database: opheleon"
echo "  Username: opheleon_user"
echo "  Password: opheleon_password"
echo "  Connection: postgresql://opheleon_user:opheleon_password@localhost:5432/opheleon"
echo ""
echo -e "${YELLOW}Redis:${NC}"
echo "  Host: localhost"
echo "  Port: 6379"
echo "  Connection: redis://localhost:6379"
echo ""
echo -e "${YELLOW}Admin Tools:${NC}"
echo "  pgAdmin: http://localhost:5050"
echo "    Email: admin@opheleon.local"
echo "    Password: admin"
echo ""
echo "  Redis Commander: http://localhost:8081"
echo ""
echo -e "${GREEN}Next Steps:${NC}"
echo "  1. Update your backend .env file with the connection strings above"
echo "  2. Start your backend server to connect to the database"
echo "  3. Update frontend to use real user data instead of localStorage"
echo "  4. Test the profile page with real data"
echo ""
echo -e "${YELLOW}Useful Commands:${NC}"
echo "  View logs: docker-compose logs -f"
echo "  Stop services: docker-compose down"
echo "  Restart services: docker-compose restart"
echo "  Connect to PostgreSQL: docker exec -it opheleon_postgres psql -U opheleon_user -d opheleon"
echo "  Connect to Redis: docker exec -it opheleon_redis redis-cli"
echo ""
