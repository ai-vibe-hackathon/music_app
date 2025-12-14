#!/bin/bash

################################################################################
# Opheleon Local Development Setup
# Installs system dependencies required for local development
#
# NOTE: The recommended way to develop is using Docker:
#   docker-compose -f docker-compose.dev.yml up
#
# This script is only needed if you want to run the app locally without Docker.
################################################################################

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "╔════════════════════════════════════════════╗"
echo "║  Opheleon Local Development Setup         ║"
echo "║  Installing System Dependencies            ║"
echo "╚════════════════════════════════════════════╝"
echo -e "${NC}\n"

# Detect OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
else
    echo -e "${RED}Unsupported OS: $OSTYPE${NC}"
    exit 1
fi

echo -e "${YELLOW}Detected OS: $OS${NC}\n"

# Install dependencies based on OS
if [ "$OS" = "macos" ]; then
    echo -e "${YELLOW}Step 1: Checking Homebrew...${NC}"

    # Check if brew is installed
    if ! command -v brew &> /dev/null; then
        echo -e "${RED}Homebrew not found. Installing Homebrew...${NC}"
        /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
    else
        echo -e "${GREEN}✓ Homebrew is installed${NC}"
    fi

    # Fix Homebrew permissions if needed
    if [ ! -w "/opt/homebrew/Cellar" ]; then
        echo -e "${YELLOW}Fixing Homebrew permissions...${NC}"
        echo -e "${YELLOW}This requires sudo access${NC}"
        sudo chown -R $(whoami) /opt/homebrew
        echo -e "${GREEN}✓ Homebrew permissions fixed${NC}"
    fi

    echo ""
    echo -e "${YELLOW}Step 2: Installing system dependencies...${NC}"

    # Install yt-dlp
    echo -n "  Installing yt-dlp... "
    if command -v yt-dlp &> /dev/null; then
        echo -e "${GREEN}✓ (already installed)${NC}"
    else
        brew install yt-dlp > /dev/null 2>&1
        echo -e "${GREEN}✓${NC}"
    fi

    # Install ffmpeg
    echo -n "  Installing ffmpeg... "
    if command -v ffmpeg &> /dev/null; then
        echo -e "${GREEN}✓ (already installed)${NC}"
    else
        brew install ffmpeg > /dev/null 2>&1
        echo -e "${GREEN}✓${NC}"
    fi

    # Install Node.js if not present
    echo -n "  Checking Node.js... "
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node -v)
        echo -e "${GREEN}✓ ($NODE_VERSION)${NC}"
    else
        echo -e "${YELLOW}Installing Node.js...${NC}"
        brew install node > /dev/null 2>&1
        echo -e "${GREEN}✓${NC}"
    fi

    # Install Python3 if not present
    echo -n "  Checking Python3... "
    if command -v python3 &> /dev/null; then
        PYTHON_VERSION=$(python3 --version)
        echo -e "${GREEN}✓ ($PYTHON_VERSION)${NC}"
    else
        echo -e "${YELLOW}Installing Python3...${NC}"
        brew install python3 > /dev/null 2>&1
        echo -e "${GREEN}✓${NC}"
    fi

elif [ "$OS" = "linux" ]; then
    echo -e "${YELLOW}Step 1: Updating package lists...${NC}"
    sudo apt-get update > /dev/null 2>&1
    echo -e "${GREEN}✓${NC}\n"

    echo -e "${YELLOW}Step 2: Installing system dependencies...${NC}"

    # Install yt-dlp
    echo -n "  Installing yt-dlp... "
    if command -v yt-dlp &> /dev/null; then
        echo -e "${GREEN}✓ (already installed)${NC}"
    else
        sudo wget https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -O /usr/local/bin/yt-dlp > /dev/null 2>&1
        sudo chmod a+rx /usr/local/bin/yt-dlp
        echo -e "${GREEN}✓${NC}"
    fi

    # Install ffmpeg
    echo -n "  Installing ffmpeg... "
    if command -v ffmpeg &> /dev/null; then
        echo -e "${GREEN}✓ (already installed)${NC}"
    else
        sudo apt-get install -y ffmpeg > /dev/null 2>&1
        echo -e "${GREEN}✓${NC}"
    fi

    # Install Python3
    echo -n "  Checking Python3... "
    if command -v python3 &> /dev/null; then
        PYTHON_VERSION=$(python3 --version)
        echo -e "${GREEN}✓ ($PYTHON_VERSION)${NC}"
    else
        sudo apt-get install -y python3 python3-pip > /dev/null 2>&1
        echo -e "${GREEN}✓${NC}"
    fi
fi

echo ""
echo -e "${YELLOW}Step 3: Installing Python dependencies...${NC}"

# Install Python packages for beat detection
echo -n "  Installing madmom (for beat detection)... "
pip3 install --quiet madmom 2>&1 | grep -v "WARNING" || true
echo -e "${GREEN}✓${NC}"

echo ""
echo -e "${YELLOW}Step 4: Installing npm dependencies...${NC}"

# Install server dependencies
if [ -d "server" ]; then
    echo "  Installing server dependencies..."
    cd server
    npm install --silent > /dev/null 2>&1
    cd ..
    echo -e "${GREEN}✓ Server dependencies installed${NC}"
fi

# Install frontend dependencies
echo "  Installing frontend dependencies..."
npm install --silent > /dev/null 2>&1
echo -e "${GREEN}✓ Frontend dependencies installed${NC}"

echo ""
echo -e "${BLUE}"
echo "╔════════════════════════════════════════════╗"
echo "║          Setup Complete! ✓                 ║"
echo "╚════════════════════════════════════════════╝"
echo -e "${NC}\n"

echo -e "${GREEN}System dependencies installed:${NC}"
echo "  ✓ yt-dlp (YouTube audio extraction)"
echo "  ✓ ffmpeg (Audio processing)"
echo "  ✓ Python3 + madmom (Beat detection)"
echo "  ✓ Node.js dependencies"
echo ""

echo -e "${CYAN}Next steps:${NC}"
echo "  1. Start the database:"
echo "     ${YELLOW}docker-compose -f docker-compose.db-only.yml up -d${NC}"
echo ""
echo "  2. Start the backend server:"
echo "     ${YELLOW}cd server && node server.js${NC}"
echo ""
echo "  3. Start the frontend (in another terminal):"
echo "     ${YELLOW}npm run dev${NC}"
echo ""
echo -e "${GREEN}Your development environment is ready!${NC}\n"
