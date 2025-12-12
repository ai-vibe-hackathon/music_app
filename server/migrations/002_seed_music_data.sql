-- Seed data for genres
INSERT INTO genres (name, description, icon, is_featured) VALUES
  ('Pop', 'Popular mainstream music', '🎤', true),
  ('Rock', 'Rock and alternative music', '🎸', true),
  ('Hip Hop', 'Hip hop and rap music', '🎧', true),
  ('Electronic', 'Electronic and dance music', '🎹', true),
  ('Jazz', 'Jazz and blues music', '🎺', true),
  ('Classical', 'Classical and orchestral music', '🎻', false),
  ('R&B', 'Rhythm and blues', '🎵', true),
  ('Country', 'Country and folk music', '🤠', false),
  ('Indie', 'Independent and alternative', '🎨', true),
  ('Latin', 'Latin and reggaeton', '💃', false),
  ('K-Pop', 'Korean pop music', '🌟', true),
  ('Metal', 'Heavy metal and hard rock', '⚡', false)
ON CONFLICT (name) DO NOTHING;

-- Seed data for artists
INSERT INTO artists (name, genre, icon, bio, is_featured) VALUES
  ('The Weeknd', 'R&B', '🌙', 'Canadian singer and songwriter known for atmospheric R&B', true),
  ('Taylor Swift', 'Pop', '✨', 'Award-winning pop and country artist', true),
  ('Drake', 'Hip Hop', '🦉', 'Canadian rapper and global music icon', true),
  ('Dua Lipa', 'Pop', '💋', 'British pop sensation', true),
  ('Bad Bunny', 'Latin', '🐰', 'Puerto Rican reggaeton superstar', true),
  ('Billie Eilish', 'Indie', '💚', 'Genre-defying alternative pop artist', true),
  ('Ed Sheeran', 'Pop', '🎸', 'British singer-songwriter', false),
  ('Ariana Grande', 'Pop', '☁️', 'Powerhouse pop vocalist', true),
  ('Post Malone', 'Hip Hop', '⭐', 'Genre-blending hip hop artist', false),
  ('Olivia Rodrigo', 'Pop', '🦋', 'Gen Z pop-rock sensation', true),
  ('BTS', 'K-Pop', '💜', 'Global K-pop phenomenon', true),
  ('Coldplay', 'Rock', '🌈', 'British rock band', false),
  ('SZA', 'R&B', '🌺', 'Contemporary R&B artist', true),
  ('Harry Styles', 'Pop', '🍉', 'Former One Direction member turned solo artist', true),
  ('Travis Scott', 'Hip Hop', '🌵', 'Houston rapper and producer', false)
ON CONFLICT DO NOTHING;

-- Seed data for playlists
INSERT INTO playlists (name, description, icon, genre_id, is_featured) VALUES
  ('Top Hits 2025', 'The hottest tracks dominating the charts right now', '🔥',
    (SELECT id FROM genres WHERE name = 'Pop'), true),
  ('Workout Motivation', 'High-energy tracks to power through your workout', '💪',
    (SELECT id FROM genres WHERE name = 'Hip Hop'), true),
  ('Chill Vibes', 'Relaxing tracks for studying or unwinding', '🌊',
    (SELECT id FROM genres WHERE name = 'Indie'), true),
  ('Party Anthems', 'Turn up the volume with these party favorites', '🎉',
    (SELECT id FROM genres WHERE name = 'Electronic'), true),
  ('Road Trip Classics', 'Perfect songs for your next road adventure', '🚗',
    (SELECT id FROM genres WHERE name = 'Rock'), false),
  ('Late Night R&B', 'Smooth R&B for late night vibes', '🌃',
    (SELECT id FROM genres WHERE name = 'R&B'), true),
  ('Indie Discoveries', 'Hidden gems from indie artists', '💎',
    (SELECT id FROM genres WHERE name = 'Indie'), true),
  ('K-Pop Essentials', 'Must-listen K-pop tracks', '🎌',
    (SELECT id FROM genres WHERE name = 'K-Pop'), true),
  ('Latin Heat', 'Hot Latin and reggaeton hits', '🔥',
    (SELECT id FROM genres WHERE name = 'Latin'), false),
  ('Focus Flow', 'Instrumental tracks for deep focus', '🧠',
    (SELECT id FROM genres WHERE name = 'Electronic'), false)
ON CONFLICT DO NOTHING;

-- Note: You'll need to add actual songs with real YouTube URLs
-- This is just sample structure
INSERT INTO songs (name, artist_id, youtube_url, difficulty, is_featured) VALUES
  ('Blinding Lights',
    (SELECT id FROM artists WHERE name = 'The Weeknd'),
    'https://www.youtube.com/watch?v=4NRXx6U8ABQ', 'medium', true),
  ('Anti-Hero',
    (SELECT id FROM artists WHERE name = 'Taylor Swift'),
    'https://www.youtube.com/watch?v=b1kbLwvqugk', 'easy', true),
  ('One Dance',
    (SELECT id FROM artists WHERE name = 'Drake'),
    'https://www.youtube.com/watch?v=kffacxfA7G4', 'medium', true),
  ('Levitating',
    (SELECT id FROM artists WHERE name = 'Dua Lipa'),
    'https://www.youtube.com/watch?v=TUVcZfQe-Kw', 'medium', true),
  ('bad guy',
    (SELECT id FROM artists WHERE name = 'Billie Eilish'),
    'https://www.youtube.com/watch?v=DyDfgMOUjCI', 'hard', true),
  ('Shape of You',
    (SELECT id FROM artists WHERE name = 'Ed Sheeran'),
    'https://www.youtube.com/watch?v=JGwWNGJdvx8', 'easy', false),
  ('thank u, next',
    (SELECT id FROM artists WHERE name = 'Ariana Grande'),
    'https://www.youtube.com/watch?v=gl1aHhXnN1k', 'medium', true),
  ('good 4 u',
    (SELECT id FROM artists WHERE name = 'Olivia Rodrigo'),
    'https://www.youtube.com/watch?v=gNi_6U5Pm_o', 'hard', true),
  ('Kill This Love',
    (SELECT id FROM artists WHERE name = 'BTS'),
    'https://www.youtube.com/watch?v=2S24-y0Ij3Y', 'hard', false),
  ('As It Was',
    (SELECT id FROM artists WHERE name = 'Harry Styles'),
    'https://www.youtube.com/watch?v=H5v3kku4y6Q', 'medium', true)
ON CONFLICT DO NOTHING;

-- Add songs to playlists
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT
  p.id,
  s.id,
  ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY s.id)
FROM playlists p
CROSS JOIN songs s
WHERE p.name = 'Top Hits 2025' AND s.is_featured = true
ON CONFLICT (playlist_id, song_id) DO NOTHING;

INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT
  p.id,
  s.id,
  ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY s.id)
FROM playlists p
CROSS JOIN songs s
WHERE p.name = 'Workout Motivation' AND s.difficulty IN ('hard', 'medium')
LIMIT 8
ON CONFLICT (playlist_id, song_id) DO NOTHING;

INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT
  p.id,
  s.id,
  ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY s.id)
FROM playlists p
CROSS JOIN songs s
WHERE p.name = 'Chill Vibes' AND s.difficulty = 'easy'
ON CONFLICT (playlist_id, song_id) DO NOTHING;
