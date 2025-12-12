-- =====================================================
-- OPHELEON MUSIC DATABASE SCHEMA
-- =====================================================
-- Complete schema for playlists, songs, artists, and genres
-- with proper relationships and constraints
-- =====================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ARTISTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS artists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    normalized_name VARCHAR(255) NOT NULL, -- Lowercase for search/matching
    bio TEXT,
    image_url TEXT,
    external_id VARCHAR(255), -- YouTube channel ID, Spotify ID, etc.
    external_source VARCHAR(50), -- 'youtube', 'spotify', etc.
    follower_count INTEGER DEFAULT 0,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(normalized_name),
    UNIQUE(external_id, external_source)
);

-- Index for artist search
CREATE INDEX idx_artists_normalized_name ON artists(normalized_name);
CREATE INDEX idx_artists_external ON artists(external_id, external_source);

-- =====================================================
-- GENRES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS genres (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    normalized_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    color VARCHAR(7), -- Hex color code for UI (#FF5733)
    icon VARCHAR(50), -- Emoji or icon identifier
    parent_genre_id UUID REFERENCES genres(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for genre hierarchy
CREATE INDEX idx_genres_parent ON genres(parent_genre_id);
CREATE INDEX idx_genres_normalized_name ON genres(normalized_name);

-- =====================================================
-- PLAYLISTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS playlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    cover_image_url TEXT,
    external_id VARCHAR(255), -- YouTube playlist ID, Spotify playlist ID
    external_source VARCHAR(50), -- 'youtube', 'spotify', 'custom'
    external_url TEXT, -- Full URL to external playlist
    is_public BOOLEAN DEFAULT TRUE,
    is_curated BOOLEAN DEFAULT FALSE, -- Official/curated playlists
    curator_id UUID REFERENCES users(id) ON DELETE SET NULL, -- User who curated it
    total_duration INTEGER DEFAULT 0, -- Total duration in seconds
    song_count INTEGER DEFAULT 0,
    play_count INTEGER DEFAULT 0,
    favorite_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(external_id, external_source)
);

-- Indexes for playlists
CREATE INDEX idx_playlists_external ON playlists(external_id, external_source);
CREATE INDEX idx_playlists_curator ON playlists(curator_id);
CREATE INDEX idx_playlists_public ON playlists(is_public);
CREATE INDEX idx_playlists_curated ON playlists(is_curated);

-- =====================================================
-- SONGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(500) NOT NULL,
    normalized_title VARCHAR(500) NOT NULL, -- For search
    duration INTEGER NOT NULL, -- Duration in seconds
    external_id VARCHAR(255), -- YouTube video ID, Spotify track ID
    external_source VARCHAR(50), -- 'youtube', 'spotify', etc.
    external_url TEXT, -- Full URL
    audio_url TEXT, -- Direct audio stream URL
    thumbnail_url TEXT,
    upload_date DATE,
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    tempo DECIMAL(6,2), -- BPM (beats per minute)
    key VARCHAR(10), -- Musical key (C, D#, Fm, etc.)
    energy DECIMAL(3,2), -- 0.00 to 1.00
    danceability DECIMAL(3,2), -- 0.00 to 1.00
    valence DECIMAL(3,2), -- 0.00 to 1.00 (musical positivity)
    loudness DECIMAL(6,2), -- In decibels
    is_explicit BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE, -- Track availability status
    play_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(external_id, external_source)
);

-- Indexes for songs
CREATE INDEX idx_songs_external ON songs(external_id, external_source);
CREATE INDEX idx_songs_normalized_title ON songs(normalized_title);
CREATE INDEX idx_songs_tempo ON songs(tempo);
CREATE INDEX idx_songs_energy ON songs(energy);
CREATE INDEX idx_songs_available ON songs(is_available);

-- =====================================================
-- SONG-ARTIST RELATIONSHIP (Many-to-Many)
-- =====================================================
CREATE TABLE IF NOT EXISTS song_artists (
    song_id UUID REFERENCES songs(id) ON DELETE CASCADE,
    artist_id UUID REFERENCES artists(id) ON DELETE CASCADE,
    role VARCHAR(50) DEFAULT 'primary', -- 'primary', 'featured', 'composer', 'producer'
    order_index INTEGER DEFAULT 0, -- For ordering multiple artists
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (song_id, artist_id, role)
);

-- Indexes for song-artist relationships
CREATE INDEX idx_song_artists_song ON song_artists(song_id);
CREATE INDEX idx_song_artists_artist ON song_artists(artist_id);
CREATE INDEX idx_song_artists_role ON song_artists(role);

-- =====================================================
-- SONG-GENRE RELATIONSHIP (Many-to-Many)
-- =====================================================
CREATE TABLE IF NOT EXISTS song_genres (
    song_id UUID REFERENCES songs(id) ON DELETE CASCADE,
    genre_id UUID REFERENCES genres(id) ON DELETE CASCADE,
    relevance DECIMAL(3,2) DEFAULT 1.00, -- 0.00 to 1.00 (how relevant is this genre)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (song_id, genre_id)
);

-- Indexes for song-genre relationships
CREATE INDEX idx_song_genres_song ON song_genres(song_id);
CREATE INDEX idx_song_genres_genre ON song_genres(genre_id);
CREATE INDEX idx_song_genres_relevance ON song_genres(relevance);

-- =====================================================
-- PLAYLIST-SONG RELATIONSHIP (Many-to-Many with order)
-- =====================================================
CREATE TABLE IF NOT EXISTS playlist_songs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE,
    song_id UUID REFERENCES songs(id) ON DELETE CASCADE,
    position INTEGER NOT NULL, -- Order in playlist
    added_by UUID REFERENCES users(id) ON DELETE SET NULL, -- User who added it
    added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(playlist_id, song_id),
    UNIQUE(playlist_id, position)
);

-- Indexes for playlist-song relationships
CREATE INDEX idx_playlist_songs_playlist ON playlist_songs(playlist_id);
CREATE INDEX idx_playlist_songs_song ON playlist_songs(song_id);
CREATE INDEX idx_playlist_songs_position ON playlist_songs(playlist_id, position);
CREATE INDEX idx_playlist_songs_added_by ON playlist_songs(added_by);

-- =====================================================
-- PLAYLIST-GENRE RELATIONSHIP (Derived from songs)
-- =====================================================
CREATE TABLE IF NOT EXISTS playlist_genres (
    playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE,
    genre_id UUID REFERENCES genres(id) ON DELETE CASCADE,
    song_count INTEGER DEFAULT 0, -- How many songs in this playlist have this genre
    relevance DECIMAL(3,2) DEFAULT 0.00, -- Calculated relevance (0.00 to 1.00)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (playlist_id, genre_id)
);

-- Indexes for playlist-genre relationships
CREATE INDEX idx_playlist_genres_playlist ON playlist_genres(playlist_id);
CREATE INDEX idx_playlist_genres_genre ON playlist_genres(genre_id);

-- =====================================================
-- USER-PLAYLIST RELATIONSHIPS (Favorites, Follows, etc.)
-- =====================================================
-- User Favorite Playlists (already exists in main schema, kept for reference)
CREATE TABLE IF NOT EXISTS user_favorite_playlists (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE,
    favorited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, playlist_id)
);

