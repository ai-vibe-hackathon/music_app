# Redis Caching Strategy for Opheleon

## Overview
This document outlines the Redis caching strategy to complement the PostgreSQL database.
Redis is used for high-performance data access, session management, and real-time features.

## Key-Value Structure

### 1. User Profile Cache
**Key Pattern:** `user:profile:{user_id}`
**TTL:** 1 hour (3600 seconds)
**Data Structure:** Hash

```redis
HSET user:profile:{user_id}
    username "Player1"
    email "user@example.com"
    profile_subtitle "Music Rhythm Master"
    coins 1250
    total_earned 5000
    total_spent 3750
    total_games_played 45
    total_play_time_minutes 320
    rhythm_high_score 15000
    dino_high_score 8500
    last_updated "2025-12-12T10:30:00Z"
```

**Usage:**
- Cache full user profile on login
- Update incrementally on coin/stat changes
- Invalidate on profile updates

---

### 2. User Favorite Playlists Cache
**Key Pattern:** `user:favorites:{user_id}`
**TTL:** 30 minutes (1800 seconds)
**Data Structure:** Set

```redis
SADD user:favorites:{user_id} "top-hits-2025" "dance-party" "chill-vibes"

# Check if playlist is favorited
SISMEMBER user:favorites:{user_id} "top-hits-2025"

# Get all favorites
SMEMBERS user:favorites:{user_id}

# Count favorites
SCARD user:favorites:{user_id}
```

**Usage:**
- Quick favorite status checks
- Fast favorite toggling
- Write-through to PostgreSQL

---

### 3. User Favorite Genres Cache
**Key Pattern:** `user:genres:{user_id}`
**TTL:** 1 hour (3600 seconds)
**Data Structure:** Sorted Set (by preference score)

```redis
ZADD user:genres:{user_id} 10 "Pop" 8 "Dance" 5 "Chill"

# Get top 3 genres
ZREVRANGE user:genres:{user_id} 0 2 WITHSCORES

# Increment genre preference
ZINCRBY user:genres:{user_id} 1 "Pop"
```

**Usage:**
- Track genre preferences with scores
- Display top genres on profile
- Personalized recommendations

---

### 4. Playlist Details Cache
**Key Pattern:** `playlist:{playlist_id}`
**TTL:** 24 hours (86400 seconds)
**Data Structure:** Hash

```redis
HSET playlist:top-hits-2025
    id "top-hits-2025"
    title "Top Hits 2025"
    description "Most popular songs on YouTube"
    genre "Pop"
    song_count "15"
    cover_emoji "🔥"
    is_featured "true"
```

**Usage:**
- Cache all playlist metadata
- Reduce DB queries for playlist listings
- Long TTL as playlist data changes infrequently

---

### 5. Game Leaderboards Cache
**Key Pattern:** `leaderboard:rhythm` or `leaderboard:dino`
**TTL:** 5 minutes (300 seconds)
**Data Structure:** Sorted Set

```redis
# Add/update score
ZADD leaderboard:rhythm 15000 "user:{user_id}:Player1"

# Get top 10
ZREVRANGE leaderboard:rhythm 0 9 WITHSCORES

# Get user rank
ZREVRANK leaderboard:rhythm "user:{user_id}:Player1"

# Get user score
ZSCORE leaderboard:rhythm "user:{user_id}:Player1"

# Get users around a specific user (contextual leaderboard)
# Get user rank first, then get range around that rank
```

**Usage:**
- Real-time leaderboard updates
- Fast rank lookups
- Periodic sync to PostgreSQL materialized views

---

### 6. User Session Cache
**Key Pattern:** `session:{session_id}`
**TTL:** 24 hours (86400 seconds)
**Data Structure:** Hash

```redis
HSET session:{session_id}
    user_id "{user_id}"
    username "Player1"
    created_at "2025-12-12T10:00:00Z"
    last_activity "2025-12-12T10:30:00Z"
    ip_address "192.168.1.1"
```

**Usage:**
- Session management
- Authentication state
- Activity tracking

---

### 7. Active Game Session Cache
**Key Pattern:** `game:active:{user_id}`
**TTL:** 30 minutes (1800 seconds)
**Data Structure:** Hash

```redis
HSET game:active:{user_id}
    game_type "RHYTHM_GAME"
    session_id "{session_id}"
    song_title "Song Name"
    current_score "1250"
    started_at "2025-12-12T10:25:00Z"
    coins_earned "12"
```

**Usage:**
- Track ongoing game sessions
- Quick access to current game state
- Recover from disconnections

---

### 8. User Statistics Cache (Real-time)
**Key Pattern:** `stats:realtime:{user_id}`
**TTL:** 15 minutes (900 seconds)
**Data Structure:** Hash

```redis
HINCRBY stats:realtime:{user_id} rhythm_plays 1
HINCRBY stats:realtime:{user_id} total_score 1500
HINCRBY stats:realtime:{user_id} coins_earned 15

# Periodically flush to PostgreSQL
```

