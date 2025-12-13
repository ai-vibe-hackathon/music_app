-- Create rhythm_notes table to store game note patterns
CREATE TABLE IF NOT EXISTS rhythm_notes (
  id SERIAL PRIMARY KEY,
  song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  difficulty VARCHAR(20) NOT NULL DEFAULT 'medium',
  notes JSONB NOT NULL, -- Store array of note objects
  note_count INTEGER NOT NULL,
  duration INTEGER, -- Song duration in seconds
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

  -- Ensure one note pattern per song per difficulty
  UNIQUE(song_id, difficulty)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_rhythm_notes_song_difficulty
  ON rhythm_notes(song_id, difficulty);

-- Add trigger for updated_at
DROP TRIGGER IF EXISTS update_rhythm_notes_updated_at ON rhythm_notes;
CREATE TRIGGER update_rhythm_notes_updated_at
  BEFORE UPDATE ON rhythm_notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Optional: Add metadata column for future features
ALTER TABLE rhythm_notes ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

COMMENT ON TABLE rhythm_notes IS 'Stores rhythm game note patterns for songs';
COMMENT ON COLUMN rhythm_notes.notes IS 'JSONB array of note objects with time, lane, type properties';
COMMENT ON COLUMN rhythm_notes.metadata IS 'Additional data like creator_id, play_count, avg_score, etc.';
