-- =====================================================
-- MUSIC DATABASE POPULATION MIGRATION
-- =====================================================
-- Populates the music schema with sample data
-- =====================================================

-- =====================================================
-- GENRES
-- =====================================================
INSERT INTO genres (id, name, normalized_name, description, color, icon) VALUES
('550e8400-e29b-41d4-a716-446655440100', 'Electronic', 'electronic', 'Electronic music with synthesizers and digital production', '#00D9FF', '🎛️'),
('550e8400-e29b-41d4-a716-446655440101', 'Rock', 'rock', 'Rock music with guitars, drums, and strong rhythms', '#E74C3C', '🎸'),
('550e8400-e29b-41d4-a716-446655440102', 'Pop', 'pop', 'Popular mainstream music', '#FF69B4', '🎤'),
('550e8400-e29b-41d4-a716-446655440103', 'Hip Hop', 'hip hop', 'Urban music with rap and beats', '#FFD700', '🎧'),
('550e8400-e29b-41d4-a716-446655440104', 'Jazz', 'jazz', 'Jazz with improvisation and swing', '#8B4513', '🎷'),
('550e8400-e29b-41d4-a716-446655440105', 'Classical', 'classical', 'Classical orchestral music', '#9B59B6', '🎻'),
('550e8400-e29b-41d4-a716-446655440106', 'Lo-fi', 'lo-fi', 'Relaxed lo-fi beats for studying and chill', '#95A5A6', '☕'),
('550e8400-e29b-41d4-a716-446655440107', 'EDM', 'edm', 'Electronic Dance Music with heavy drops', '#00FF00', '⚡'),
('550e8400-e29b-41d4-a716-446655440108', 'Indie', 'indie', 'Independent alternative music', '#3498DB', '🌟'),
('550e8400-e29b-41d4-a716-446655440109', 'Synthwave', 'synthwave', 'Retro 80s inspired electronic music', '#FF1493', '🌆'),
('550e8400-e29b-41d4-a716-446655440110', 'Drum & Bass', 'drum & bass', 'Fast breakbeat electronic music', '#FF4500', '🥁'),
('550e8400-e29b-41d4-a716-446655440111', 'Chillhop', 'chillhop', 'Chill hip hop beats', '#7FDBFF', '🌙'),
('550e8400-e29b-41d4-a716-446655440112', 'House', 'house', 'Four-on-the-floor electronic dance music', '#F39C12', '🏠'),
('550e8400-e29b-41d4-a716-446655440113', 'Ambient', 'ambient', 'Atmospheric background music', '#1ABC9C', '🌊'),
('550e8400-e29b-41d4-a716-446655440114', 'Trap', 'trap', 'Hip hop subgenre with heavy 808s', '#2C3E50', '💎'),
('550e8400-e29b-41d4-a716-446655440115', 'Vaporwave', 'vaporwave', 'Nostalgic internet-era music', '#FF6EC7', '🌴')
ON CONFLICT (normalized_name) DO NOTHING;

-- Sub-genres (with parent relationships)
INSERT INTO genres (name, normalized_name, description, color, icon, parent_genre_id) VALUES
('Techno', 'techno', 'Repetitive electronic dance music', '#00BFFF', '🤖', '550e8400-e29b-41d4-a716-446655440100'),
('Trance', 'trance', 'Melodic electronic music with buildups', '#9370DB', '✨', '550e8400-e29b-41d4-a716-446655440100'),
('Dubstep', 'dubstep', 'Heavy bass electronic music', '#4B0082', '🔊', '550e8400-e29b-41d4-a716-446655440100')
ON CONFLICT (normalized_name) DO NOTHING;

