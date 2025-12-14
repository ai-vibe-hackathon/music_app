-- Add image_url column to artists table
ALTER TABLE artists
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Add index for faster lookups when filtering by artists with images
CREATE INDEX IF NOT EXISTS idx_artists_image_url ON artists(image_url) WHERE image_url IS NOT NULL;
