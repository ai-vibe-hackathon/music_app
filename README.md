# 🎵 Opheleon - Music Rhythm Game

A full-stack music rhythm game application with YouTube audio extraction, AI-powered beat detection, real-time leaderboards, and a comprehensive user system.

## 🚀 Quick Start

### One-Command Setup (Recommended)

```bash
./setup.sh
```

This single command will:
- ✅ Build and start all Docker services
- ✅ Initialize PostgreSQL database with schema
- ✅ Populate 10 test users with realistic data
- ✅ Cache data in Redis
- ✅ Verify all services are healthy

**After setup completes:**
- Application: http://localhost:3001
- API Server: http://localhost:3002
- pgAdmin: http://localhost:5050
- Redis Commander: http://localhost:8081

### Manual Setup

If you prefer step-by-step:

```bash
# 1. Start all services
docker-compose up -d --build

# 2. Run database migrations
cd database
./run-migrations.sh
cd ..

# 3. Access the application
open http://localhost:3001
```

## 📦 What's Running

| Service | Port | Description |
|---------|------|-------------|
| **Frontend** | 3001 | React app (production build) |
| **Backend** | 3002 | Node.js Express API |
| **PostgreSQL** | 5432 | User data, stats, playlists |
| **Redis** | 6379 | Cache layer for performance |
| **pgAdmin** | 5050 | Database management UI |
| **Redis Commander** | 8081 | Redis management UI |

## 🎮 Features

### Games
- 🎯 **Rhythm Game** - Guitar Hero-style gameplay with Q, W, O, P keys
- 🦖 **Dino Runner** - 2-lane obstacle dodger synced to music beats

### Music
- 🎵 **YouTube Audio** - Extract audio from any YouTube video
- 📁 **File Upload** - Support for MP3, WAV, OGG, M4A
- 🤖 **AI Beat Detection** - Madmom library for precise beat tracking
- 🎼 **Curated Playlists** - Pre-loaded music collections

### User System
- 👤 **User Profiles** - Customizable username and stats
- 💰 **Coin System** - Earn coins by playing, track earnings/spending
- ⭐ **Favorites** - Save your favorite playlists
- 📊 **Statistics** - Games played, play time, high scores
- 🎵 **Genre Preferences** - Track your favorite music genres
- 🏆 **Leaderboards** - Real-time rankings for both games

### Technical
- 🔄 **Real-time Caching** - Redis for fast data access
- 📈 **Analytics** - Comprehensive game session tracking
- 🔐 **Data Persistence** - PostgreSQL for reliable storage

## 🗄️ Database

### Test Users

The setup includes 10 test users with complete profiles:

| Username | Coins | Games | Rhythm Score | Dino Score |
|----------|-------|-------|--------------|------------|
| LegendaryUser | 18,750 | 580 | 52,000 | 32,000 |
| ProGamer2025 | 12,450 | 450 | 45,000 | 25,000 |
| GrooveKing | 5,670 | 210 | 31,200 | 16,800 |
| RhythmMaster | 3,250 | 125 | 28,500 | 12,000 |
| DinoRunner | 1,890 | 98 | 15,200 | 18,500 |
| ... and 5 more! | | | | |

**Includes:**
- Complete user profiles with stats
- Coin balances and transaction history
- Favorite playlists (25 total favorites)
- Genre preferences
- Recent game sessions
- Leaderboard rankings

## 🛠️ Tech Stack

### Frontend
- React 18 + Vite
- SCSS for styling
- Web Audio API for sound
- Canvas API for game graphics
- Context API for state management

### Backend
- Node.js + Express
- PostgreSQL 16 (user data, stats)
- Redis 7 (caching, leaderboards)
- youtube-dl-exec (audio extraction)
- Madmom (Python, beat detection)

### Infrastructure
- Docker + Docker Compose
- Nginx (frontend serving)
- Multi-container orchestration

## 📁 Project Structure

```
opheleon/
├── src/                    # Frontend React code
│   ├── components/         # Games, UI components
│   ├── pages/             # Home, Profile, Playlists, Games
│   ├── contexts/          # CoinsContext, FavoritesContext
│   ├── config/            # Playlists configuration
│   └── styles/            # SCSS stylesheets
│
├── server/                # Backend Node.js
│   ├── server.js          # Express server
│   ├── config.js          # Environment config loader
│   ├── .env               # Environment variables
│   └── Dockerfile.dev     # Dev container
│
├── database/              # Database & migrations
│   ├── schema.sql         # Full PostgreSQL schema
│   ├── migrations/        # Migration scripts
│   │   └── 001_populate_test_users.sql
│   ├── setup.sh           # Database setup script
│   ├── run-migrations.sh  # Migration runner
│   └── redis-strategy.md  # Caching documentation
│
├── docker-compose.yml     # Full stack orchestration
├── setup.sh               # One-command setup
└── README.md              # This file
```