**Usage:**
- High-frequency updates without DB hits
- Batch write to PostgreSQL every 5-15 minutes
- Real-time stat display

---

### 9. Most Listened Playlist Cache
**Key Pattern:** `user:listens:{user_id}`
**TTL:** 1 hour (3600 seconds)
**Data Structure:** Sorted Set (by listen count)

```redis
ZADD user:listens:{user_id} 25 "top-hits-2025" 18 "dance-party" 12 "chill-vibes"

# Increment listen count
ZINCRBY user:listens:{user_id} 1 "top-hits-2025"

# Get most listened
ZREVRANGE user:listens:{user_id} 0 0 WITHSCORES
```

**Usage:**
- Track playlist listen counts
- Display "Most Listened Playlist" on profile
- Periodic sync to PostgreSQL

---

### 10. Coin Transaction Queue
**Key Pattern:** `queue:coin_transactions`
**Data Structure:** List (queue)

```redis
# Push transaction to queue
LPUSH queue:coin_transactions '{"user_id":"...","type":"EARN","amount":25,"source":"RHYTHM_GAME",...}'

# Worker processes from queue
RPOP queue:coin_transactions
```

**Usage:**
- Asynchronous coin transaction processing
- Ensure all transactions are logged
- Worker processes queue and writes to PostgreSQL

---

## Cache Invalidation Strategies

### Write-Through
- User profile updates → Update cache + DB
- Coin balance changes → Update cache + DB

### Write-Behind (Deferred)
- Game statistics → Update cache, batch write to DB
- Playlist listens → Update cache, batch write to DB

### Cache-Aside (Lazy Loading)
- Playlist details → Check cache, if miss, load from DB
- User favorites → Check cache, if miss, load from DB

### Time-Based
- Leaderboards → 5-minute TTL, refresh from materialized views
- User profile → 1-hour TTL, refresh on access if expired

---

## Redis Pub/Sub for Real-Time Updates

### Channels

```redis
# Publish leaderboard update
PUBLISH leaderboard:rhythm:updates '{"user_id":"...","username":"Player1","score":15000,"rank":5}'

# Publish coin transaction
PUBLISH user:{user_id}:coins '{"new_balance":1250,"earned":25}'

# Subscribe to updates
SUBSCRIBE leaderboard:rhythm:updates
SUBSCRIBE user:{user_id}:coins
```

**Usage:**
- Real-time leaderboard updates in UI
- Live coin balance updates
- Multiplayer/social features (future)

---

## Example Redis Commands for Common Operations

### On Game Completion
```bash
# Update user stats in real-time cache
HINCRBY stats:realtime:{user_id} total_games_played 1
HINCRBY stats:realtime:{user_id} total_play_time_minutes 5
HINCRBY stats:realtime:{user_id} rhythm_plays 1

# Update leaderboard
ZADD leaderboard:rhythm 15000 "user:{user_id}:Player1"

# Update coins
HINCRBY user:profile:{user_id} coins 25
HINCRBY user:profile:{user_id} total_earned 25

# Queue transaction for DB persistence
LPUSH queue:coin_transactions '{"user_id":"...","type":"EARN","amount":25,"source":"RHYTHM_GAME","score":15000}'

# Publish real-time update
PUBLISH user:{user_id}:coins '{"new_balance":1250,"earned":25}'
```

### On Playlist Favorite
```bash
# Add to favorites
SADD user:favorites:{user_id} "top-hits-2025"

# Increment genre preference
ZINCRBY user:genres:{user_id} 1 "Pop"

# Invalidate profile cache to refresh
DEL user:profile:{user_id}
```

### Load User Profile
```bash
# Try cache first
HGETALL user:profile:{user_id}

# If miss, load from PostgreSQL and cache
# (pseudo-code)
profile = db.query("SELECT * FROM user_profile_summary WHERE id = ?", user_id)
HMSET user:profile:{user_id} username profile.username coins profile.coins ...
EXPIRE user:profile:{user_id} 3600
```

---

## Performance Considerations

1. **Connection Pooling**: Use Redis connection pool (e.g., ioredis, node-redis)
2. **Pipeline Commands**: Batch multiple operations for efficiency
3. **Monitoring**: Use Redis MONITOR and SLOWLOG for debugging
4. **Memory Management**: Set maxmemory policy (e.g., allkeys-lru)
5. **Persistence**: Enable RDB snapshots and/or AOF for data durability

---

## Data Consistency

### Eventual Consistency
- Stats updates may lag by 15 minutes (acceptable for non-critical data)
- Leaderboards refresh every 5 minutes

### Strong Consistency
- Coin transactions use queue + DB write (guaranteed persistence)
- User authentication state in Redis synced with DB

### Conflict Resolution
- Use Redis transactions (MULTI/EXEC) for atomic operations
- Implement optimistic locking for critical updates
