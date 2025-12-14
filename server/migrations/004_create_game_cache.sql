-- Migration: Create game cache table for storing extracted audio and generated notes
-- This allows us to cache YouTube audio extractions and rhythm game notes

CREATE TABLE IF NOT EXISTS game_cache (
  id SERIAL PRIMARY KEY,
  youtube_url VARCHAR(500) NOT NULL,
  game_type VARCHAR(50) NOT NULL, -- 'rhythm-game', 'dino-game', 'jump-game'
  difficulty VARCHAR(20) DEFAULT 'medium', -- 'easy', 'medium', 'hard'

  -- Video metadata
  video_title VARCHAR(500),
  video_duration INTEGER, -- in seconds

  -- Cached audio data
  audio_url TEXT, -- URL to cached audio file or stream
  audio_format VARCHAR(50), -- 'mp3', 'webm', etc.

  -- Game-specific data (stored as JSON)
  game_data JSONB, -- For rhythm game: notes array, for other games: obstacles, etc.

  -- Cache metadata
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  access_count INTEGER DEFAULT 0,

  -- Constraints
  UNIQUE(youtube_url, game_type, difficulty)
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_game_cache_lookup
ON game_cache(youtube_url, game_type, difficulty);

-- Index for cache cleanup (remove least recently used)
CREATE INDEX IF NOT EXISTS idx_game_cache_lru
ON game_cache(last_accessed_at);

COMMENT ON TABLE game_cache IS 'Caches extracted YouTube audio and generated game data to avoid re-processing';
COMMENT ON COLUMN game_cache.game_data IS 'JSON object containing game-specific data like notes, obstacles, etc.';