-- =====================================================
-- ARTISTS
-- =====================================================
INSERT INTO artists (id, name, normalized_name, bio, external_source, verified, follower_count) VALUES
('650e8400-e29b-41d4-a716-446655440200', 'Lofi Girl', 'lofi girl', 'Iconic lo-fi hip hop channel for studying and relaxation', 'youtube', TRUE, 13500000),
('650e8400-e29b-41d4-a716-446655440201', 'ChilledCow', 'chilledcow', 'Chill beats and relaxing music', 'youtube', TRUE, 2000000),
('650e8400-e29b-41d4-a716-446655440202', 'HOME', 'home', 'Synthwave producer known for atmospheric tracks', 'youtube', TRUE, 500000),
('650e8400-e29b-41d4-a716-446655440203', 'C418', 'c418', 'Composer of Minecraft soundtrack', 'youtube', TRUE, 3000000),
('650e8400-e29b-41d4-a716-446655440204', 'Monstercat', 'monstercat', 'Electronic music label and collective', 'youtube', TRUE, 12000000),
('650e8400-e29b-41d4-a716-446655440205', 'Daft Punk', 'daft punk', 'Legendary French electronic music duo', 'youtube', TRUE, 8000000),
('650e8400-e29b-41d4-a716-446655440206', 'TheFatRat', 'thefatrat', 'German DJ and electronic music producer', 'youtube', TRUE, 6000000),
('650e8400-e29b-41d4-a716-446655440207', 'Alan Walker', 'alan walker', 'Norwegian DJ known for Faded', 'youtube', TRUE, 42000000),
('650e8400-e29b-41d4-a716-446655440208', 'Approaching Nirvana', 'approaching nirvana', 'Electronic music duo', 'youtube', TRUE, 800000),
('650e8400-e29b-41d4-a716-446655440209', 'ODESZA', 'odesza', 'Electronic music duo', 'youtube', TRUE, 2500000),
('650e8400-e29b-41d4-a716-446655440210', 'Porter Robinson', 'porter robinson', 'Electronic music producer and DJ', 'youtube', TRUE, 2000000),
('650e8400-e29b-41d4-a716-446655440211', 'Madeon', 'madeon', 'French DJ and electronic music producer', 'youtube', TRUE, 1800000),
('650e8400-e29b-41d4-a716-446655440212', 'Carpenter Brut', 'carpenter brut', 'Darksynth electronic music artist', 'youtube', TRUE, 600000),
('650e8400-e29b-41d4-a716-446655440213', 'Perturbator', 'perturbator', 'Dark synthwave producer', 'youtube', TRUE, 400000),
('650e8400-e29b-41d4-a716-446655440214', 'Kavinsky', 'kavinsky', 'French electro house artist', 'youtube', TRUE, 900000)
ON CONFLICT (normalized_name) DO NOTHING;

-- =====================================================
-- SONGS
-- =====================================================
INSERT INTO songs (id, title, normalized_title, duration, external_source, tempo, energy, danceability, valence, play_count) VALUES
-- Lo-fi / Chill
('750e8400-e29b-41d4-a716-446655440300', 'lofi hip hop radio - beats to relax/study to', 'lofi hip hop radio - beats to relax/study to', 18000, 'youtube', 85.0, 0.35, 0.65, 0.70, 15000000),
('750e8400-e29b-41d4-a716-446655440301', 'Peaceful Piano - Relaxing Music', 'peaceful piano - relaxing music', 7200, 'youtube', 72.0, 0.25, 0.45, 0.80, 8000000),
('750e8400-e29b-41d4-a716-446655440302', 'Coffee Shop Ambience', 'coffee shop ambience', 3600, 'youtube', 90.0, 0.40, 0.70, 0.75, 5000000),

-- Synthwave
('750e8400-e29b-41d4-a716-446655440303', 'Resonance', 'resonance', 213, 'youtube', 120.0, 0.75, 0.80, 0.65, 12000000),
('750e8400-e29b-41d4-a716-446655440304', 'Nightcall', 'nightcall', 265, 'youtube', 105.0, 0.70, 0.75, 0.50, 20000000),
('750e8400-e29b-41d4-a716-446655440305', 'Turbo Killer', 'turbo killer', 244, 'youtube', 135.0, 0.95, 0.85, 0.45, 8000000),

