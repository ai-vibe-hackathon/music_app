#!/bin/bash

# Run migrations using psql directly
# This script runs the SQL migrations against a local PostgreSQL database

DB_HOST="localhost"
DB_PORT="5432"
DB_NAME="opheleon_dev"
DB_USER="opheleon"
DB_PASSWORD="opheleon_dev_password"

echo "🚀 Running database migrations..."
echo ""

# Set password for psql
export PGPASSWORD=$DB_PASSWORD

# Create database if it doesn't exist
echo "📦 Creating database if it doesn't exist..."
psql -h $DB_HOST -p $DB_PORT -U postgres -tc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1 || \
  psql -h $DB_HOST -p $DB_PORT -U postgres -c "CREATE DATABASE $DB_NAME"

# Create user if it doesn't exist
psql -h $DB_HOST -p $DB_PORT -U postgres -tc "SELECT 1 FROM pg_user WHERE usename = '$DB_USER'" | grep -q 1 || \
  psql -h $DB_HOST -p $DB_PORT -U postgres -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD'"

# Grant privileges
psql -h $DB_HOST -p $DB_PORT -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER"

echo ""
echo "📝 Running migration 001_create_music_tables.sql"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f migrations/001_create_music_tables.sql

if [ $? -eq 0 ]; then
  echo "✅ Tables created successfully"
else
  echo "❌ Failed to create tables"
  exit 1
fi

echo ""
echo "📝 Running migration 002_seed_music_data.sql"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f migrations/002_seed_music_data.sql

if [ $? -eq 0 ]; then
  echo "✅ Sample data inserted successfully"
else
  echo "❌ Failed to insert sample data"
  exit 1
fi

echo ""
echo "📊 Database summary:"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT 'Genres' as table_name, COUNT(*) as count FROM genres
UNION ALL SELECT 'Artists', COUNT(*) FROM artists
UNION ALL SELECT 'Playlists', COUNT(*) FROM playlists
UNION ALL SELECT 'Songs', COUNT(*) FROM songs;"

echo ""
echo "✨ Migrations completed successfully!"
