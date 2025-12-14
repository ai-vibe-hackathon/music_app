#!/bin/bash

echo "🔍 Checking for processes using required ports..."

# Kill processes on port 3002 (backend)
if lsof -ti:3002 >/dev/null 2>&1; then
  echo "   Killing process on port 3002..."
  lsof -ti:3002 | xargs kill -9 2>/dev/null
fi

# Kill processes on port 5173 (frontend)
if lsof -ti:5173 >/dev/null 2>&1; then
  echo "   Killing process on port 5173..."
  lsof -ti:5173 | xargs kill -9 2>/dev/null
fi

# Kill processes on port 5433 (postgres)
if lsof -ti:5433 >/dev/null 2>&1; then
  echo "   Killing process on port 5433..."
  lsof -ti:5433 | xargs kill -9 2>/dev/null
fi

# Kill processes on port 6380 (redis)
if lsof -ti:6380 >/dev/null 2>&1; then
  echo "   Killing process on port 6380..."
  lsof -ti:6380 | xargs kill -9 2>/dev/null
fi

echo "✅ Ports cleared"
echo ""

echo "🛑 Stopping all containers..."
docker stop $(docker ps -aq) 2>/dev/null

echo "🗑️  Removing all containers..."
docker rm -f $(docker ps -aq) 2>/dev/null

echo "🔨 Building and starting services..."
docker-compose -f docker-compose.dev.yml up -d --build --remove-orphans

echo "⏳ Waiting for services to start..."
sleep 5

echo "📊 Service status:"
docker-compose -f docker-compose.dev.yml ps

echo ""
echo "✅ Done! Check above for service status."
echo "   - Frontend should be on http://localhost:5173"
echo "   - Backend should be on http://localhost:3002"
echo ""
echo "To view logs: docker-compose -f docker-compose.dev.yml logs -f"
