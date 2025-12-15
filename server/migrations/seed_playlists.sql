-- Seed Playlists for Opheleon Discover Page
-- This script creates featured playlists with diverse genres and curated songs

-- Clear existing playlists (optional - comment out if you want to keep existing)
-- DELETE FROM playlist_songs;
-- DELETE FROM playlists;

-- 1. Pop Hits Playlist
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured, created_by)
VALUES (
  'playlist_pop_hits_2024',
  'Pop Perfection',
  'The hottest pop tracks that define modern music. From chart-toppers to instant classics.',
  'Pop',
  8,
  '🎤',
  true,
  NULL
) ON CONFLICT (external_id) DO NOTHING;

-- Add songs to Pop Hits
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT p.id, s.id, ROW_NUMBER() OVER (ORDER BY s.id) - 1
FROM playlists p
CROSS JOIN (
  SELECT id FROM songs WHERE id IN (1, 2, 4, 6, 10, 12, 13, 21)
) s
WHERE p.external_id = 'playlist_pop_hits_2024'
ON CONFLICT (playlist_id, song_id) DO NOTHING;

-- 2. Chill Vibes Playlist
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured, created_by)
VALUES (
  'playlist_chill_vibes',
  'Chill Vibes',
  'Relaxing beats and smooth melodies for unwinding and focus time.',
  'Chill',
  7,
  '🌙',
  true,
  NULL
) ON CONFLICT (external_id) DO NOTHING;

-- Add songs to Chill Vibes
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT p.id, s.id, ROW_NUMBER() OVER (ORDER BY s.id) - 1
FROM playlists p
CROSS JOIN (
  SELECT id FROM songs WHERE id IN (1, 5, 16, 19, 26, 28, 29)
) s
WHERE p.external_id = 'playlist_chill_vibes'
ON CONFLICT (playlist_id, song_id) DO NOTHING;

-- 3. Dance Party Playlist
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured, created_by)
VALUES (
  'playlist_dance_party',
  'Dance All Night',
  'High-energy dance tracks to keep the party going. Turn up the volume!',
  'Dance',
  6,
  '💃',
  true,
  NULL
) ON CONFLICT (external_id) DO NOTHING;

-- Add songs to Dance Party
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT p.id, s.id, ROW_NUMBER() OVER (ORDER BY s.id) - 1
FROM playlists p
CROSS JOIN (
  SELECT id FROM songs WHERE id IN (3, 4, 9, 20, 21, 22)
) s
WHERE p.external_id = 'playlist_dance_party'
ON CONFLICT (playlist_id, song_id) DO NOTHING;

-- 4. Hip-Hop Essentials Playlist
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured, created_by)
VALUES (
  'playlist_hiphop_essentials',
  'Hip-Hop Essentials',
  'Essential hip-hop tracks from the biggest artists in the game.',
  'Hip-Hop',
  5,
  '🎧',
  true,
  NULL
) ON CONFLICT (external_id) DO NOTHING;

-- Add songs to Hip-Hop Essentials
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT p.id, s.id, ROW_NUMBER() OVER (ORDER BY s.id) - 1
FROM playlists p
CROSS JOIN (
  SELECT id FROM songs WHERE id IN (3, 17, 18, 34, 40)
) s
WHERE p.external_id = 'playlist_hiphop_essentials'
ON CONFLICT (playlist_id, song_id) DO NOTHING;

-- 5. Indie Favorites Playlist
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured, created_by)
VALUES (
  'playlist_indie_faves',
  'Indie Gems',
  'Hidden gems and indie favorites for the discerning listener.',
  'Indie',
  6,
  '🎸',
  true,
  NULL
) ON CONFLICT (external_id) DO NOTHING;

-- Add songs to Indie Favorites
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT p.id, s.id, ROW_NUMBER() OVER (ORDER BY s.id) - 1
FROM playlists p
CROSS JOIN (
  SELECT id FROM songs WHERE id IN (5, 23, 24, 25, 26, 27)
) s
WHERE p.external_id = 'playlist_indie_faves'
ON CONFLICT (playlist_id, song_id) DO NOTHING;

