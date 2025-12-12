# Opheleon Database & Cache Setup Guide

Complete guide to setting up PostgreSQL and Redis for the Opheleon application.

## 🚀 Quick Start (Automated)

The easiest way to get everything running:

```bash
cd database
./setup.sh
```

This single command will:
1. ✅ Start PostgreSQL and Redis containers
2. ✅ Wait for services to be healthy
3. ✅ Create database schema
4. ✅ Populate 10 test users with realistic data
5. ✅ Cache all data in Redis
6. ✅ Verify everything is working

**Expected output:**
```
╔════════════════════════════════════════════╗
║   Opheleon Database & Cache Setup         ║
╔════════════════════════════════════════════╗

✓ Docker is running

Step 1: Starting PostgreSQL and Redis services...
✓ Services started

Step 2: Waiting for services to be ready...
Waiting for PostgreSQL... ✓
Waiting for Redis... ✓
All services are ready!

Step 3: Running database migrations...
✓ Migrations completed

Step 4: Populating Redis cache with test data...
  Caching profile for RhythmMaster... ✓
  Caching profile for DinoRunner... ✓
  ...

╔════════════════════════════════════════════╗
║            Setup Complete! ✓               ║
╔════════════════════════════════════════════╗
```

---

## 📋 Manual Setup (Step-by-Step)

If you prefer to run commands manually or need to troubleshoot:

### Step 1: Start Services

```bash
cd database
docker-compose up -d
```

This starts:
- **PostgreSQL 16** on port 5432
- **Redis 7** on port 6379
- **pgAdmin** on port 5050 (PostgreSQL management UI)
- **Redis Commander** on port 8081 (Redis management UI)

### Step 2: Verify Services are Running

```bash
# Check all containers are up
docker-compose ps

# Should show:
# opheleon_postgres   running   5432/tcp
# opheleon_redis      running   6379/tcp
# opheleon_pgadmin    running   80/tcp
# opheleon_redis_commander running 8081/tcp
```

### Step 3: Wait for Services to be Ready

```bash
# Wait for PostgreSQL
docker exec opheleon_postgres pg_isready -U opheleon_user -d opheleon

# Wait for Redis
docker exec opheleon_redis redis-cli ping
# Should return: PONG
```

### Step 4: Run Database Migrations

```bash
./run-migrations.sh
```

This will:
- Create the `schema_migrations` tracking table
- Run all migration files in `migrations/` directory
- Populate 10 test users with realistic data
- Refresh materialized views

### Step 5: Populate Redis Cache

```bash
# Cache user profiles
for user_id in $(docker exec opheleon_postgres psql -U opheleon_user -d opheleon -t -c "SELECT id FROM users;"); do
    # Get user data and cache in Redis
    # (This is automated in setup.sh)
done

# Or use the automated script
./setup.sh  # Will skip already-completed steps
```

---

## 🔍 Verification

### Check PostgreSQL Data

```bash
# Connect to PostgreSQL
docker exec -it opheleon_postgres psql -U opheleon_user -d opheleon

# Run queries
SELECT COUNT(*) FROM users;
SELECT * FROM user_profile_summary;
SELECT * FROM rhythm_game_leaderboard LIMIT 5;
```

### Check Redis Cache

```bash
# Connect to Redis
docker exec -it opheleon_redis redis-cli

# View cached data
KEYS user:profile:*
HGETALL user:profile:{user-id}
SMEMBERS user:favorites:{user-id}
ZREVRANGE leaderboard:rhythm 0 4 WITHSCORES
```

---

## 🌐 Access Admin Tools

### pgAdmin (PostgreSQL Management)

1. Open http://localhost:5050
2. Login with:
   - **Email:** `admin@opheleon.local`
   - **Password:** `admin`

3. Add server connection:
   - **Host:** `postgres` (container name)
   - **Port:** `5432`
   - **Database:** `opheleon`
   - **Username:** `opheleon_user`
   - **Password:** `opheleon_password`

### Redis Commander (Redis Management)

1. Open http://localhost:8081
2. No login required
3. Browse keys, view values, run commands

---

## 🔌 Connection Strings

### For Backend (.env file)

```bash
# PostgreSQL
DATABASE_URL=postgresql://opheleon_user:opheleon_password@localhost:5432/opheleon

# Or separate variables
DB_HOST=localhost
DB_PORT=5432
DB_NAME=opheleon
DB_USER=opheleon_user
DB_PASSWORD=opheleon_password

# Redis
REDIS_URL=redis://localhost:6379

# Or separate variables
REDIS_HOST=localhost
REDIS_PORT=6379
```

### For Docker Containers (Backend running in Docker)

```bash
# PostgreSQL (use container name)
DATABASE_URL=postgresql://opheleon_user:opheleon_password@postgres:5432/opheleon

# Redis (use container name)
REDIS_URL=redis://redis:6379
```

---

## 📊 Test Data Overview

### 10 Test Users Created

| Username | Coins | Games | Rhythm Score | Dino Score | Favorites |
|----------|-------|-------|--------------|------------|-----------|
| LegendaryUser | 18,750 | 580 | 52,000 | 32,000 | 3 |
| ProGamer2025 | 12,450 | 450 | 45,000 | 25,000 | 3 |
| GrooveKing | 5,670 | 210 | 31,200 | 16,800 | 2 |
| BeatSeeker | 2,560 | 156 | 22,400 | 14,200 | 3 |
| RhythmMaster | 3,250 | 125 | 28,500 | 12,000 | 3 |
| DinoRunner | 1,890 | 98 | 15,200 | 18,500 | 2 |
| MusicLover99 | 4,120 | 82 | 19,800 | 8,900 | 5 |
| ChillVibes | 1,250 | 62 | 12,300 | 7,600 | 2 |
| CasualPlayer | 890 | 35 | 8,500 | 5,200 | 1 |
| NewbieBeat | 320 | 12 | 4,200 | 2,100 | 1 |

