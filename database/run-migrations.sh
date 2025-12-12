#!/bin/bash

# Migration Script Runner for Opheleon Database
# This script runs migration files in order and tracks their execution

set -e  # Exit on error

# Configuration
DB_CONTAINER="opheleon_postgres"
DB_NAME="opheleon"
DB_USER="opheleon_user"
MIGRATIONS_DIR="./migrations"
MIGRATION_TABLE="schema_migrations"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}Opheleon Database Migration Runner${NC}"
echo "========================================"

# Check if docker-compose is running
if ! docker ps | grep -q $DB_CONTAINER; then
    echo -e "${RED}Error: Database container is not running${NC}"
    echo "Please start the database with: docker-compose up -d"
    exit 1
fi

# Create migrations tracking table if it doesn't exist
echo -e "${YELLOW}Creating migrations tracking table...${NC}"
docker exec -i $DB_CONTAINER psql -U $DB_USER -d $DB_NAME << EOF
CREATE TABLE IF NOT EXISTS $MIGRATION_TABLE (
    id SERIAL PRIMARY KEY,
    migration_name VARCHAR(255) UNIQUE NOT NULL,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
EOF

echo -e "${GREEN}✓ Migrations table ready${NC}"

# Function to check if migration has been applied
is_migration_applied() {
    local migration_name=$1
    local result=$(docker exec $DB_CONTAINER psql -U $DB_USER -d $DB_NAME -t -c \
        "SELECT COUNT(*) FROM $MIGRATION_TABLE WHERE migration_name = '$migration_name';")
    echo $result | tr -d ' '
}

# Function to mark migration as applied
mark_migration_applied() {
    local migration_name=$1
    docker exec $DB_CONTAINER psql -U $DB_USER -d $DB_NAME -c \
        "INSERT INTO $MIGRATION_TABLE (migration_name) VALUES ('$migration_name');" > /dev/null
}

# Function to run a migration file
run_migration() {
    local migration_file=$1
    local migration_name=$(basename $migration_file)

    echo -e "${YELLOW}Checking migration: $migration_name${NC}"

    if [ $(is_migration_applied $migration_name) -gt 0 ]; then
        echo -e "${GREEN}✓ Already applied: $migration_name${NC}"
        return 0
    fi

    echo -e "${YELLOW}Running migration: $migration_name${NC}"

    if docker exec -i $DB_CONTAINER psql -U $DB_USER -d $DB_NAME < $migration_file; then
        mark_migration_applied $migration_name
        echo -e "${GREEN}✓ Successfully applied: $migration_name${NC}"
    else
        echo -e "${RED}✗ Failed to apply: $migration_name${NC}"
        exit 1
    fi
}

# Get list of migration files (sorted)
MIGRATION_FILES=$(find $MIGRATIONS_DIR -name "*.sql" -type f | sort)

if [ -z "$MIGRATION_FILES" ]; then
    echo -e "${YELLOW}No migration files found in $MIGRATIONS_DIR${NC}"
    exit 0
fi

echo -e "${YELLOW}Found migrations to process:${NC}"
echo "$MIGRATION_FILES" | while read file; do
    echo "  - $(basename $file)"
done
echo ""

# Run each migration
for migration_file in $MIGRATION_FILES; do
    run_migration $migration_file
done

echo ""
echo -e "${GREEN}========================================"
echo -e "All migrations completed successfully!${NC}"
echo ""

# Show summary
echo -e "${YELLOW}Database Summary:${NC}"
docker exec $DB_CONTAINER psql -U $DB_USER -d $DB_NAME << 'EOF'
SELECT
    (SELECT COUNT(*) FROM users) as total_users,
    (SELECT SUM(current_balance) FROM user_coins) as total_coins,
    (SELECT SUM(total_games_played) FROM user_stats) as total_games,
    (SELECT COUNT(*) FROM user_favorite_playlists) as total_favorites;
EOF

echo ""
echo -e "${YELLOW}Applied Migrations:${NC}"
docker exec $DB_CONTAINER psql -U $DB_USER -d $DB_NAME -c \
    "SELECT migration_name, applied_at FROM schema_migrations ORDER BY applied_at;"

echo ""
echo -e "${GREEN}Migration process complete!${NC}"