## 💻 Development

### Local Development (Outside Docker)

**Frontend:**
```bash
npm install
npm run dev
# Opens at http://localhost:5173
```

**Backend:**
```bash
cd server
npm install
npm run dev
# Runs on http://localhost:3002
```

**Database & Cache:**
```bash
cd database
docker-compose up -d
./setup.sh
```

### Using Docker

```bash
# Start everything
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop everything
docker-compose down
```

## 🎯 Common Commands

### Service Management

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Restart specific service
docker-compose restart backend

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Database Operations

```bash
# Connect to PostgreSQL
docker exec -it opheleon_postgres psql -U opheleon_user -d opheleon

# Run migrations
cd database && ./run-migrations.sh

# View user profiles
docker exec opheleon_postgres psql -U opheleon_user -d opheleon -c \
    "SELECT * FROM user_profile_summary LIMIT 5;"

# View leaderboards
docker exec opheleon_postgres psql -U opheleon_user -d opheleon -c \
    "SELECT * FROM rhythm_game_leaderboard LIMIT 10;"
```

### Redis Operations

```bash
# Connect to Redis CLI
docker exec -it opheleon_redis redis-cli

# View cached user profile
docker exec opheleon_redis redis-cli HGETALL "user:profile:{user-id}"

# View leaderboard
docker exec opheleon_redis redis-cli ZREVRANGE leaderboard:rhythm 0 9 WITHSCORES

# Clear all cache
docker exec opheleon_redis redis-cli FLUSHALL
```

## 🔧 Configuration

### Environment Variables

Backend config is in `server/.env`:

```bash
# Database
DATABASE_URL=postgresql://opheleon_user:opheleon_password@postgres:5432/opheleon

# Redis
REDIS_URL=redis://redis:6379

# Server
PORT=3002
NODE_ENV=development

# Features
ENABLE_YOUTUBE_DOWNLOAD=true
ENABLE_REDIS_CACHE=true
ENABLE_LEADERBOARD=true
```

See `server/CONFIG.md` for full documentation.

### Cache TTL Settings

```bash
REDIS_TTL_USER_PROFILE=3600    # 1 hour
REDIS_TTL_FAVORITES=1800       # 30 minutes
REDIS_TTL_LEADERBOARD=300      # 5 minutes
REDIS_TTL_PLAYLIST=86400       # 24 hours
```

## 🎮 How to Play

### Rhythm Game
1. Select a song from the homepage or playlists
2. Navigate to Games page
3. Choose "Rhythm Game"
4. Select your song
5. Press **Q, W, O, P** when notes reach the green line
6. Score points for accurate timing!

### Dino Runner
1. Select a song
2. Choose "Dino Runner"
3. Press **Space** or **Click** to switch lanes
4. Avoid obstacles synced to the music beat
5. Survive as long as possible!

## 🏆 Earning Coins

- **Rhythm Game**: 1 coin per 100 points
- **Dino Game**: 1 coin per 50 points
- Track your earnings in the Profile page
- View transaction history in the database

## 🐛 Troubleshooting

### Services won't start

```bash
# Check Docker is running
docker info

# Check for port conflicts
lsof -i :3001  # Frontend
lsof -i :3002  # Backend
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
```

### Database connection errors

```bash
# Check PostgreSQL logs
docker-compose logs postgres

# Test connection
docker exec opheleon_postgres pg_isready -U opheleon_user
```

### Frontend can't reach backend

Check CORS in `server/.env`:
```bash
CORS_ORIGIN=http://localhost:5173,http://localhost:3001
```

### Reset everything (deletes all data!)

```bash
docker-compose down -v
./setup.sh
```

## 📚 Documentation

- **[Database Setup Guide](database/SETUP_GUIDE.md)** - Complete database setup
- **[Migration Guide](database/migrations/README.md)** - Managing migrations
- **[Redis Strategy](database/redis-strategy.md)** - Caching architecture
- **[Server Config](server/CONFIG.md)** - Backend configuration
- **[Server Setup](server/SETUP_SUMMARY.md)** - Environment variables

## 🔐 Security Notes

- `.env` files are gitignored (never commit)
- `.env.example` templates provided
- Default passwords are for development only
- Change all secrets before production deployment

## 📈 Monitoring

### Health Checks

```bash
# Backend API
curl http://localhost:3002/health

# PostgreSQL
docker exec opheleon_postgres pg_isready -U opheleon_user

# Redis
docker exec opheleon_redis redis-cli ping
```

### Service Status

```bash
docker-compose ps
```

## 🎉 Credits

Built with React, Node.js, PostgreSQL, Redis, and Docker.

## 📝 License

MIT