-- EDM / Electronic
('750e8400-e29b-41d4-a716-446655440306', 'Faded', 'faded', 212, 'youtube', 90.0, 0.80, 0.75, 0.40, 35000000),
('750e8400-e29b-41d4-a716-446655440307', 'Unity', 'unity', 247, 'youtube', 128.0, 0.85, 0.80, 0.70, 18000000),
('750e8400-e29b-41d4-a716-446655440308', 'Monody', 'monody', 268, 'youtube', 110.0, 0.75, 0.70, 0.60, 25000000),
('750e8400-e29b-41d4-a716-446655440309', 'Shelter', 'shelter', 213, 'youtube', 120.0, 0.82, 0.78, 0.68, 15000000),
('750e8400-e29b-41d4-a716-446655440310', 'Good Faith', 'good faith', 195, 'youtube', 125.0, 0.88, 0.82, 0.75, 10000000),

-- Gaming / Ambient
('750e8400-e29b-41d4-a716-446655440311', 'Sweden (Minecraft)', 'sweden (minecraft)', 215, 'youtube', 60.0, 0.30, 0.40, 0.85, 50000000),
('750e8400-e29b-41d4-a716-446655440312', 'Wet Hands', 'wet hands', 90, 'youtube', 65.0, 0.28, 0.38, 0.88, 30000000),
('750e8400-e29b-41d4-a716-446655440313', 'Subwoofer Lullaby', 'subwoofer lullaby', 210, 'youtube', 55.0, 0.25, 0.35, 0.90, 20000000),

-- House / Dance
('750e8400-e29b-41d4-a716-446655440314', 'Fade', 'fade', 237, 'youtube', 128.0, 0.90, 0.85, 0.60, 22000000),
('750e8400-e29b-41d4-a716-446655440315', 'A Little Love', 'a little love', 223, 'youtube', 126.0, 0.87, 0.83, 0.72, 16000000)
ON CONFLICT (normalized_title) DO NOTHING;

-- =====================================================
-- SONG-ARTIST RELATIONSHIPS
-- =====================================================
INSERT INTO song_artists (song_id, artist_id, role, order_index) VALUES
-- Lo-fi tracks
('750e8400-e29b-41d4-a716-446655440300', '650e8400-e29b-41d4-a716-446655440200', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440301', '650e8400-e29b-41d4-a716-446655440201', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440302', '650e8400-e29b-41d4-a716-446655440201', 'primary', 0),

-- Synthwave tracks
('750e8400-e29b-41d4-a716-446655440303', '650e8400-e29b-41d4-a716-446655440202', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440304', '650e8400-e29b-41d4-a716-446655440214', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440305', '650e8400-e29b-41d4-a716-446655440212', 'primary', 0),

-- EDM tracks
('750e8400-e29b-41d4-a716-446655440306', '650e8400-e29b-41d4-a716-446655440207', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440307', '650e8400-e29b-41d4-a716-446655440206', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440308', '650e8400-e29b-41d4-a716-446655440206', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440309', '650e8400-e29b-41d4-a716-446655440210', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440309', '650e8400-e29b-41d4-a716-446655440211', 'featured', 1),
('750e8400-e29b-41d4-a716-446655440310', '650e8400-e29b-41d4-a716-446655440211', 'primary', 0),

-- Gaming / Ambient
('750e8400-e29b-41d4-a716-446655440311', '650e8400-e29b-41d4-a716-446655440203', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440312', '650e8400-e29b-41d4-a716-446655440203', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440313', '650e8400-e29b-41d4-a716-446655440203', 'primary', 0),

-- House / Dance
('750e8400-e29b-41d4-a716-446655440314', '650e8400-e29b-41d4-a716-446655440204', 'primary', 0),
('750e8400-e29b-41d4-a716-446655440315', '650e8400-e29b-41d4-a716-446655440208', 'primary', 0)
ON CONFLICT (song_id, artist_id, role) DO NOTHING;

