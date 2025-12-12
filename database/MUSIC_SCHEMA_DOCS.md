# Music Database Schema Documentation

## Overview

This document describes the complete database schema for playlists, songs, artists, and genres in the Opheleon music rhythm game application. The schema supports rich metadata, user interactions, and analytics.

## Entity Relationship Diagram (ERD)

```
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   ARTISTS    │◄────┐   │    SONGS     │◄────┐   │    GENRES    │
└──────────────┘     │   └──────────────┘     │   └──────────────┘
       │             │          │             │          │
       │             │          │             │          │
       │      ┌──────▼──────┐   │      ┌──────▼──────┐   │
       │      │SONG_ARTISTS │   │      │ SONG_GENRES │   │
       │      └─────────────┘   │      └─────────────┘   │
       │                        │                        │
       │                        │                        │
┌──────▼──────────────┐  ┌──────▼──────────────┐  ┌─────▼────────┐
│USER_FAVORITE_ARTISTS│  │USER_FAVORITE_SONGS  │  │USER_GENRES   │
└─────────────────────┘  └─────────────────────┘  └──────────────┘
                                   │
                                   │
       ┌───────────────────────────┘
       │
┌──────▼──────┐         ┌──────────────┐
│USER_SONG_   │         │  PLAYLISTS   │
│PLAYS        │         └──────────────┘
└─────────────┘                │
       │                       │
       │                       ▼
       │              ┌──────────────┐
       │              │PLAYLIST_SONGS│
       │              └──────────────┘
       │                       │
       │                       │
       ▼                       ▼
┌─────────────┐      ┌──────────────────┐
│USER_SONG_   │      │USER_FAVORITE_    │
│STATS        │      │PLAYLISTS         │
└─────────────┘      └──────────────────┘
```

## Core Tables

### 1. Artists Table

Stores information about music artists, bands, and performers.

**Schema:**
```sql
CREATE TABLE artists (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    normalized_name VARCHAR(255) NOT NULL UNIQUE,
    bio TEXT,
    image_url TEXT,
    external_id VARCHAR(255),
    external_source VARCHAR(50),
    follower_count INTEGER DEFAULT 0,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

**Fields:**
- `id`: Unique identifier (UUID)
- `name`: Display name of the artist
- `normalized_name`: Lowercase name for search/matching (unique)
- `bio`: Artist biography
- `image_url`: Profile/avatar image
- `external_id`: ID from external source (YouTube channel ID, Spotify ID)
- `external_source`: Source platform ('youtube', 'spotify', etc.)
- `follower_count`: Number of followers/subscribers
- `verified`: Whether the artist is verified

**Indexes:**
- `normalized_name` for search
- `(external_id, external_source)` for external lookups

**Sample Data:**
- Lofi Girl (13.5M followers)
- C418 (Minecraft composer)
- Daft Punk
- Alan Walker
- Porter Robinson

### 2. Genres Table

Hierarchical genre classification system.

**Schema:**
```sql
CREATE TABLE genres (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    normalized_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    color VARCHAR(7),
    icon VARCHAR(50),
    parent_genre_id UUID REFERENCES genres(id),
    created_at TIMESTAMP
);
```

**Fields:**
- `id`: Unique identifier
- `name`: Genre name
- `normalized_name`: Lowercase for matching
- `description`: Genre description
- `color`: Hex color code for UI (#FF5733)
- `icon`: Emoji or icon identifier (🎸, 🎧, 🎹)
- `parent_genre_id`: Parent genre for hierarchical structure

**Hierarchy Example:**
```
Electronic
├── Techno
├── Trance
└── Dubstep