CREATE INDEX idx_user_fav_playlists_user ON user_favorite_playlists(user_id);
CREATE INDEX idx_user_fav_playlists_playlist ON user_favorite_playlists(playlist_id);

-- User Playlist Listens (already exists in main schema)
CREATE TABLE IF NOT EXISTS user_playlist_listens (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE,
    listen_count INTEGER DEFAULT 0,
    last_listened_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    total_time_seconds INTEGER DEFAULT 0, -- Total time spent listening
    PRIMARY KEY (user_id, playlist_id)
);

CREATE INDEX idx_user_playlist_listens_user ON user_playlist_listens(user_id);
CREATE INDEX idx_user_playlist_listens_playlist ON user_playlist_listens(playlist_id);

-- =====================================================
-- USER-SONG RELATIONSHIPS
-- =====================================================
-- User Favorite Songs
CREATE TABLE IF NOT EXISTS user_favorite_songs (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    song_id UUID REFERENCES songs(id) ON DELETE CASCADE,
    favorited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, song_id)
);

CREATE INDEX idx_user_fav_songs_user ON user_favorite_songs(user_id);
CREATE INDEX idx_user_fav_songs_song ON user_favorite_songs(song_id);

-- User Song Plays
CREATE TABLE IF NOT EXISTS user_song_plays (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    song_id UUID REFERENCES songs(id) ON DELETE CASCADE,
    playlist_id UUID REFERENCES playlists(id) ON DELETE SET NULL, -- Context of play
    played_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    duration_played INTEGER, -- How long they listened (seconds)
    completed BOOLEAN DEFAULT FALSE, -- Did they listen to the end?
    game_session_id UUID REFERENCES game_sessions(id) ON DELETE SET NULL -- If from game
);

CREATE INDEX idx_user_song_plays_user ON user_song_plays(user_id);
CREATE INDEX idx_user_song_plays_song ON user_song_plays(song_id);
CREATE INDEX idx_user_song_plays_playlist ON user_song_plays(playlist_id);
CREATE INDEX idx_user_song_plays_time ON user_song_plays(played_at);

