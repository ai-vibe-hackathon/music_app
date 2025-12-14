-- Add created_by column to playlists table to track playlist ownership
ALTER TABLE playlists
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_playlists_created_by ON playlists(created_by);

COMMENT ON COLUMN playlists.created_by IS 'User ID of the playlist creator';