Rock
Hip Hop
Jazz
```

**Sample Data:**
- Electronic, Rock, Pop, Hip Hop, Jazz, Classical
- Lo-fi, EDM, Indie, Synthwave, Drum & Bass
- Chillhop, House, Ambient, Trap, Vaporwave

### 3. Playlists Table

Music playlists from various sources or user-created.

**Schema:**
```sql
CREATE TABLE playlists (
    id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    cover_image_url TEXT,
    external_id VARCHAR(255),
    external_source VARCHAR(50),
    external_url TEXT,
    is_public BOOLEAN DEFAULT TRUE,
    is_curated BOOLEAN DEFAULT FALSE,
    curator_id UUID REFERENCES users(id),
    total_duration INTEGER DEFAULT 0,
    song_count INTEGER DEFAULT 0,
    play_count INTEGER DEFAULT 0,
    favorite_count INTEGER DEFAULT 0,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

**Fields:**
- `id`: Unique identifier
- `title`: Playlist name
- `description`: Playlist description
- `cover_image_url`: Cover art
- `external_id`: YouTube/Spotify playlist ID
- `external_source`: Source platform
- `external_url`: Full URL to external playlist
- `is_public`: Public visibility
- `is_curated`: Official/curated by platform
- `curator_id`: User who curated it
- `total_duration`: Sum of all song durations (seconds)
- `song_count`: Number of songs (auto-updated by trigger)
- `play_count`: Total plays (auto-updated by trigger)
- `favorite_count`: Number of favorites

**Auto-Updated Fields:**
- `song_count` and `total_duration` automatically updated via triggers when songs added/removed

### 4. Songs Table

Individual music tracks with rich metadata.

**Schema:**
```sql
CREATE TABLE songs (
    id UUID PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    normalized_title VARCHAR(500) NOT NULL,
    duration INTEGER NOT NULL,
    external_id VARCHAR(255),
    external_source VARCHAR(50),
    external_url TEXT,
    audio_url TEXT,
    thumbnail_url TEXT,
    upload_date DATE,
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    tempo DECIMAL(6,2),
    key VARCHAR(10),
    energy DECIMAL(3,2),
    danceability DECIMAL(3,2),
    valence DECIMAL(3,2),
    loudness DECIMAL(6,2),
    is_explicit BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    play_count INTEGER DEFAULT 0,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

**Audio Metadata Fields:**
- `tempo`: BPM (beats per minute) - useful for rhythm games
- `key`: Musical key (C, D#, Fm, etc.)
- `energy`: 0.00 to 1.00 (intensity/activity)
- `danceability`: 0.00 to 1.00 (how suitable for dancing)
- `valence`: 0.00 to 1.00 (musical positivity/happiness)
- `loudness`: Decibels

**Sample Data:**
- "lofi hip hop radio - beats to relax/study to" (85 BPM, energy 0.35)
- "Resonance" by HOME (120 BPM, energy 0.75)
- "Faded" by Alan Walker (90 BPM, energy 0.80)
- "Sweden (Minecraft)" by C418 (60 BPM, energy 0.30)

## Relationship Tables

### 5. Song-Artist Relationship (Many-to-Many)

Links songs to artists with role information.

**Schema:**
```sql
CREATE TABLE song_artists (
    song_id UUID REFERENCES songs(id),
    artist_id UUID REFERENCES artists(id),
    role VARCHAR(50) DEFAULT 'primary',
    order_index INTEGER DEFAULT 0,
    PRIMARY KEY (song_id, artist_id, role)
);
```

**Roles:**
- `primary`: Main artist
- `featured`: Featured artist
- `composer`: Composer/writer
- `producer`: Producer

**Example:**
```
"Shelter" by Porter Robinson ft. Madeon
├── Porter Robinson (primary, order 0)
└── Madeon (featured, order 1)
```

### 6. Song-Genre Relationship (Many-to-Many)

Links songs to genres with relevance scoring.

**Schema:**
```sql
CREATE TABLE song_genres (
    song_id UUID REFERENCES songs(id),
    genre_id UUID REFERENCES genres(id),
    relevance DECIMAL(3,2) DEFAULT 1.00,
    PRIMARY KEY (song_id, genre_id)
);
```

**Relevance:**
- 1.00 = Primary genre
- 0.50-0.99 = Secondary genres
- 0.01-0.49 = Tertiary/minor influence

**Example:**
```
"Nightcall" by Kavinsky
├── Synthwave (1.00)
└── Electronic (0.70)
```

### 7. Playlist-Song Relationship (Many-to-Many with Order)

Songs in playlists with position tracking.

**Schema:**
```sql
CREATE TABLE playlist_songs (
    id UUID PRIMARY KEY,
    playlist_id UUID REFERENCES playlists(id),
    song_id UUID REFERENCES songs(id),
    position INTEGER NOT NULL,
    added_by UUID REFERENCES users(id),
    added_at TIMESTAMP,
    UNIQUE(playlist_id, song_id),
    UNIQUE(playlist_id, position)
);
```

**Features:**
- Position-based ordering
- Track who added the song
- Track when it was added
- Unique constraint prevents duplicates

### 8. Playlist-Genre Relationship (Derived)

Calculated genre distribution for playlists.

**Schema:**
```sql
CREATE TABLE playlist_genres (
    playlist_id UUID REFERENCES playlists(id),
    genre_id UUID REFERENCES genres(id),
    song_count INTEGER DEFAULT 0,
    relevance DECIMAL(3,2) DEFAULT 0.00,
    PRIMARY KEY (playlist_id, genre_id)
);
```

**Calculation:**
- `song_count`: How many songs in playlist have this genre
- `relevance`: Calculated percentage (0.00 to 1.00)

## User Interaction Tables

### 9. User Favorite Songs

**Schema:**
```sql
CREATE TABLE user_favorite_songs (
    user_id UUID REFERENCES users(id),
    song_id UUID REFERENCES songs(id),
    favorited_at TIMESTAMP,
    PRIMARY KEY (user_id, song_id)
);
```

### 10. User Favorite Artists

**Schema:**
```sql
CREATE TABLE user_favorite_artists (
    user_id UUID REFERENCES users(id),
    artist_id UUID REFERENCES artists(id),
    favorited_at TIMESTAMP,
    PRIMARY KEY (user_id, artist_id)
);
```

### 11. User Song Plays (Individual Events)

Tracks every time a user plays a song.

**Schema:**
```sql
CREATE TABLE user_song_plays (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    song_id UUID REFERENCES songs(id),
    playlist_id UUID REFERENCES playlists(id),
    played_at TIMESTAMP,
    duration_played INTEGER,
    completed BOOLEAN DEFAULT FALSE,
    game_session_id UUID REFERENCES game_sessions(id)
);
```

**Fields:**
- `playlist_id`: Context of play (which playlist)
- `duration_played`: How long they listened (seconds)
- `completed`: Did they listen to the end?
- `game_session_id`: If played during a game

**Use Cases:**
- Analytics and listening history
- Personalized recommendations
- Most played songs
- Listening trends over time

### 12. User Song Stats (Aggregated)

Pre-aggregated statistics for performance.

**Schema:**
```sql
CREATE TABLE user_song_stats (
    user_id UUID REFERENCES users(id),
    song_id UUID REFERENCES songs(id),
    play_count INTEGER DEFAULT 0,
    total_duration INTEGER DEFAULT 0,
    first_played_at TIMESTAMP,
    last_played_at TIMESTAMP,
    avg_completion_rate DECIMAL(3,2) DEFAULT 0.00,
    PRIMARY KEY (user_id, song_id)
);
```

**Metrics:**
- `play_count`: Total number of plays
- `total_duration`: Total seconds listened
- `avg_completion_rate`: 0.00 to 1.00 (how often they finish the song)

## Triggers

### 1. Auto-Update Timestamps

```sql
CREATE TRIGGER artists_update_timestamp
BEFORE UPDATE ON artists
FOR EACH ROW
EXECUTE FUNCTION update_artists_timestamp();
```

Updates `updated_at` field automatically on:
- Artists
- Playlists
- Songs

### 2. Auto-Update Playlist Stats

```sql
CREATE TRIGGER playlist_songs_insert_trigger
AFTER INSERT ON playlist_songs
FOR EACH ROW
EXECUTE FUNCTION update_playlist_stats();
```

Automatically updates when songs added/removed:
- `song_count`: Increments/decrements
- `total_duration`: Adds/subtracts song duration
- `updated_at`: Updates timestamp

### 3. Auto-Increment Play Counts

```sql
CREATE TRIGGER song_play_count_trigger
AFTER INSERT ON user_song_plays
FOR EACH ROW
EXECUTE FUNCTION increment_song_play_count();
```

When a user plays a song:
- Song `play_count` increments
- Playlist `play_count` increments (if from playlist)

## Views

### 1. Song Details View

Complete song information with artists and genres.

```sql
CREATE VIEW song_details AS
SELECT
    s.id,
    s.title,
    s.duration,
    s.tempo,
    s.energy,
    s.play_count,
    -- Primary artist
    (SELECT a.name FROM artists a
     JOIN song_artists sa ON sa.artist_id = a.id
     WHERE sa.song_id = s.id AND sa.role = 'primary'
     LIMIT 1) as primary_artist,
    -- All artists as array
    ARRAY(...) as artists,
    -- All genres as array
    ARRAY(...) as genres
FROM songs s;
```

**Usage:**
```sql
SELECT * FROM song_details WHERE title ILIKE '%faded%';
```

### 2. Playlist Details View

Playlist information with genres.

```sql
CREATE VIEW playlist_details AS
SELECT
    p.id,
    p.title,
    p.song_count,
    p.play_count,
    u.username as curator_name,
    -- Primary genre
    (SELECT g.name FROM genres g
     JOIN playlist_genres pg ON pg.genre_id = g.id
     WHERE pg.playlist_id = p.id
     ORDER BY pg.relevance DESC
     LIMIT 1) as primary_genre,
    ARRAY(...) as genres
FROM playlists p
LEFT JOIN users u ON u.id = p.curator_id;
```

### 3. Top Songs View

Most played songs.

```sql
CREATE VIEW top_songs AS
SELECT
    s.id,
    s.title,
    s.play_count,
    (SELECT a.name FROM artists a
     JOIN song_artists sa ON sa.artist_id = a.id
     WHERE sa.song_id = s.id AND sa.role = 'primary'
     LIMIT 1) as artist_name
FROM songs s
WHERE s.is_available = TRUE
ORDER BY s.play_count DESC
LIMIT 100;
```

### 4. User Listening Stats View

Aggregated user listening statistics.

```sql
CREATE VIEW user_listening_stats AS
SELECT
    u.id as user_id,
    u.username,
    COUNT(DISTINCT usp.song_id) as unique_songs_played,
    COUNT(usp.id) as total_plays,
    SUM(usp.duration_played) as total_listening_time,
    COUNT(DISTINCT usp.playlist_id) as playlists_explored
FROM users u
LEFT JOIN user_song_plays usp ON usp.user_id = u.id
GROUP BY u.id, u.username;
```

## Performance Optimization

### Indexes

**Artists:**
- `normalized_name` - for search
- `(external_id, external_source)` - for external lookups

**Songs:**
- `normalized_title` - for search
- `(external_id, external_source)` - for external lookups
- `tempo` - for BPM filtering
- `energy` - for energy-based queries
- `is_available` - for active songs

**Relationships:**
- All foreign keys are indexed
- Composite indexes on (playlist_id, position) for playlist ordering

## Sample Queries

### Get all songs in a playlist with artists

```sql
SELECT
    s.title,
    s.duration,
    ps.position,
    STRING_AGG(a.name, ', ') as artists
FROM playlist_songs ps
JOIN songs s ON s.id = ps.song_id
JOIN song_artists sa ON sa.song_id = s.id
JOIN artists a ON a.id = sa.artist_id
WHERE ps.playlist_id = '...'
GROUP BY s.id, s.title, s.duration, ps.position
ORDER BY ps.position;
```

### Get user's most played songs

```sql
SELECT
    s.title,
    uss.play_count,
    uss.total_duration,
    uss.avg_completion_rate
FROM user_song_stats uss
JOIN songs s ON s.id = uss.song_id
WHERE uss.user_id = '...'
ORDER BY uss.play_count DESC
LIMIT 20;
```

### Find songs by genre and tempo range

```sql
SELECT
    s.title,
    s.tempo,
    s.energy,
    a.name as artist
FROM songs s
JOIN song_genres sg ON sg.song_id = s.id
JOIN genres g ON g.id = sg.genre_id
JOIN song_artists sa ON sa.song_id = s.id AND sa.role = 'primary'
JOIN artists a ON a.id = sa.artist_id
WHERE g.normalized_name = 'synthwave'
  AND s.tempo BETWEEN 100 AND 130
  AND s.is_available = TRUE
ORDER BY s.play_count DESC;
```

### Get playlists by genre

```sql
SELECT
    p.title,
    p.song_count,
    pg.relevance,
    g.name as genre
FROM playlists p
JOIN playlist_genres pg ON pg.playlist_id = p.id
JOIN genres g ON g.id = pg.genre_id
WHERE g.normalized_name = 'electronic'
  AND p.is_public = TRUE
ORDER BY pg.relevance DESC, p.play_count DESC;
```

## Migration Instructions

### 1. Apply the music schema

```bash
psql -U opheleon_user -d opheleon -f database/music_schema.sql
```

### 2. Populate sample data

```bash
cd database
./run-migrations.sh
```

This will run migration `002_populate_music_data.sql`.

### 3. Verify

```sql
-- Check counts
SELECT 'Genres' as table_name, COUNT(*) FROM genres
UNION ALL
SELECT 'Artists', COUNT(*) FROM artists
UNION ALL
SELECT 'Songs', COUNT(*) FROM songs
UNION ALL
SELECT 'Playlists', COUNT(*) FROM playlists;

-- Test views
SELECT * FROM song_details LIMIT 5;
SELECT * FROM top_songs LIMIT 10;
SELECT * FROM user_listening_stats;
```

## Integration with Existing Schema

This music schema integrates with the existing user schema:

**Existing Tables Referenced:**
- `users` - for user relationships
- `game_sessions` - for linking song plays to games
- `playlists` - defined in original schema, enhanced here
- `user_favorite_playlists` - from original schema
- `user_playlist_listens` - from original schema

**New Tables:**
- All artist, song, and genre tables
- Song-artist and song-genre relationships
- User-song and user-artist relationships

## Next Steps

1. **API Endpoints**: Create REST API endpoints for:
   - GET `/api/songs` - List/search songs
   - GET `/api/songs/:id` - Song details
   - GET `/api/artists/:id` - Artist details
   - GET `/api/playlists/:id` - Playlist details with songs
   - POST `/api/users/:id/favorites/songs` - Add favorite song
   - GET `/api/users/:id/stats` - User listening stats

2. **YouTube Integration**: Fetch real songs from YouTube API
   - Extract metadata
   - Generate audio URLs
   - Update song table

3. **Audio Analysis**: Use Madmom or similar for:
   - Tempo detection
   - Beat tracking
   - Energy calculation

4. **Recommendation Engine**:
   - Similar songs based on genre/tempo/energy
   - Personalized recommendations based on listening history
   - Playlist suggestions

5. **Search & Discovery**:
   - Full-text search on songs/artists
   - Genre browsing
   - Mood-based filtering