-- User Song Play Stats (Aggregated)
CREATE TABLE IF NOT EXISTS user_song_stats (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    song_id UUID REFERENCES songs(id) ON DELETE CASCADE,
    play_count INTEGER DEFAULT 0,
    total_duration INTEGER DEFAULT 0, -- Total seconds listened
    first_played_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_played_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    avg_completion_rate DECIMAL(3,2) DEFAULT 0.00, -- 0.00 to 1.00
    PRIMARY KEY (user_id, song_id)
);

CREATE INDEX idx_user_song_stats_user ON user_song_stats(user_id);
CREATE INDEX idx_user_song_stats_song ON user_song_stats(song_id);

-- =====================================================
-- USER-ARTIST RELATIONSHIPS
-- =====================================================
-- User Favorite Artists
CREATE TABLE IF NOT EXISTS user_favorite_artists (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    artist_id UUID REFERENCES artists(id) ON DELETE CASCADE,
    favorited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, artist_id)
);

CREATE INDEX idx_user_fav_artists_user ON user_favorite_artists(user_id);
CREATE INDEX idx_user_fav_artists_artist ON user_favorite_artists(artist_id);

-- =====================================================
-- USER-CREATED PLAYLISTS
-- =====================================================
CREATE TABLE IF NOT EXISTS user_playlists (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE,
    is_owner BOOLEAN DEFAULT TRUE,
    is_collaborative BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, playlist_id)
);

CREATE INDEX idx_user_playlists_user ON user_playlists(user_id);
CREATE INDEX idx_user_playlists_playlist ON user_playlists(playlist_id);

-- =====================================================
-- TRIGGERS FOR AUTO-UPDATING TIMESTAMPS
-- =====================================================

-- Artists updated_at trigger
CREATE OR REPLACE FUNCTION update_artists_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER artists_update_timestamp
BEFORE UPDATE ON artists
FOR EACH ROW
EXECUTE FUNCTION update_artists_timestamp();

-- Playlists updated_at trigger
CREATE OR REPLACE FUNCTION update_playlists_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER playlists_update_timestamp
BEFORE UPDATE ON playlists
FOR EACH ROW
EXECUTE FUNCTION update_playlists_timestamp();

-- Songs updated_at trigger
CREATE OR REPLACE FUNCTION update_songs_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER songs_update_timestamp
BEFORE UPDATE ON songs
FOR EACH ROW
EXECUTE FUNCTION update_songs_timestamp();

-- =====================================================
-- TRIGGERS FOR AUTO-UPDATING PLAYLIST STATS
-- =====================================================

-- Update playlist song_count and total_duration when songs are added/removed
CREATE OR REPLACE FUNCTION update_playlist_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE playlists
        SET
            song_count = song_count + 1,
            total_duration = total_duration + (SELECT duration FROM songs WHERE id = NEW.song_id),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.playlist_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE playlists
        SET
            song_count = song_count - 1,
            total_duration = total_duration - (SELECT duration FROM songs WHERE id = OLD.song_id),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = OLD.playlist_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER playlist_songs_insert_trigger
AFTER INSERT ON playlist_songs
FOR EACH ROW
EXECUTE FUNCTION update_playlist_stats();

CREATE TRIGGER playlist_songs_delete_trigger
AFTER DELETE ON playlist_songs
FOR EACH ROW
EXECUTE FUNCTION update_playlist_stats();

-- =====================================================
-- TRIGGERS FOR UPDATING PLAY COUNTS
-- =====================================================

-- Update song play_count when user plays song
CREATE OR REPLACE FUNCTION increment_song_play_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE songs
    SET play_count = play_count + 1
    WHERE id = NEW.song_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER song_play_count_trigger
AFTER INSERT ON user_song_plays
FOR EACH ROW
EXECUTE FUNCTION increment_song_play_count();

-- Update playlist play_count when user plays from playlist
CREATE OR REPLACE FUNCTION increment_playlist_play_count()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.playlist_id IS NOT NULL THEN
        UPDATE playlists
        SET play_count = play_count + 1
        WHERE id = NEW.playlist_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER playlist_play_count_trigger
