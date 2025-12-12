# Opheleon Database Setup

This directory contains the PostgreSQL database schema and Redis caching strategy for the Opheleon music rhythm game application.

## Contents

- `schema.sql` - PostgreSQL database schema with all tables, indexes, views, and sample data
- `redis-strategy.md` - Redis caching strategy and key-value structure documentation
- `docker-compose.yml` - Docker Compose configuration for PostgreSQL, Redis, and admin tools

## Quick Start

### 1. Start Database Services

```bash
cd database
docker-compose up -d
```

This will start:
- **PostgreSQL** on port 5432
- **Redis** on port 6379
- **pgAdmin** on http://localhost:5050
- **Redis Commander** on http://localhost:8081

### 2. Verify Services

```bash
# Check all services are running
docker-compose ps

# Check PostgreSQL
docker-compose exec postgres psql -U opheleon_user -d opheleon -c "\dt"

# Check Redis
docker-compose exec redis redis-cli ping
```

### 3. Access Admin Tools

**pgAdmin (PostgreSQL Management)**
- URL: http://localhost:5050
- Email: `admin@opheleon.local`
- Password: `admin`

**Add Server in pgAdmin:**
- Host: `postgres` (container name)
- Port: `5432`
- Database: `opheleon`
- Username: `opheleon_user`
- Password: `opheleon_password`

**Redis Commander (Redis Management)**
- URL: http://localhost:8081
- No authentication required

## Database Schema Overview

### Core Tables

1. **users** - User account information
   - username, email, profile_subtitle
   - Tracks creation, updates, and last login

2. **user_coins** - Coin balance tracking
   - current_balance, total_earned, total_spent
   - One-to-one with users

3. **coin_transactions** - Audit log for all coin transactions
   - Tracks EARN/SPEND transactions
   - Links to game sessions and purchases

4. **user_stats** - Gameplay statistics
   - total_games_played, total_play_time_minutes
   - High scores for each game type

5. **playlists** - All available playlists
   - Maps to frontend playlist IDs
   - Stores metadata (title, description, genre, etc.)

6. **user_favorite_playlists** - User's favorited playlists
   - Many-to-many relationship

7. **user_playlist_listens** - Listening history
   - Tracks most listened playlists

8. **user_genres** - Genre preferences
   - Scored by preference level

9. **game_sessions** - Individual game session logs
   - Tracks scores, duration, coins earned

### Views

- **user_profile_summary** - Aggregated user profile data
  - Combines users, coins, stats, favorites, and genres
  - Used for efficient profile page loading

### Materialized Views (Leaderboards)

- **rhythm_game_leaderboard** - Top 100 rhythm game scores
- **dino_game_leaderboard** - Top 100 dino game scores

Refresh leaderboards:
```sql
REFRESH MATERIALIZED VIEW rhythm_game_leaderboard;
REFRESH MATERIALIZED VIEW dino_game_leaderboard;
```

## Redis Caching Strategy

See `redis-strategy.md` for detailed documentation.

### Key Cache Patterns

```redis
# User profile
user:profile:{user_id}

# Favorite playlists
user:favorites:{user_id}

# Genre preferences
user:genres:{user_id}

# Leaderboards
leaderboard:rhythm
leaderboard:dino

# Active game session
game:active:{user_id}
```

## Example Queries

### Get User Profile with All Details

```sql
SELECT * FROM user_profile_summary WHERE id = 'user-uuid-here';
```

### Add Coins to User

```sql
-- Update balance
UPDATE user_coins
SET current_balance = current_balance + 25,
    total_earned = total_earned + 25
WHERE user_id = 'user-uuid-here';

-- Log transaction
INSERT INTO coin_transactions (user_id, transaction_type, amount, source, description)
VALUES ('user-uuid-here', 'EARN', 25, 'RHYTHM_GAME', 'Score: 15000');
```

### Get User's Favorite Playlists

```sql
SELECT p.external_id, p.title, p.description, p.genre
FROM user_favorite_playlists ufp
JOIN playlists p ON p.id = ufp.playlist_id
WHERE ufp.user_id = 'user-uuid-here'
ORDER BY ufp.favorited_at DESC;
```

### Record Game Session

```sql
INSERT INTO game_sessions (
    user_id, game_type, song_title, song_artist,
    score, duration_seconds, coins_earned, completed
)
VALUES (
    'user-uuid-here', 'RHYTHM_GAME', 'Song Title', 'Artist',
    15000, 180, 150, true
);

-- Update user stats
UPDATE user_stats
SET total_games_played = total_games_played + 1,
    total_play_time_minutes = total_play_time_minutes + 3,
    rhythm_game_plays = rhythm_game_plays + 1,
    rhythm_game_high_score = GREATEST(rhythm_game_high_score, 15000)
WHERE user_id = 'user-uuid-here';
```

### Get User's Top Genres

```sql
SELECT genre, preference_score
FROM user_genres
WHERE user_id = 'user-uuid-here'
ORDER BY preference_score DESC
LIMIT 5;
```

## Environment Variables

For your backend application, use these connection strings:

```bash
# PostgreSQL
DATABASE_URL=postgresql://opheleon_user:opheleon_password@localhost:5432/opheleon

# Redis
REDIS_URL=redis://localhost:6379
```

## Maintenance

### Backup Database

```bash
# Backup PostgreSQL
docker-compose exec postgres pg_dump -U opheleon_user opheleon > backup.sql

# Backup Redis
docker-compose exec redis redis-cli BGSAVE
docker cp opheleon_redis:/data/dump.rdb ./redis-backup.rdb
```

### Restore Database

```bash
# Restore PostgreSQL
docker-compose exec -T postgres psql -U opheleon_user opheleon < backup.sql

# Restore Redis
docker cp ./redis-backup.rdb opheleon_redis:/data/dump.rdb
docker-compose restart redis
```

### Monitor Redis

```bash
# Connect to Redis CLI
docker-compose exec redis redis-cli

# Monitor all commands (debugging)
MONITOR

# Get info
INFO

# Check memory usage
INFO memory

# View slow queries
SLOWLOG GET 10
```

### Monitor PostgreSQL

```bash
# Connect to psql
docker-compose exec postgres psql -U opheleon_user -d opheleon

# List all tables
\dt

# Describe table
\d users

# View table sizes
SELECT
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

# Active queries
SELECT pid, usename, query, state
FROM pg_stat_activity
WHERE state != 'idle';
```

## Stopping Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes all data)
docker-compose down -v
```

## Next Steps

1. **Backend Integration**
   - Create API endpoints for user management
   - Implement coin transaction logic
   - Add authentication/authorization

2. **Caching Layer**
   - Implement Redis caching in backend
   - Set up cache invalidation strategies
   - Add pub/sub for real-time updates

3. **Migration Strategy**
   - Create migration scripts for schema changes
   - Version control database changes
   - Test rollback procedures

4. **Performance Optimization**
   - Add database indexes as needed
   - Optimize slow queries
   - Implement connection pooling
   - Set up read replicas for scaling