-- =====================================================
-- SONG-GENRE RELATIONSHIPS
-- =====================================================
INSERT INTO song_genres (song_id, genre_id, relevance) VALUES
-- Lo-fi tracks
('750e8400-e29b-41d4-a716-446655440300', '550e8400-e29b-41d4-a716-446655440106', 1.00),
('750e8400-e29b-41d4-a716-446655440300', '550e8400-e29b-41d4-a716-446655440111', 0.80),
('750e8400-e29b-41d4-a716-446655440301', '550e8400-e29b-41d4-a716-446655440113', 1.00),
('750e8400-e29b-41d4-a716-446655440302', '550e8400-e29b-41d4-a716-446655440106', 1.00),

-- Synthwave tracks
('750e8400-e29b-41d4-a716-446655440303', '550e8400-e29b-41d4-a716-446655440109', 1.00),
('750e8400-e29b-41d4-a716-446655440304', '550e8400-e29b-41d4-a716-446655440109', 1.00),
('750e8400-e29b-41d4-a716-446655440304', '550e8400-e29b-41d4-a716-446655440100', 0.70),
('750e8400-e29b-41d4-a716-446655440305', '550e8400-e29b-41d4-a716-446655440109', 1.00),

-- EDM tracks
('750e8400-e29b-41d4-a716-446655440306', '550e8400-e29b-41d4-a716-446655440107', 1.00),
('750e8400-e29b-41d4-a716-446655440307', '550e8400-e29b-41d4-a716-446655440107', 1.00),
('750e8400-e29b-41d4-a716-446655440308', '550e8400-e29b-41d4-a716-446655440107', 1.00),
('750e8400-e29b-41d4-a716-446655440309', '550e8400-e29b-41d4-a716-446655440100', 1.00),
('750e8400-e29b-41d4-a716-446655440309', '550e8400-e29b-41d4-a716-446655440102', 0.60),
('750e8400-e29b-41d4-a716-446655440310', '550e8400-e29b-41d4-a716-446655440100', 1.00),

-- Gaming / Ambient
('750e8400-e29b-41d4-a716-446655440311', '550e8400-e29b-41d4-a716-446655440113', 1.00),
('750e8400-e29b-41d4-a716-446655440312', '550e8400-e29b-41d4-a716-446655440113', 1.00),
('750e8400-e29b-41d4-a716-446655440313', '550e8400-e29b-41d4-a716-446655440113', 1.00),

-- House / Dance
('750e8400-e29b-41d4-a716-446655440314', '550e8400-e29b-41d4-a716-446655440112', 1.00),
('750e8400-e29b-41d4-a716-446655440315', '550e8400-e29b-41d4-a716-446655440112', 1.00)
ON CONFLICT (song_id, genre_id) DO NOTHING;

-- =====================================================
-- PLAYLISTS (Update existing playlists from schema.sql)
-- =====================================================

-- Update existing playlists to have proper metadata
UPDATE playlists SET
    external_source = 'youtube',
    is_public = TRUE,
    is_curated = TRUE
WHERE title IN (
    'Lo-fi Beats',
    'Epic Gaming Mix',
    'Chill Vibes',
    'Electronic Energy',
    'Study Focus',
    'Workout Intensity',
    'Night Drive',
    'Morning Motivation',
    'Ambient Dreams'
);

-- Link some existing playlist IDs to songs
-- Note: These playlist IDs come from the initial schema.sql migration
-- playlist_id values are from the sample playlists in schema.sql

-- Lo-fi Beats playlist (assuming first playlist ID)
DO $$
DECLARE
    lofi_playlist_id UUID;
BEGIN
    SELECT id INTO lofi_playlist_id FROM playlists WHERE title = 'Lo-fi Beats' LIMIT 1;

    IF lofi_playlist_id IS NOT NULL THEN
        INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
        (lofi_playlist_id, '750e8400-e29b-41d4-a716-446655440300', 1),
        (lofi_playlist_id, '750e8400-e29b-41d4-a716-446655440301', 2),
        (lofi_playlist_id, '750e8400-e29b-41d4-a716-446655440302', 3)
        ON CONFLICT (playlist_id, song_id) DO NOTHING;
    END IF;
END $$;