-- 6. Feel Good Anthems Playlist
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured, created_by)
VALUES (
  'playlist_feel_good',
  'Feel Good Anthems',
  'Uplifting tracks that put you in a great mood. Perfect for any time of day!',
  'Pop',
  8,
  '☀️',
  true,
  NULL
) ON CONFLICT (external_id) DO NOTHING;

-- Add songs to Feel Good Anthems
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT p.id, s.id, ROW_NUMBER() OVER (ORDER BY s.id) - 1
FROM playlists p
CROSS JOIN (
  SELECT id FROM songs WHERE id IN (6, 12, 20, 28, 29, 30, 32, 33)
) s
WHERE p.external_id = 'playlist_feel_good'
ON CONFLICT (playlist_id, song_id) DO NOTHING;

-- 7. Late Night Drive Playlist
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured, created_by)
VALUES (
  'playlist_late_night',
  'Late Night Drive',
  'Atmospheric tracks perfect for those midnight cruises through the city.',
  'R&B',
  7,
  '🌃',
  true,
  NULL
) ON CONFLICT (external_id) DO NOTHING;

-- Add songs to Late Night Drive
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT p.id, s.id, ROW_NUMBER() OVER (ORDER BY s.id) - 1
FROM playlists p
CROSS JOIN (
  SELECT id FROM songs WHERE id IN (1, 11, 14, 15, 16, 19, 40)
) s
WHERE p.external_id = 'playlist_late_night'
ON CONFLICT (playlist_id, song_id) DO NOTHING;

-- 8. Workout Motivation Playlist
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured, created_by)
VALUES (
  'playlist_workout',
  'Workout Motivation',
  'High-energy tracks to power through your workout. No excuses!',
  'Energy',
  6,
  '💪',
  true,
  NULL
) ON CONFLICT (external_id) DO NOTHING;

-- Add songs to Workout Motivation
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT p.id, s.id, ROW_NUMBER() OVER (ORDER BY s.id) - 1
FROM playlists p
CROSS JOIN (
  SELECT id FROM songs WHERE id IN (8, 9, 22, 30, 34, 36)
) s
WHERE p.external_id = 'playlist_workout'
ON CONFLICT (playlist_id, song_id) DO NOTHING;

-- 9. Heartbreak Hotel Playlist
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured, created_by)
VALUES (
  'playlist_heartbreak',
  'Heartbreak Hotel',
  'For when you are in your feelings. Emotional ballads and relatable lyrics.',
  'Emotional',
  7,
  '💔',
  true,
  NULL
) ON CONFLICT (external_id) DO NOTHING;

-- Add songs to Heartbreak Hotel
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT p.id, s.id, ROW_NUMBER() OVER (ORDER BY s.id) - 1
FROM playlists p
CROSS JOIN (
  SELECT id FROM songs WHERE id IN (2, 7, 8, 13, 26, 27, 37)
) s
WHERE p.external_id = 'playlist_heartbreak'
ON CONFLICT (playlist_id, song_id) DO NOTHING;

-- 10. Latin Heat Playlist
INSERT INTO playlists (external_id, title, description, genre, song_count, cover_emoji, is_featured, created_by)
VALUES (
  'playlist_latin_heat',
  'Latin Heat',
  'Hot Latin tracks that make you want to move. ¡Vamos a bailar!',
  'Latin',
  3,
  '🔥',
  true,
  NULL
) ON CONFLICT (external_id) DO NOTHING;

-- Add songs to Latin Heat
INSERT INTO playlist_songs (playlist_id, song_id, position)
SELECT p.id, s.id, ROW_NUMBER() OVER (ORDER BY s.id) - 1
FROM playlists p
CROSS JOIN (
  SELECT id FROM songs WHERE id IN (38, 39, 3)
) s
WHERE p.external_id = 'playlist_latin_heat'
ON CONFLICT (playlist_id, song_id) DO NOTHING;

-- Update song counts based on actual inserted songs
UPDATE playlists p
SET song_count = (
  SELECT COUNT(*)
  FROM playlist_songs ps
  WHERE ps.playlist_id = p.id
)
WHERE p.is_featured = true;

-- Display results
SELECT
  p.title,
  p.genre,
  p.song_count,
  p.cover_emoji,
  p.is_featured
FROM playlists p
WHERE p.is_featured = true
ORDER BY p.created_at;
