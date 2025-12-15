-- Seed User Data (Stats, Favorites, Game Sessions)
-- Run this to populate user profiles with realistic data

-- Get the current user's ID (assuming RhythmMaster exists)
DO $$
DECLARE
    user_id UUID;
BEGIN
    -- Get the user ID for RhythmMaster
    SELECT id INTO user_id FROM users WHERE username = 'RhythmMaster' LIMIT 1;

    IF user_id IS NULL THEN
        RAISE NOTICE 'User RhythmMaster not found. Please create a user first.';
    ELSE
        RAISE NOTICE 'Seeding data for user: %', user_id;

        -- Add some favorite playlists
        INSERT INTO user_favorite_playlists (user_id, playlist_id)
        SELECT user_id, p.id
        FROM playlists p
        WHERE p.is_featured = true
        LIMIT 5
        ON CONFLICT (user_id, playlist_id) DO NOTHING;

        -- Add some followed artists
        INSERT INTO user_followed_artists (user_id, artist_id)
        SELECT user_id, a.id
        FROM artists a
        LIMIT 8
        ON CONFLICT (user_id, artist_id) DO NOTHING;

        -- Add some favorite genres
        INSERT INTO user_genres (user_id, genre_id, listen_count)
        VALUES
            (user_id, 1, 145),
            (user_id, 2, 89),
            (user_id, 3, 67),
            (user_id, 4, 123),
            (user_id, 5, 56)
        ON CONFLICT (user_id, genre_id) DO UPDATE
        SET listen_count = EXCLUDED.listen_count;

        -- Create some game sessions for activity
        INSERT INTO game_sessions (
            user_id,
            game_type,
            song_id,
            score,
            accuracy,
            max_combo,
            perfect_hits,
            great_hits,
            good_hits,
            missed_hits,
            difficulty,
            duration,
            completed
        )
        VALUES
            -- Rhythm game sessions
            (user_id, 'rhythm', 1, 15420, 94.5, 156, 234, 87, 23, 8, 'medium', 185, true),
            (user_id, 'rhythm', 3, 12890, 88.2, 98, 198, 112, 45, 18, 'medium', 172, true),
            (user_id, 'rhythm', 6, 18750, 96.8, 203, 287, 65, 12, 3, 'hard', 198, true),
            (user_id, 'rhythm', 10, 14200, 91.3, 134, 212, 98, 34, 12, 'medium', 165, true),
            (user_id, 'rhythm', 12, 16890, 93.7, 178, 245, 78, 28, 9, 'medium', 192, true),

            -- GeoRunner sessions
            (user_id, 'georunner', 4, 8920, 86.5, 67, 134, 89, 56, 23, 'easy', 145, true),
            (user_id, 'georunner', 9, 12450, 92.1, 112, 189, 67, 34, 14, 'medium', 178, true),
            (user_id, 'georunner', 20, 15670, 94.8, 145, 223, 45, 23, 8, 'medium', 189, true),

            -- Jump game sessions
            (user_id, 'jump', 7, 6780, 78.9, 45, 98, 123, 78, 34, 'easy', 134, true),
            (user_id, 'jump', 15, 9240, 84.3, 78, 145, 98, 56, 28, 'medium', 156, true)
        ON CONFLICT DO NOTHING;

        RAISE NOTICE 'User data seeded successfully!';
    END IF;
END $$;

-- Display results
SELECT
    (SELECT COUNT(*) FROM user_favorite_playlists WHERE user_id IN (SELECT id FROM users WHERE username = 'RhythmMaster')) as favorite_playlists,
    (SELECT COUNT(*) FROM user_followed_artists WHERE user_id IN (SELECT id FROM users WHERE username = 'RhythmMaster')) as followed_artists,
    (SELECT COUNT(*) FROM user_genres WHERE user_id IN (SELECT id FROM users WHERE username = 'RhythmMaster')) as favorite_genres,
    (SELECT COUNT(*) FROM game_sessions WHERE user_id IN (SELECT id FROM users WHERE username = 'RhythmMaster')) as game_sessions;