### What's Populated

- ✅ **Users** - 10 accounts with unique characteristics
- ✅ **Coins** - Balances, total earned, total spent
- ✅ **Stats** - Games played, play time, high scores
- ✅ **Favorites** - 25 total playlist favorites
- ✅ **Listening History** - Most listened playlists
- ✅ **Genres** - Preference scores (Pop, Dance, Chill, Electronic, Indie)
- ✅ **Game Sessions** - Recent gameplay logs
- ✅ **Transactions** - Coin earning/spending history
- ✅ **Leaderboards** - Materialized views for rankings

### Redis Cache Populated

- ✅ **User Profiles** - All 10 users cached (1 hour TTL)
- ✅ **Favorite Playlists** - Redis Sets for fast lookups
- ✅ **Genre Preferences** - Sorted Sets with scores
- ✅ **Leaderboards** - Top players ranked by score

---

## 🛠️ Common Commands

### Start/Stop Services

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Restart services
docker-compose restart

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f postgres
docker-compose logs -f redis
```

### Database Commands

```bash
# Connect to PostgreSQL
docker exec -it opheleon_postgres psql -U opheleon_user -d opheleon

# Run SQL file
docker exec -i opheleon_postgres psql -U opheleon_user -d opheleon < file.sql

# Backup database
docker exec opheleon_postgres pg_dump -U opheleon_user opheleon > backup.sql

# Restore database
docker exec -i opheleon_postgres psql -U opheleon_user opheleon < backup.sql
```

### Redis Commands

```bash
# Connect to Redis CLI
docker exec -it opheleon_redis redis-cli

# Flush all cache (warning: deletes everything!)
docker exec opheleon_redis redis-cli FLUSHALL

# Get all keys
docker exec opheleon_redis redis-cli KEYS "*"

# Monitor commands in real-time
docker exec opheleon_redis redis-cli MONITOR
```

---

## 🧪 Testing the Setup

### Test PostgreSQL Connection

```bash
docker exec opheleon_postgres psql -U opheleon_user -d opheleon -c \
    "SELECT username, current_balance FROM user_profile_summary LIMIT 5;"
```

### Test Redis Connection

```bash
# Get a user profile from cache
docker exec opheleon_redis redis-cli HGETALL "user:profile:{user-id}"

# Get top 5 rhythm game leaderboard
docker exec opheleon_redis redis-cli ZREVRANGE leaderboard:rhythm 0 4 WITHSCORES
```

### Test Data Queries

```sql
-- Get user with all details
SELECT * FROM user_profile_summary WHERE username = 'RhythmMaster';

-- Get leaderboards
SELECT * FROM rhythm_game_leaderboard LIMIT 10;
SELECT * FROM dino_game_leaderboard LIMIT 10;

-- Get user's favorites
SELECT u.username, p.title
FROM user_favorite_playlists ufp
JOIN users u ON u.id = ufp.user_id
JOIN playlists p ON p.id = ufp.playlist_id
WHERE u.username = 'RhythmMaster';

-- Get recent game sessions
SELECT u.username, gs.game_type, gs.score, gs.coins_earned
FROM game_sessions gs
JOIN users u ON u.id = gs.user_id
ORDER BY gs.started_at DESC
LIMIT 10;
```

---

## 🔄 Reset Everything

If you need to start fresh:

```bash
# Stop and remove all containers and volumes (WARNING: Deletes all data!)
docker-compose down -v

# Remove all volumes
docker volume prune

# Start fresh
./setup.sh
```

---

## ⚠️ Troubleshooting

### Services won't start

```bash
# Check if ports are already in use
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
lsof -i :5050  # pgAdmin
lsof -i :8081  # Redis Commander

# Kill processes using those ports or change ports in docker-compose.yml
```

### PostgreSQL connection refused

```bash
# Check container is running
docker ps | grep postgres

# Check logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres
```

### Redis connection refused

```bash
# Check container is running
docker ps | grep redis

# Check logs
docker-compose logs redis

# Restart Redis
docker-compose restart redis
```

### Migration fails

```bash
# Check PostgreSQL logs
docker-compose logs postgres | tail -50

# Manually run migration
docker exec -i opheleon_postgres psql -U opheleon_user -d opheleon < migrations/001_populate_test_users.sql

# Check migration status
docker exec opheleon_postgres psql -U opheleon_user -d opheleon -c \
    "SELECT * FROM schema_migrations;"
```

### Can't access admin tools

```bash
# Check if containers are running
docker-compose ps

# Restart admin tools
docker-compose restart pgadmin redis-commander

# Check logs
docker-compose logs pgadmin
docker-compose logs redis-commander
```

---

## 📚 Next Steps

After setup is complete:

1. **Update Backend**
   - Add PostgreSQL and Redis clients
   - Create API endpoints for user data
   - Implement caching layer

2. **Update Frontend**
   - Replace localStorage with API calls
   - Fetch real user data from backend
   - Test profile page with real data

3. **Add Authentication**
   - Implement login/signup
   - Generate JWT tokens
   - Secure API endpoints

4. **Implement Real-time Features**
   - Use Redis Pub/Sub for live leaderboards
   - Real-time coin balance updates
   - Live game session tracking

---

## 📖 Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/docs/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Database Schema](./schema.sql)
- [Redis Strategy](./redis-strategy.md)
- [Migration Guide](./migrations/README.md)
