-- Add audio file upload support to songs table
ALTER TABLE songs ADD COLUMN IF NOT EXISTS audio_file_path TEXT;
ALTER TABLE songs ADD COLUMN IF NOT EXISTS source_type VARCHAR(20) DEFAULT 'youtube';

-- Make youtube_url nullable since we might have uploaded files instead
ALTER TABLE songs ALTER COLUMN youtube_url DROP NOT NULL;
