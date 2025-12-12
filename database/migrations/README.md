# Database Migrations

This directory contains database migration scripts for the Opheleon application.

## Quick Start

### 1. Ensure Database is Running

```bash
# From the database directory
docker-compose up -d
```

### 2. Run All Migrations

```bash
./run-migrations.sh
```

This will:
- Create a `schema_migrations` table to track applied migrations
- Run all `.sql` files in the `migrations/` directory in alphabetical order
- Skip migrations that have already been applied
- Show a summary of the database state

## Available Migrations

### 001_populate_test_users.sql

Creates 10 test users with realistic data:

| Username | Games Played | Rhythm Score | Dino Score | Coins | Description |
|----------|--------------|--------------|------------|-------|-------------|
| LegendaryUser | 580 | 52,000 | 32,000 | 18,750 | Hall of Fame player |
| ProGamer2025 | 450 | 45,000 | 25,000 | 12,450 | Leaderboard champion |
| GrooveKing | 210 | 31,200 | 16,800 | 5,670 | Dance master |
| BeatSeeker | 156 | 22,400 | 14,200 | 2,560 | Rhythm explorer |
| RhythmMaster | 125 | 28,500 | 12,000 | 3,250 | Beat perfectionist |
| DinoRunner | 98 | 15,200 | 18,500 | 1,890 | Speed demon |
| MusicLover99 | 82 | 19,800 | 8,900 | 4,120 | Playlist curator |
| ChillVibes | 62 | 12,300 | 7,600 | 1,250 | Relaxed player |
| CasualPlayer | 35 | 8,500 | 5,200 | 890 | Just vibing |
| NewbieBeat | 12 | 4,200 | 2,100 | 320 | Learning the ropes |

**What it creates:**
- 10 user accounts with unique characteristics
- Coin balances with transaction history
- Gameplay statistics (games played, high scores, play time)
- Favorite playlists for each user
- Playlist listening history
- Genre preferences
- Sample game sessions
- Coin transaction logs

## Manual Migration

If you prefer to run migrations manually:

```bash
# Run a specific migration
docker exec -i opheleon_postgres psql -U opheleon_user -d opheleon < migrations/001_populate_test_users.sql

# Or connect to psql directly
docker exec -it opheleon_postgres psql -U opheleon_user -d opheleon
```

## Creating New Migrations

### Naming Convention

Use the format: `XXX_description.sql`

- `XXX` = Sequential number (e.g., 002, 003, etc.)
- `description` = Brief description with underscores (e.g., `add_user_badges`)

Example: `002_add_user_badges.sql`

### Migration Template

```sql
-- Migration: [Brief Description]
-- Description: [Detailed description of what this migration does]
-- Run Date: [Date]

BEGIN;

-- Your migration SQL here

COMMIT;

-- Verification queries (optional)
SELECT COUNT(*) FROM [table_name];
```

### Best Practices

1. **Always use transactions** - Wrap migrations in `BEGIN;` and `COMMIT;`
2. **Make migrations idempotent** - Use `IF NOT EXISTS` where possible
3. **Add verification** - Include SELECT queries at the end to verify success
4. **Document thoroughly** - Add comments explaining what and why
5. **Test locally first** - Run on local database before production
6. **Create rollback scripts** - Consider creating a corresponding rollback migration

## Rollback Migrations

To rollback a migration:

1. Create a rollback script (e.g., `rollback_001.sql`)
2. Manually remove the entry from `schema_migrations` table
3. Run the rollback script

Example rollback for test users:

```sql
BEGIN;

-- Delete test users and all related data (CASCADE will handle foreign keys)
DELETE FROM users WHERE id IN (
    '550e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440002',
    -- ... etc
);

-- Remove from migration tracking
DELETE FROM schema_migrations WHERE migration_name = '001_populate_test_users.sql';

COMMIT;
```

## Checking Migration Status

```bash
# See which migrations have been applied
docker exec opheleon_postgres psql -U opheleon_user -d opheleon -c \
    "SELECT * FROM schema_migrations ORDER BY applied_at;"

# Check database state
docker exec opheleon_postgres psql -U opheleon_user -d opheleon -c \
    "SELECT
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT SUM(current_balance) FROM user_coins) as total_coins,
        (SELECT SUM(total_games_played) FROM user_stats) as total_games;"
```

## Querying Test User Data

### Get All User Profiles

```sql
SELECT * FROM user_profile_summary;
```

### Get Leaderboards

```sql
-- Rhythm game leaderboard
SELECT * FROM rhythm_game_leaderboard;

-- Dino game leaderboard
SELECT * FROM dino_game_leaderboard;
```

### Get User's Favorites

```sql
SELECT
    u.username,
    p.title as playlist_title,
    ufp.favorited_at
FROM user_favorite_playlists ufp
JOIN users u ON u.id = ufp.user_id
JOIN playlists p ON p.id = ufp.playlist_id
WHERE u.username = 'RhythmMaster'
ORDER BY ufp.favorited_at DESC;
```

### Get User's Most Listened Playlist

```sql
SELECT
    u.username,
    p.title as most_listened,
    upl.listen_count
FROM users u
JOIN user_playlist_listens upl ON upl.user_id = u.id
JOIN playlists p ON p.id = upl.playlist_id
WHERE u.username = 'RhythmMaster'
ORDER BY upl.listen_count DESC
LIMIT 1;
```

### Get Recent Game Sessions

```sql
SELECT
    u.username,
    gs.game_type,
    gs.song_title,
    gs.score,
    gs.coins_earned,
    gs.started_at
FROM game_sessions gs
JOIN users u ON u.id = gs.user_id
ORDER BY gs.started_at DESC
LIMIT 10;
```

## Troubleshooting

### Migration fails with "already exists" error

The migration might not be idempotent. Check if the migration can be run multiple times safely.

### Can't connect to database

Ensure the database container is running:
```bash
docker-compose ps
docker-compose logs postgres
```

### Migration applied but data is missing

Check if the transaction was committed successfully:
```bash
docker-compose logs postgres | grep ERROR
```

### Reset everything and start fresh

⚠️ **WARNING**: This will delete all data!

```bash
docker-compose down -v
docker-compose up -d
./run-migrations.sh
```

## Next Steps

After running migrations:

1. **Populate Redis cache** - Load user profiles into Redis for testing
2. **Test API endpoints** - Verify backend can query the data correctly
3. **Update frontend** - Connect to real user data instead of localStorage
4. **Add authentication** - Implement login/signup flows
