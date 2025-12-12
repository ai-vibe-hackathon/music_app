-- Opheleon Database Schema
-- PostgreSQL Schema for User Management

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table - Core user information
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255), -- For future auth implementation
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP WITH TIME ZONE,
    profile_subtitle VARCHAR(100) DEFAULT 'Music Rhythm Master',
    CONSTRAINT username_length CHECK (char_length(username) >= 1 AND char_length(username) <= 20)
);

-- User coins - Tracks user's coin balance and transactions
CREATE TABLE user_coins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    current_balance INTEGER NOT NULL DEFAULT 0 CHECK (current_balance >= 0),
    total_earned INTEGER NOT NULL DEFAULT 0 CHECK (total_earned >= 0),
    total_spent INTEGER NOT NULL DEFAULT 0 CHECK (total_spent >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Coin transactions - Audit log for all coin transactions
CREATE TABLE coin_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('EARN', 'SPEND')),
    amount INTEGER NOT NULL CHECK (amount > 0),
    source VARCHAR(50) NOT NULL, -- e.g., 'RHYTHM_GAME', 'DINO_GAME', 'SHOP_PURCHASE'
    description TEXT,
    metadata JSONB, -- Store game-specific data (score, song_id, etc.)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on coin transactions for efficient querying
CREATE INDEX idx_coin_transactions_user_id ON coin_transactions(user_id);
CREATE INDEX idx_coin_transactions_created_at ON coin_transactions(created_at DESC);

-- User statistics - Gameplay and listening stats
CREATE TABLE user_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_games_played INTEGER NOT NULL DEFAULT 0 CHECK (total_games_played >= 0),
    total_play_time_minutes INTEGER NOT NULL DEFAULT 0 CHECK (total_play_time_minutes >= 0),
    rhythm_game_high_score INTEGER DEFAULT 0,
    rhythm_game_plays INTEGER DEFAULT 0,
    dino_game_high_score INTEGER DEFAULT 0,
    dino_game_plays INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Playlists table - All available playlists in the system
CREATE TABLE playlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_id VARCHAR(100) UNIQUE NOT NULL, -- Maps to frontend playlist IDs like 'top-hits-2025'
    title VARCHAR(255) NOT NULL,
    description TEXT,
    genre VARCHAR(100),
    song_count INTEGER DEFAULT 0,
    cover_emoji VARCHAR(10), -- Store emoji for playlist cover
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for featured playlists
CREATE INDEX idx_playlists_featured ON playlists(is_featured) WHERE is_featured = true;

-- User favorite playlists - Many-to-many relationship
CREATE TABLE user_favorite_playlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    playlist_id UUID NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
    favorited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, playlist_id)
);

-- Create index for efficient favorite lookups
CREATE INDEX idx_user_favorites_user_id ON user_favorite_playlists(user_id);
CREATE INDEX idx_user_favorites_playlist_id ON user_favorite_playlists(playlist_id);

-- User listening history - Track most listened playlists
CREATE TABLE user_playlist_listens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    playlist_id UUID NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
    listen_count INTEGER NOT NULL DEFAULT 1,
    last_listened_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, playlist_id)
);

-- Create index for most listened queries
CREATE INDEX idx_playlist_listens_user_id ON user_playlist_listens(user_id);
CREATE INDEX idx_playlist_listens_count ON user_playlist_listens(listen_count DESC);

-- User preferred genres - Track favorite genres
CREATE TABLE user_genres (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    genre VARCHAR(100) NOT NULL,
    preference_score INTEGER DEFAULT 1, -- Higher = more preferred
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, genre)
);

-- Create index for genre preferences
CREATE INDEX idx_user_genres_user_id ON user_genres(user_id);
CREATE INDEX idx_user_genres_score ON user_genres(preference_score DESC);