AFTER INSERT ON user_song_plays
FOR EACH ROW
EXECUTE FUNCTION increment_playlist_play_count();

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- Complete song details with artists and genres
CREATE OR REPLACE VIEW song_details AS
SELECT
    s.id,
    s.title,
    s.duration,
    s.external_id,
    s.external_source,
    s.external_url,
    s.audio_url,
    s.thumbnail_url,
    s.tempo,
    s.energy,
    s.play_count,
    s.created_at,
    -- Primary artist
    (SELECT a.name
     FROM artists a
     JOIN song_artists sa ON sa.artist_id = a.id
     WHERE sa.song_id = s.id AND sa.role = 'primary'
     ORDER BY sa.order_index
     LIMIT 1) as primary_artist,
    -- All artists as array
    ARRAY(
        SELECT a.name
        FROM artists a
        JOIN song_artists sa ON sa.artist_id = a.id
        WHERE sa.song_id = s.id
        ORDER BY sa.order_index
    ) as artists,
    -- All genres as array
    ARRAY(
        SELECT g.name
        FROM genres g
        JOIN song_genres sg ON sg.genre_id = g.id
        WHERE sg.song_id = s.id
        ORDER BY sg.relevance DESC
    ) as genres
FROM songs s;

-- Playlist details with songs
CREATE OR REPLACE VIEW playlist_details AS
SELECT
    p.id,
    p.title,
    p.description,
    p.cover_image_url,
    p.external_source,
    p.is_public,
    p.is_curated,
    p.total_duration,
    p.song_count,
    p.play_count,
    p.favorite_count,
    p.created_at,
    -- Curator info
    u.username as curator_name,
    -- Primary genre
    (SELECT g.name
     FROM genres g
     JOIN playlist_genres pg ON pg.genre_id = g.id
     WHERE pg.playlist_id = p.id
     ORDER BY pg.relevance DESC
     LIMIT 1) as primary_genre,
    -- All genres as array
    ARRAY(
        SELECT g.name
        FROM genres g
        JOIN playlist_genres pg ON pg.genre_id = g.id
        WHERE pg.playlist_id = p.id
        ORDER BY pg.relevance DESC
    ) as genres
FROM playlists p
LEFT JOIN users u ON u.id = p.curator_id;

-- Top songs by play count
CREATE OR REPLACE VIEW top_songs AS
SELECT
    s.id,
    s.title,
    s.play_count,
    s.thumbnail_url,
    (SELECT a.name
     FROM artists a
     JOIN song_artists sa ON sa.artist_id = a.id
     WHERE sa.song_id = s.id AND sa.role = 'primary'
     ORDER BY sa.order_index
     LIMIT 1) as artist_name
FROM songs s
WHERE s.is_available = TRUE
ORDER BY s.play_count DESC
LIMIT 100;

-- Top playlists by play count
CREATE OR REPLACE VIEW top_playlists AS
SELECT
    p.id,
    p.title,
    p.cover_image_url,
    p.song_count,
    p.play_count,
    p.favorite_count,
    u.username as curator_name
FROM playlists p
LEFT JOIN users u ON u.id = p.curator_id
WHERE p.is_public = TRUE
ORDER BY p.play_count DESC
LIMIT 100;

-- User listening stats
CREATE OR REPLACE VIEW user_listening_stats AS
SELECT
    u.id as user_id,
    u.username,
    COUNT(DISTINCT usp.song_id) as unique_songs_played,
    COUNT(usp.id) as total_plays,
    SUM(usp.duration_played) as total_listening_time,
    COUNT(DISTINCT usp.playlist_id) as playlists_explored,
    (SELECT COUNT(*) FROM user_favorite_songs WHERE user_id = u.id) as favorite_songs_count,
    (SELECT COUNT(*) FROM user_favorite_artists WHERE user_id = u.id) as favorite_artists_count,
    (SELECT COUNT(*) FROM user_favorite_playlists WHERE user_id = u.id) as favorite_playlists_count
FROM users u
LEFT JOIN user_song_plays usp ON usp.user_id = u.id
GROUP BY u.id, u.username;

-- =====================================================
-- COMMENTS
-- =====================================================
COMMENT ON TABLE artists IS 'Music artists/performers/bands';
COMMENT ON TABLE genres IS 'Music genres with hierarchical support';
COMMENT ON TABLE playlists IS 'Music playlists from various sources';
COMMENT ON TABLE songs IS 'Individual songs/tracks with metadata';
COMMENT ON TABLE song_artists IS 'Many-to-many: Songs can have multiple artists';
COMMENT ON TABLE song_genres IS 'Many-to-many: Songs can belong to multiple genres';
COMMENT ON TABLE playlist_songs IS 'Songs in playlists with ordering';
COMMENT ON TABLE playlist_genres IS 'Calculated genre distribution for playlists';
COMMENT ON TABLE user_favorite_songs IS 'User favorite songs';
COMMENT ON TABLE user_favorite_artists IS 'User favorite artists';
COMMENT ON TABLE user_song_plays IS 'Individual song play events';
COMMENT ON TABLE user_song_stats IS 'Aggregated user song statistics';
