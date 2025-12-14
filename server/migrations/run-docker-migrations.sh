#!/bin/bash

# Migration script for Docker PostgreSQL container
# This applies all database migrations to the opheleon_dev database

echo "🔄 Running database migrations for Docker container..."
echo "=================================================="

# Database connection details
DB_CONTAINER="opheleon-database-dev"
DB_NAME="opheleon_dev"
DB_USER="opheleon"

# Check if container is running
if ! docker ps | grep -q $DB_CONTAINER; then
  echo "❌ Error: Docker container '$DB_CONTAINER' is not running"
  echo "   Run: docker-compose up -d database"
  exit 1
fi

echo "✓ Container is running"
echo ""

# Function to run migration
run_migration() {
  local file=$1
  local name=$(basename $file)

  echo "📝 Applying migration: $name"

  if docker exec -i $DB_CONTAINER psql -U $DB_USER -d $DB_NAME < $file 2>&1 | grep -q "ERROR"; then
    echo "   ⚠️  Migration had errors (may be expected if already applied)"
  else
    echo "   ✓ Migration applied successfully"
  fi
  echo ""
}

# Run migrations in order
echo "Starting migrations..."
echo ""

# Automatically discover and run all migration files in order
cd "$(dirname "$0")"
for migration in $(ls -1 *.sql 2>/dev/null | sort); do
  run_migration "$migration"
done

echo "=================================================="
echo "✅ Migration process complete!"
echo ""

# Verify migrations
echo "📊 Checking database tables..."
docker exec $DB_CONTAINER psql -U $DB_USER -d $DB_NAME -c "\dt"

echo ""
echo "👥 Checking test users..."
docker exec $DB_CONTAINER psql -U $DB_USER -d $DB_NAME -c "SELECT username, email FROM users;"

echo ""
echo "🎉 Database is ready!"
echo ""
echo "Connection string for Docker:"
echo "  postgresql://opheleon:opheleon_dev_password@localhost:5433/opheleon_dev"