-- Game sessions - Track individual game sessions
CREATE TABLE game_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    game_type VARCHAR(50) NOT NULL CHECK (game_type IN ('RHYTHM_GAME', 'DINO_GAME')),
    song_title VARCHAR(255),
    song_artist VARCHAR(255),
    score INTEGER NOT NULL DEFAULT 0,
    duration_seconds INTEGER,
    coins_earned INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT false,
    metadata JSONB, -- Store game-specific data (accuracy, combos, etc.)
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for game sessions
CREATE INDEX idx_game_sessions_user_id ON game_sessions(user_id);
CREATE INDEX idx_game_sessions_game_type ON game_sessions(game_type);
CREATE INDEX idx_game_sessions_started_at ON game_sessions(started_at DESC);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to auto-update updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_coins_updated_at BEFORE UPDATE ON user_coins
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_stats_updated_at BEFORE UPDATE ON user_stats
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_playlists_updated_at BEFORE UPDATE ON playlists
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_genres_updated_at BEFORE UPDATE ON user_genres
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- View for user profile summary (combines data from multiple tables)
CREATE VIEW user_profile_summary AS
SELECT
    u.id,
    u.username,
    u.email,
    u.profile_subtitle,
    u.created_at,
    u.last_login_at,
    uc.current_balance as coins,
    uc.total_earned as total_coins_earned,
    uc.total_spent as total_coins_spent,
    us.total_games_played,
    us.total_play_time_minutes,
    us.rhythm_game_high_score,
    us.dino_game_high_score,
    (
        SELECT json_agg(json_build_object('genre', genre, 'score', preference_score))
        FROM (
            SELECT genre, preference_score
            FROM user_genres ug
            WHERE ug.user_id = u.id
            ORDER BY preference_score DESC
            LIMIT 5
        ) genres
    ) as favorite_genres,
    (
        SELECT json_agg(json_build_object('id', p.external_id, 'title', p.title, 'description', p.description))
        FROM (
            SELECT p.external_id, p.title, p.description
            FROM user_favorite_playlists ufp
            JOIN playlists p ON p.id = ufp.playlist_id
            WHERE ufp.user_id = u.id
            ORDER BY ufp.favorited_at DESC
        ) p
    ) as favorite_playlists,
    (
        SELECT json_build_object('title', p.title, 'listen_count', upl.listen_count)
        FROM user_playlist_listens upl
        JOIN playlists p ON p.id = upl.playlist_id
        WHERE upl.user_id = u.id
        ORDER BY upl.listen_count DESC
        LIMIT 1
    ) as most_listened_playlist
FROM users u
LEFT JOIN user_coins uc ON uc.user_id = u.id
LEFT JOIN user_stats us ON us.user_id = u.id;

-- Materialized view for leaderboards (refresh periodically)
CREATE MATERIALIZED VIEW rhythm_game_leaderboard AS
SELECT
    u.id as user_id,
    u.username,
    us.rhythm_game_high_score as high_score,
    us.rhythm_game_plays as total_plays,
    RANK() OVER (ORDER BY us.rhythm_game_high_score DESC) as rank
FROM users u
JOIN user_stats us ON us.user_id = u.id
WHERE us.rhythm_game_high_score > 0
ORDER BY us.rhythm_game_high_score DESC
LIMIT 100;

CREATE MATERIALIZED VIEW dino_game_leaderboard AS
SELECT
    u.id as user_id,
    u.username,
    us.dino_game_high_score as high_score,
    us.dino_game_plays as total_plays,
    RANK() OVER (ORDER BY us.dino_game_high_score DESC) as rank
FROM users u
JOIN user_stats us ON us.user_id = u.id
WHERE us.dino_game_high_score > 0
ORDER BY us.dino_game_high_score DESC
LIMIT 100;

-- Create indexes on materialized views
CREATE INDEX idx_rhythm_leaderboard_rank ON rhythm_game_leaderboard(rank);
CREATE INDEX idx_dino_leaderboard_rank ON dino_game_leaderboard(rank);

-- Sample data insertion
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured) VALUES
    ('top-hits-2025', 'Top Hits 2025', 'Most popular songs on YouTube', 'Pop', 15, '🔥', true),
    ('pop-classics', 'Pop Classics', 'Timeless pop anthems', 'Pop', 12, '🎵', true),
    ('dance-party', 'Dance Party', 'Get up and move', 'Dance', 18, '💃', true),
    ('chill-vibes', 'Chill Vibes', 'Relax and unwind', 'Chill', 10, '🌊', true),
    ('workout-energy', 'Workout Energy', 'High energy tracks for exercise', 'Electronic', 20, '⚡', true),
    ('indie-favorites', 'Indie Favorites', 'Best indie tracks', 'Indie', 14, '🎸', false);