-- Epic Gaming Mix playlist
DO $$
DECLARE
    gaming_playlist_id UUID;
BEGIN
    SELECT id INTO gaming_playlist_id FROM playlists WHERE title = 'Epic Gaming Mix' LIMIT 1;

    IF gaming_playlist_id IS NOT NULL THEN
        INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
        (gaming_playlist_id, '750e8400-e29b-41d4-a716-446655440311', 1),
        (gaming_playlist_id, '750e8400-e29b-41d4-a716-446655440312', 2),
        (gaming_playlist_id, '750e8400-e29b-41d4-a716-446655440313', 3)
        ON CONFLICT (playlist_id, song_id) DO NOTHING;
    END IF;
END $$;

-- Electronic Energy playlist
DO $$
DECLARE
    electronic_playlist_id UUID;
BEGIN
    SELECT id INTO electronic_playlist_id FROM playlists WHERE title = 'Electronic Energy' LIMIT 1;

    IF electronic_playlist_id IS NOT NULL THEN
        INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
        (electronic_playlist_id, '750e8400-e29b-41d4-a716-446655440306', 1),
        (electronic_playlist_id, '750e8400-e29b-41d4-a716-446655440307', 2),
        (electronic_playlist_id, '750e8400-e29b-41d4-a716-446655440308', 3),
        (electronic_playlist_id, '750e8400-e29b-41d4-a716-446655440314', 4),
        (electronic_playlist_id, '750e8400-e29b-41d4-a716-446655440315', 5)
        ON CONFLICT (playlist_id, song_id) DO NOTHING;
    END IF;
END $$;

-- Night Drive playlist
DO $$
DECLARE
    nightdrive_playlist_id UUID;
BEGIN
    SELECT id INTO nightdrive_playlist_id FROM playlists WHERE title = 'Night Drive' LIMIT 1;

    IF nightdrive_playlist_id IS NOT NULL THEN
        INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
        (nightdrive_playlist_id, '750e8400-e29b-41d4-a716-446655440303', 1),
        (nightdrive_playlist_id, '750e8400-e29b-41d4-a716-446655440304', 2),
        (nightdrive_playlist_id, '750e8400-e29b-41d4-a716-446655440305', 3),
        (nightdrive_playlist_id, '750e8400-e29b-41d4-a716-446655440309', 4)
        ON CONFLICT (playlist_id, song_id) DO NOTHING;
    END IF;
END $$;

-- =====================================================
-- USER INTERACTIONS (Sample data for test users)
-- =====================================================

-- User favorite songs
INSERT INTO user_favorite_songs (user_id, song_id) VALUES
-- LegendaryUser favorites
('550e8400-e29b-41d4-a716-446655440010', '750e8400-e29b-41d4-a716-446655440303'),
('550e8400-e29b-41d4-a716-446655440010', '750e8400-e29b-41d4-a716-446655440306'),
('550e8400-e29b-41d4-a716-446655440010', '750e8400-e29b-41d4-a716-446655440311'),
-- ProGamer2025 favorites
('550e8400-e29b-41d4-a716-446655440007', '750e8400-e29b-41d4-a716-446655440307'),
('550e8400-e29b-41d4-a716-446655440007', '750e8400-e29b-41d4-a716-446655440314'),
-- GrooveKing favorites
('550e8400-e29b-41d4-a716-446655440005', '750e8400-e29b-41d4-a716-446655440300'),
('550e8400-e29b-41d4-a716-446655440005', '750e8400-e29b-41d4-a716-446655440304')
ON CONFLICT (user_id, song_id) DO NOTHING;

-- User favorite artists
INSERT INTO user_favorite_artists (user_id, artist_id) VALUES
('550e8400-e29b-41d4-a716-446655440010', '650e8400-e29b-41d4-a716-446655440202'),
('550e8400-e29b-41d4-a716-446655440010', '650e8400-e29b-41d4-a716-446655440207'),
('550e8400-e29b-41d4-a716-446655440007', '650e8400-e29b-41d4-a716-446655440206'),
('550e8400-e29b-41d4-a716-446655440005', '650e8400-e29b-41d4-a716-446655440200')
ON CONFLICT (user_id, artist_id) DO NOTHING;

