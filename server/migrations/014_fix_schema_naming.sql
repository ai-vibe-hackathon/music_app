-- Migration: Fix Schema Column Naming Inconsistencies
-- This migration standardizes column names across tables for consistency

-- ============================================================================
-- GAME SESSIONS TABLE FIXES
-- ============================================================================

-- Add song_id column to reference songs table
ALTER TABLE game_sessions
ADD COLUMN IF NOT EXISTS song_id INTEGER REFERENCES songs(id) ON DELETE SET NULL;

-- Add missing rhythm game columns
ALTER TABLE game_sessions
ADD COLUMN IF NOT EXISTS accuracy NUMERIC(5,2),
ADD COLUMN IF NOT EXISTS max_combo INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS perfect_hits INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS great_hits INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS good_hits INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS missed_hits INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS difficulty VARCHAR(20) DEFAULT 'medium';

-- Rename duration_seconds to duration for consistency
ALTER TABLE game_sessions
RENAME COLUMN duration_seconds TO duration;

-- Update game_type values to match expected format
UPDATE game_sessions
SET game_type = 'rhythm'
WHERE game_type = 'RHYTHM_GAME';

UPDATE game_sessions
SET game_type = 'georunner'
WHERE game_type = 'DINO_GAME';

-- Drop the old constraint
ALTER TABLE game_sessions
DROP CONSTRAINT IF EXISTS game_sessions_game_type_check;

-- Add new constraint with proper values
ALTER TABLE game_sessions
ADD CONSTRAINT game_sessions_game_type_check
CHECK (game_type IN ('rhythm', 'georunner', 'jump'));

-- Create index on song_id for better performance
CREATE INDEX IF NOT EXISTS idx_game_sessions_song_id ON game_sessions(song_id);

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON COLUMN game_sessions.song_id IS 'Reference to songs table (preferred over song_title/song_artist)';
COMMENT ON COLUMN game_sessions.song_title IS 'Deprecated: Use song_id instead. Kept for backward compatibility';
COMMENT ON COLUMN game_sessions.song_artist IS 'Deprecated: Use song_id instead. Kept for backward compatibility';
COMMENT ON COLUMN game_sessions.accuracy IS 'Percentage accuracy (0-100)';
COMMENT ON COLUMN game_sessions.max_combo IS 'Maximum combo achieved during the game';
COMMENT ON COLUMN game_sessions.difficulty IS 'Game difficulty: easy, medium, or hard';

-- ============================================================================
-- MIGRATION COMPLETE
-- ============================================================================

-- Display updated schema
SELECT
    'game_sessions' as table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'game_sessions' AND table_schema = 'public'
ORDER BY ordinal_position;
