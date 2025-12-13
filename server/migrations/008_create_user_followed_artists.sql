-- Migration: Create user_followed_artists table
-- Description: Allows users to follow artists and see artist posts in their feed

-- Create user_followed_artists table
CREATE TABLE IF NOT EXISTS user_followed_artists (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL,
    artist_id INTEGER NOT NULL,
    followed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, artist_id),
    FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_user_followed_artists_user_id ON user_followed_artists(user_id);
CREATE INDEX IF NOT EXISTS idx_user_followed_artists_artist_id ON user_followed_artists(artist_id);
CREATE INDEX IF NOT EXISTS idx_user_followed_artists_followed_at ON user_followed_artists(followed_at DESC);

-- Add some sample data for testing (optional - user can follow artists through the UI)
-- Uncomment the lines below if you want some pre-populated data
-- INSERT INTO user_followed_artists (user_id, artist_id, followed_at) VALUES
-- ('550e8400-e29b-41d4-a716-446655440001', 1, NOW() - INTERVAL '7 days'),  -- User follows The Weeknd
-- ('550e8400-e29b-41d4-a716-446655440001', 2, NOW() - INTERVAL '5 days'),  -- User follows Billie Eilish
-- ('550e8400-e29b-41d4-a716-446655440001', 3, NOW() - INTERVAL '3 days')   -- User follows Drake
-- ON CONFLICT (user_id, artist_id) DO NOTHING;
