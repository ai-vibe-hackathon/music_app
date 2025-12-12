#!/bin/bash

# Quick fix script to rebuild frontend with no cache

set -e

echo "🔧 Fixing Docker build cache issue..."
echo ""

# Stop and remove containers
echo "Stopping containers..."
docker-compose down

# Remove the frontend image to force rebuild
echo "Removing old frontend image..."
docker rmi opheleon-frontend 2>/dev/null || true

# Rebuild frontend without cache
echo "Rebuilding frontend (no cache)..."
docker-compose build --no-cache frontend

# Start all services
echo "Starting all services..."
docker-compose up -d

echo ""
echo "✅ Done! Waiting for services to be ready..."
echo ""

# Wait for frontend
sleep 5
until curl -s http://localhost:3001 > /dev/null 2>&1; do
    echo "Waiting for frontend..."
    sleep 2
done

echo ""
echo "🎉 Frontend is ready at http://localhost:3001"
echo ""
