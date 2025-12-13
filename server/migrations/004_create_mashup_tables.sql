-- Add audio analysis columns to songs table
ALTER TABLE songs
ADD COLUMN IF NOT EXISTS bpm DECIMAL(6, 2),
ADD COLUMN IF NOT EXISTS musical_key VARCHAR(10),
ADD COLUMN IF NOT EXISTS energy DECIMAL(3, 2),
ADD COLUMN IF NOT EXISTS tempo VARCHAR(20),
ADD COLUMN IF NOT EXISTS analyzed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS stems_generated BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS stems_path TEXT;

-- Create mashups table
CREATE TABLE IF NOT EXISTS mashups (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  song1_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  song2_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  -- Which song provides vocals (1 or 2)
  vocal_source INTEGER NOT NULL CHECK (vocal_source IN (1, 2)),
  -- Which song provides instrumentals (1 or 2)
  instrumental_source INTEGER NOT NULL CHECK (instrumental_source IN (1, 2)),
  -- Storage path for generated mashup
  audio_path TEXT,
  -- Processing status: pending, processing, completed, failed
  status VARCHAR(20) DEFAULT 'pending',
  error_message TEXT,
  duration INTEGER,
  plays_count INTEGER DEFAULT 0,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT different_songs CHECK (song1_id != song2_id),
  CONSTRAINT valid_sources CHECK (
    (vocal_source = 1 AND instrumental_source = 2) OR
    (vocal_source = 2 AND instrumental_source = 1)
  )
);

-- Create song_stems table to store separated audio tracks
CREATE TABLE IF NOT EXISTS song_stems (
  id SERIAL PRIMARY KEY,
  song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  stem_type VARCHAR(20) NOT NULL CHECK (stem_type IN ('vocals', 'bass', 'drums', 'other', 'instrumental')),
  file_path TEXT NOT NULL,
  file_size_bytes BIGINT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(song_id, stem_type)
);

-- Create mashup_likes table for user favorites
CREATE TABLE IF NOT EXISTS mashup_likes (
  id SERIAL PRIMARY KEY,
  mashup_id INTEGER NOT NULL REFERENCES mashups(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(mashup_id, user_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_songs_bpm ON songs(bpm);
CREATE INDEX IF NOT EXISTS idx_songs_musical_key ON songs(musical_key);
CREATE INDEX IF NOT EXISTS idx_songs_analyzed ON songs(analyzed_at);
CREATE INDEX IF NOT EXISTS idx_mashups_song1 ON mashups(song1_id);
CREATE INDEX IF NOT EXISTS idx_mashups_song2 ON mashups(song2_id);
CREATE INDEX IF NOT EXISTS idx_mashups_status ON mashups(status);
CREATE INDEX IF NOT EXISTS idx_mashups_created_by ON mashups(created_by);
CREATE INDEX IF NOT EXISTS idx_song_stems_song_id ON song_stems(song_id);
CREATE INDEX IF NOT EXISTS idx_mashup_likes_mashup_id ON mashup_likes(mashup_id);
CREATE INDEX IF NOT EXISTS idx_mashup_likes_user_id ON mashup_likes(user_id);

-- Add updated_at trigger for mashups
DROP TRIGGER IF EXISTS update_mashups_updated_at ON mashups;
CREATE TRIGGER update_mashups_updated_at BEFORE UPDATE ON mashups
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to find compatible songs for mashup
CREATE OR REPLACE FUNCTION find_compatible_songs(
  target_song_id INTEGER,
  bpm_tolerance DECIMAL DEFAULT 5.0,
  limit_count INTEGER DEFAULT 10
)
RETURNS TABLE (
  song_id INTEGER,
  song_name VARCHAR(255),
  artist_name VARCHAR(255),
  bpm DECIMAL(6, 2),
  musical_key VARCHAR(10),
  bpm_diff DECIMAL(6, 2),
  key_match BOOLEAN,
  compatibility_score DECIMAL(5, 2)
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    s.id,
    s.name,
    a.name as artist_name,
    s.bpm,
    s.musical_key,
    ABS(s.bpm - target.bpm) as bpm_diff,
    (s.musical_key = target.musical_key) as key_match,
    -- Compatibility score: 100 for perfect key match, decreases with BPM difference
    CASE
      WHEN s.musical_key = target.musical_key THEN
        100 - (ABS(s.bpm - target.bpm) * 2)
      ELSE
        50 - (ABS(s.bpm - target.bpm) * 2)
    END as compatibility_score
  FROM songs s
  LEFT JOIN artists a ON s.artist_id = a.id
  CROSS JOIN (
    SELECT bpm, musical_key
    FROM songs
    WHERE id = target_song_id
  ) target
  WHERE s.id != target_song_id
    AND s.bpm IS NOT NULL
    AND s.musical_key IS NOT NULL
    AND ABS(s.bpm - target.bpm) <= bpm_tolerance
    AND s.stems_generated = true -- Only songs with stems can be used for mashup
  ORDER BY compatibility_score DESC, bpm_diff ASC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE mashups IS 'Stores user-generated song mashups combining vocals from one song with instrumentals from another';
COMMENT ON TABLE song_stems IS 'Stores separated audio stems (vocals, bass, drums, etc.) for each song';
COMMENT ON COLUMN songs.bpm IS 'Beats per minute, detected via audio analysis';
COMMENT ON COLUMN songs.musical_key IS 'Musical key (e.g., C, Am, D#m), detected via audio analysis';
COMMENT ON COLUMN songs.stems_generated IS 'Whether AI stem separation has been performed';
