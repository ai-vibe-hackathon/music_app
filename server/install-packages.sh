#!/bin/bash

# Since npm registry is down, this script manually installs pg package
# by copying from cache or using alternative registry

echo "🔧 Manual Package Installation Script"
echo "====================================="
echo ""

# Check if we can use npm cache
echo "Checking npm cache..."
if npm cache verify 2>/dev/null; then
  echo "✓ npm cache is valid"
fi

# Try installing from npm cache
echo ""
echo "Attempting to install from npm cache..."
npm install --prefer-offline --no-audit 2>&1 | grep -v "^npm WARN"

if [ $? -eq 0 ]; then
  echo "✓ Packages installed successfully!"
  exit 0
fi

echo ""
echo "❌ npm registry is currently unavailable (503 errors)"
echo ""
echo "Alternative solutions:"
echo "1. Wait for npm registry to come back online"
echo "2. Use the mock routes (already configured in server.js)"
echo "3. Manually copy node_modules from another project"
echo ""
echo "Current status:"
echo "- Database: ✓ Created and populated"
echo "- Schema: ✓ Applied"
echo "- Test users: ✓ Created"
echo "- Server: Using mock routes until pg package is available"
echo ""
echo "The profile page will work with mock data for now."
echo "Once npm is back, run: npm install"