-- User song plays (sample listening history)
INSERT INTO user_song_plays (user_id, song_id, played_at, duration_played, completed) VALUES
-- LegendaryUser plays
('550e8400-e29b-41d4-a716-446655440010', '750e8400-e29b-41d4-a716-446655440303', NOW() - INTERVAL '2 days', 213, TRUE),
('550e8400-e29b-41d4-a716-446655440010', '750e8400-e29b-41d4-a716-446655440306', NOW() - INTERVAL '1 day', 212, TRUE),
('550e8400-e29b-41d4-a716-446655440010', '750e8400-e29b-41d4-a716-446655440311', NOW() - INTERVAL '5 hours', 215, TRUE),
-- ProGamer2025 plays
('550e8400-e29b-41d4-a716-446655440007', '750e8400-e29b-41d4-a716-446655440307', NOW() - INTERVAL '3 days', 247, TRUE),
('550e8400-e29b-41d4-a716-446655440007', '750e8400-e29b-41d4-a716-446655440314', NOW() - INTERVAL '1 day', 237, TRUE),
-- GrooveKing plays
('550e8400-e29b-41d4-a716-446655440005', '750e8400-e29b-41d4-a716-446655440300', NOW() - INTERVAL '6 hours', 1800, FALSE),
('550e8400-e29b-41d4-a716-446655440005', '750e8400-e29b-41d4-a716-446655440304', NOW() - INTERVAL '2 days', 265, TRUE);

-- User song stats (aggregated)
INSERT INTO user_song_stats (user_id, song_id, play_count, total_duration, first_played_at, last_played_at, avg_completion_rate) VALUES
('550e8400-e29b-41d4-a716-446655440010', '750e8400-e29b-41d4-a716-446655440303', 15, 3195, NOW() - INTERVAL '30 days', NOW() - INTERVAL '2 days', 0.95),
('550e8400-e29b-41d4-a716-446655440010', '750e8400-e29b-41d4-a716-446655440306', 22, 4664, NOW() - INTERVAL '25 days', NOW() - INTERVAL '1 day', 0.98),
('550e8400-e29b-41d4-a716-446655440007', '750e8400-e29b-41d4-a716-446655440307', 18, 4446, NOW() - INTERVAL '20 days', NOW() - INTERVAL '3 days', 0.92),
('550e8400-e29b-41d4-a716-446655440005', '750e8400-e29b-41d4-a716-446655440300', 45, 81000, NOW() - INTERVAL '60 days', NOW() - INTERVAL '6 hours', 0.75)
ON CONFLICT (user_id, song_id) DO NOTHING;

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Count records
DO $$
BEGIN
    RAISE NOTICE 'Music schema population complete!';
    RAISE NOTICE '-----------------------------------';
    RAISE NOTICE 'Genres: %', (SELECT COUNT(*) FROM genres);
    RAISE NOTICE 'Artists: %', (SELECT COUNT(*) FROM artists);
    RAISE NOTICE 'Songs: %', (SELECT COUNT(*) FROM songs);
    RAISE NOTICE 'Song-Artist relationships: %', (SELECT COUNT(*) FROM song_artists);
    RAISE NOTICE 'Song-Genre relationships: %', (SELECT COUNT(*) FROM song_genres);
    RAISE NOTICE 'Playlist-Song relationships: %', (SELECT COUNT(*) FROM playlist_songs);
    RAISE NOTICE 'User favorite songs: %', (SELECT COUNT(*) FROM user_favorite_songs);
    RAISE NOTICE 'User favorite artists: %', (SELECT COUNT(*) FROM user_favorite_artists);
    RAISE NOTICE 'User song plays: %', (SELECT COUNT(*) FROM user_song_plays);
    RAISE NOTICE 'User song stats: %', (SELECT COUNT(*) FROM user_song_stats);
END $$;
