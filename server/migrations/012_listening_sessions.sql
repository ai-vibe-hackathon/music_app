-- Create listening_sessions table for tracking song listening time
CREATE TABLE IF NOT EXISTS listening_sessions (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    playlist_id INTEGER REFERENCES playlists(id) ON DELETE SET NULL,
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP,
    duration_seconds INTEGER DEFAULT 0,
    completion_percentage DECIMAL(5, 2) DEFAULT 0, -- 0.00 to 100.00
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS idx_listening_sessions_user_id ON listening_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_listening_sessions_song_id ON listening_sessions(song_id);
CREATE INDEX IF NOT EXISTS idx_listening_sessions_playlist_id ON listening_sessions(playlist_id);
CREATE INDEX IF NOT EXISTS idx_listening_sessions_started_at ON listening_sessions(started_at);

-- Create user_song_plays table for aggregate statistics
CREATE TABLE IF NOT EXISTS user_song_plays (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    total_plays INTEGER DEFAULT 0,
    total_listen_time_seconds INTEGER DEFAULT 0,
    last_played_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, song_id)
);

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS idx_user_song_plays_user_id ON user_song_plays(user_id);
CREATE INDEX IF NOT EXISTS idx_user_song_plays_song_id ON user_song_plays(song_id);

-- Create function to update user_song_plays when listening_session ends
CREATE OR REPLACE FUNCTION update_user_song_plays()
RETURNS TRIGGER AS $$
BEGIN
    -- Only process when session ends (ended_at is set)
    IF NEW.ended_at IS NOT NULL AND NEW.user_id IS NOT NULL THEN
        INSERT INTO user_song_plays (user_id, song_id, total_plays, total_listen_time_seconds, last_played_at, updated_at)
        VALUES (NEW.user_id, NEW.song_id, 1, NEW.duration_seconds, NEW.ended_at, CURRENT_TIMESTAMP)
        ON CONFLICT (user_id, song_id)
        DO UPDATE SET
            total_plays = user_song_plays.total_plays + 1,
            total_listen_time_seconds = user_song_plays.total_listen_time_seconds + NEW.duration_seconds,
            last_played_at = NEW.ended_at,
            updated_at = CURRENT_TIMESTAMP;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update user_song_plays
DROP TRIGGER IF EXISTS trigger_update_user_song_plays ON listening_sessions;
CREATE TRIGGER trigger_update_user_song_plays
    AFTER INSERT OR UPDATE ON listening_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_user_song_plays();

-- Add indexes to existing user_playlist_listens table if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_playlist_listens') THEN
        BEGIN
            CREATE INDEX IF NOT EXISTS idx_user_playlist_listens_user_id ON user_playlist_listens(user_id);
        EXCEPTION WHEN insufficient_privilege THEN
            RAISE NOTICE 'Skipping index creation for user_playlist_listens - insufficient privileges';
        END;
        BEGIN
            CREATE INDEX IF NOT EXISTS idx_user_playlist_listens_playlist_id ON user_playlist_listens(playlist_id);
        EXCEPTION WHEN insufficient_privilege THEN
            RAISE NOTICE 'Skipping index creation for user_playlist_listens - insufficient privileges';
        END;
    END IF;
END $$;

COMMENT ON TABLE listening_sessions IS 'Tracks individual listening sessions for songs';
COMMENT ON TABLE user_song_plays IS 'Aggregate statistics for user song plays';
COMMENT ON COLUMN listening_sessions.completion_percentage IS 'Percentage of song completed (0-100)';
COMMENT ON COLUMN listening_sessions.duration_seconds IS 'Actual listening duration in seconds';
