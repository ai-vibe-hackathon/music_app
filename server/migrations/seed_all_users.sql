-- Seed User Data for ALL existing users
-- This will add favorites, game sessions, and stats to all users in the database

DO $$
DECLARE
    current_user_id UUID;
    user_cursor CURSOR FOR SELECT id, username FROM users;
    user_record RECORD;
BEGIN
    -- Loop through all users
    FOR user_record IN user_cursor LOOP
        current_user_id := user_record.id;
        RAISE NOTICE 'Seeding data for user: % (ID: %)', user_record.username, current_user_id;

        -- Add some favorite playlists (up to 5 featured playlists)
        INSERT INTO user_favorite_playlists (user_id, playlist_id)
        SELECT current_user_id, p.id
        FROM playlists p
        WHERE p.is_featured = true
        ORDER BY RANDOM()
        LIMIT 5
        ON CONFLICT (user_id, playlist_id) DO NOTHING;

        -- Add some followed artists (up to 8 random artists)
        INSERT INTO user_followed_artists (user_id, artist_id)
        SELECT current_user_id, a.id
        FROM artists a
        ORDER BY RANDOM()
        LIMIT 8
        ON CONFLICT (user_id, artist_id) DO NOTHING;

        -- Add some favorite genres (if genres table exists and has data)
        INSERT INTO user_genres (user_id, genre_id, listen_count)
        SELECT current_user_id, g.id, (RANDOM() * 200)::INTEGER
        FROM genres g
        ORDER BY RANDOM()
        LIMIT 5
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
        SELECT
            current_user_id,
            CASE (RANDOM() * 2)::INTEGER
                WHEN 0 THEN 'rhythm'
                WHEN 1 THEN 'georunner'
                ELSE 'jump'
            END,
            s.id,
            (5000 + RANDOM() * 15000)::INTEGER,
            (75 + RANDOM() * 25)::NUMERIC(5,2),
            (50 + RANDOM() * 150)::INTEGER,
            (100 + RANDOM() * 200)::INTEGER,
            (50 + RANDOM() * 150)::INTEGER,
            (20 + RANDOM() * 80)::INTEGER,
            (5 + RANDOM() * 30)::INTEGER,
            CASE (RANDOM() * 2)::INTEGER
                WHEN 0 THEN 'easy'
                WHEN 1 THEN 'medium'
                ELSE 'hard'
            END,
            (120 + RANDOM() * 120)::INTEGER,
            true
        FROM songs s
        ORDER BY RANDOM()
        LIMIT 10
        ON CONFLICT DO NOTHING;

        RAISE NOTICE 'Successfully seeded data for user: %', user_record.username;
    END LOOP;

    IF NOT FOUND THEN
        RAISE NOTICE 'No users found in database. Please create a user first.';
    END IF;
END $$;

-- Display results for all users
SELECT
    u.username,
    (SELECT COUNT(*) FROM user_favorite_playlists WHERE user_id = u.id) as favorite_playlists,
    (SELECT COUNT(*) FROM user_followed_artists WHERE user_id = u.id) as followed_artists,
    (SELECT COUNT(*) FROM user_genres WHERE user_id = u.id) as favorite_genres,
    (SELECT COUNT(*) FROM game_sessions WHERE user_id = u.id) as game_sessions
FROM users u
ORDER BY u.created_at;
