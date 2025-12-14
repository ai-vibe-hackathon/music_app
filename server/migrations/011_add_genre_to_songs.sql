-- Add genre support to songs table
-- This allows songs to be tagged with genres from the genres table

-- Add genre_id column to songs table
ALTER TABLE songs
ADD COLUMN genre_id INTEGER;

-- Add foreign key constraint to genres table
ALTER TABLE songs
ADD CONSTRAINT fk_songs_genre
FOREIGN KEY (genre_id)
REFERENCES genres(id)
ON DELETE SET NULL;

-- Create index for better query performance
CREATE INDEX idx_songs_genre_id ON songs(genre_id);

-- Optional: Update some existing songs with sample genre associations
-- (You can customize these based on your data)
UPDATE songs SET genre_id = (SELECT id FROM genres WHERE name = 'Pop' LIMIT 1)
WHERE name LIKE '%Love%' OR name LIKE '%Heart%';

UPDATE songs SET genre_id = (SELECT id FROM genres WHERE name = 'Rock' LIMIT 1)
WHERE name LIKE '%Thunder%' OR name LIKE '%Fire%';

UPDATE songs SET genre_id = (SELECT id FROM genres WHERE name = 'Hip Hop' LIMIT 1)
WHERE name LIKE '%Street%' OR name LIKE '%City%';
