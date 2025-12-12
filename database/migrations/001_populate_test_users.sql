-- Migration: Populate 10 Test Users
-- Description: Creates test users with realistic gameplay data, coins, favorites, and statistics
-- Run Date: 2025-12-12

-- Disable triggers temporarily for bulk insert performance
SET session_replication_role = 'replica';

-- Start transaction
BEGIN;

-- Insert 10 test users
INSERT INTO users (id, username, email, profile_subtitle, created_at, last_login_at) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'RhythmMaster', 'rhythmmaster@test.com', 'Beat Perfectionist', NOW() - INTERVAL '30 days', NOW() - INTERVAL '2 hours'),
    ('550e8400-e29b-41d4-a716-446655440002', 'DinoRunner', 'dinorunner@test.com', 'Speed Demon', NOW() - INTERVAL '25 days', NOW() - INTERVAL '5 hours'),
    ('550e8400-e29b-41d4-a716-446655440003', 'MusicLover99', 'musiclover@test.com', 'Playlist Curator', NOW() - INTERVAL '45 days', NOW() - INTERVAL '1 day'),
    ('550e8400-e29b-41d4-a716-446655440004', 'BeatSeeker', 'beatseeker@test.com', 'Rhythm Explorer', NOW() - INTERVAL '60 days', NOW() - INTERVAL '3 hours'),
    ('550e8400-e29b-41d4-a716-446655440005', 'GrooveKing', 'grooveking@test.com', 'Dance Master', NOW() - INTERVAL '15 days', NOW() - INTERVAL '30 minutes'),
    ('550e8400-e29b-41d4-a716-446655440006', 'CasualPlayer', 'casualplayer@test.com', 'Just Vibing', NOW() - INTERVAL '10 days', NOW() - INTERVAL '2 days'),
    ('550e8400-e29b-41d4-a716-446655440007', 'ProGamer2025', 'progamer@test.com', 'Leaderboard Champion', NOW() - INTERVAL '90 days', NOW() - INTERVAL '1 hour'),
    ('550e8400-e29b-41d4-a716-446655440008', 'ChillVibes', 'chillvibes@test.com', 'Relaxed Player', NOW() - INTERVAL '20 days', NOW() - INTERVAL '6 hours'),
    ('550e8400-e29b-41d4-a716-446655440009', 'NewbieBeat', 'newbiebeat@test.com', 'Learning the Ropes', NOW() - INTERVAL '3 days', NOW() - INTERVAL '4 hours'),
    ('550e8400-e29b-41d4-a716-446655440010', 'LegendaryUser', 'legendary@test.com', 'Hall of Fame', NOW() - INTERVAL '120 days', NOW() - INTERVAL '12 hours');

-- Insert coin balances for all users
INSERT INTO user_coins (user_id, current_balance, total_earned, total_spent) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 3250, 8500, 5250),
    ('550e8400-e29b-41d4-a716-446655440002', 1890, 5200, 3310),
    ('550e8400-e29b-41d4-a716-446655440003', 4120, 6800, 2680),
    ('550e8400-e29b-41d4-a716-446655440004', 2560, 7200, 4640),
    ('550e8400-e29b-41d4-a716-446655440005', 5670, 9800, 4130),
    ('550e8400-e29b-41d4-a716-446655440006', 890, 2100, 1210),
    ('550e8400-e29b-41d4-a716-446655440007', 12450, 25000, 12550),
    ('550e8400-e29b-41d4-a716-446655440008', 1250, 3400, 2150),
    ('550e8400-e29b-41d4-a716-446655440009', 320, 450, 130),
    ('550e8400-e29b-41d4-a716-446655440010', 18750, 42000, 23250);

-- Insert user statistics
INSERT INTO user_stats (
    user_id, total_games_played, total_play_time_minutes,
    rhythm_game_high_score, rhythm_game_plays,
    dino_game_high_score, dino_game_plays
) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 125, 450, 28500, 75, 12000, 50),
    ('550e8400-e29b-41d4-a716-446655440002', 98, 320, 15200, 38, 18500, 60),
    ('550e8400-e29b-41d4-a716-446655440003', 82, 280, 19800, 52, 8900, 30),
    ('550e8400-e29b-41d4-a716-446655440004', 156, 520, 22400, 88, 14200, 68),
    ('550e8400-e29b-41d4-a716-446655440005', 210, 680, 31200, 120, 16800, 90),
    ('550e8400-e29b-41d4-a716-446655440006', 35, 95, 8500, 20, 5200, 15),
    ('550e8400-e29b-41d4-a716-446655440007', 450, 1850, 45000, 250, 25000, 200),
    ('550e8400-e29b-41d4-a716-446655440008', 62, 185, 12300, 38, 7600, 24),
    ('550e8400-e29b-41d4-a716-446655440009', 12, 32, 4200, 8, 2100, 4),
    ('550e8400-e29b-41d4-a716-446655440010', 580, 2400, 52000, 320, 32000, 260);

-- Get playlist IDs for foreign key references
DO $$
DECLARE
    playlist_top_hits UUID;
    playlist_pop_classics UUID;
    playlist_dance_party UUID;
    playlist_chill_vibes UUID;
    playlist_workout UUID;
    playlist_indie UUID;
BEGIN
    -- Get playlist UUIDs
    SELECT id INTO playlist_top_hits FROM playlists WHERE external_id = 'top-hits-2025';
    SELECT id INTO playlist_pop_classics FROM playlists WHERE external_id = 'pop-classics';
    SELECT id INTO playlist_dance_party FROM playlists WHERE external_id = 'dance-party';
    SELECT id INTO playlist_chill_vibes FROM playlists WHERE external_id = 'chill-vibes';
    SELECT id INTO playlist_workout FROM playlists WHERE external_id = 'workout-energy';
    SELECT id INTO playlist_indie FROM playlists WHERE external_id = 'indie-favorites';

    -- User 1: RhythmMaster - Favorites: Top Hits, Dance Party, Workout
    INSERT INTO user_favorite_playlists (user_id, playlist_id, favorited_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440001', playlist_top_hits, NOW() - INTERVAL '25 days'),
        ('550e8400-e29b-41d4-a716-446655440001', playlist_dance_party, NOW() - INTERVAL '20 days'),
        ('550e8400-e29b-41d4-a716-446655440001', playlist_workout, NOW() - INTERVAL '15 days');

    -- User 2: DinoRunner - Favorites: Workout, Dance Party
    INSERT INTO user_favorite_playlists (user_id, playlist_id, favorited_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440002', playlist_workout, NOW() - INTERVAL '22 days'),
        ('550e8400-e29b-41d4-a716-446655440002', playlist_dance_party, NOW() - INTERVAL '18 days');

    -- User 3: MusicLover99 - Favorites: All playlists (curator)
    INSERT INTO user_favorite_playlists (user_id, playlist_id, favorited_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440003', playlist_top_hits, NOW() - INTERVAL '40 days'),
        ('550e8400-e29b-41d4-a716-446655440003', playlist_pop_classics, NOW() - INTERVAL '38 days'),
        ('550e8400-e29b-41d4-a716-446655440003', playlist_dance_party, NOW() - INTERVAL '35 days'),
        ('550e8400-e29b-41d4-a716-446655440003', playlist_chill_vibes, NOW() - INTERVAL '30 days'),
        ('550e8400-e29b-41d4-a716-446655440003', playlist_indie, NOW() - INTERVAL '25 days');

    -- User 4: BeatSeeker - Favorites: Top Hits, Pop Classics, Indie
    INSERT INTO user_favorite_playlists (user_id, playlist_id, favorited_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440004', playlist_top_hits, NOW() - INTERVAL '55 days'),
        ('550e8400-e29b-41d4-a716-446655440004', playlist_pop_classics, NOW() - INTERVAL '50 days'),
        ('550e8400-e29b-41d4-a716-446655440004', playlist_indie, NOW() - INTERVAL '45 days');

    -- User 5: GrooveKing - Favorites: Dance Party, Workout
    INSERT INTO user_favorite_playlists (user_id, playlist_id, favorited_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440005', playlist_dance_party, NOW() - INTERVAL '12 days'),
        ('550e8400-e29b-41d4-a716-446655440005', playlist_workout, NOW() - INTERVAL '10 days');

    -- User 6: CasualPlayer - Favorites: Chill Vibes
    INSERT INTO user_favorite_playlists (user_id, playlist_id, favorited_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440006', playlist_chill_vibes, NOW() - INTERVAL '8 days');

    -- User 7: ProGamer2025 - Favorites: Top Hits, Dance, Workout
    INSERT INTO user_favorite_playlists (user_id, playlist_id, favorited_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440007', playlist_top_hits, NOW() - INTERVAL '85 days'),
        ('550e8400-e29b-41d4-a716-446655440007', playlist_dance_party, NOW() - INTERVAL '80 days'),
        ('550e8400-e29b-41d4-a716-446655440007', playlist_workout, NOW() - INTERVAL '75 days');

    -- User 8: ChillVibes - Favorites: Chill Vibes, Indie
    INSERT INTO user_favorite_playlists (user_id, playlist_id, favorited_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440008', playlist_chill_vibes, NOW() - INTERVAL '18 days'),
        ('550e8400-e29b-41d4-a716-446655440008', playlist_indie, NOW() - INTERVAL '15 days');

    -- User 9: NewbieBeat - Favorites: Top Hits
    INSERT INTO user_favorite_playlists (user_id, playlist_id, favorited_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440009', playlist_top_hits, NOW() - INTERVAL '2 days');

    -- User 10: LegendaryUser - Favorites: Top Hits, Pop Classics, Dance
    INSERT INTO user_favorite_playlists (user_id, playlist_id, favorited_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440010', playlist_top_hits, NOW() - INTERVAL '115 days'),
        ('550e8400-e29b-41d4-a716-446655440010', playlist_pop_classics, NOW() - INTERVAL '110 days'),
        ('550e8400-e29b-41d4-a716-446655440010', playlist_dance_party, NOW() - INTERVAL '105 days');

    -- Insert listening history for users
    -- User 1: Heavy Top Hits listener
    INSERT INTO user_playlist_listens (user_id, playlist_id, listen_count, last_listened_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440001', playlist_top_hits, 48, NOW() - INTERVAL '1 hour'),
        ('550e8400-e29b-41d4-a716-446655440001', playlist_dance_party, 32, NOW() - INTERVAL '3 hours'),
        ('550e8400-e29b-41d4-a716-446655440001', playlist_workout, 25, NOW() - INTERVAL '1 day');

    -- User 2: Workout enthusiast
    INSERT INTO user_playlist_listens (user_id, playlist_id, listen_count, last_listened_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440002', playlist_workout, 52, NOW() - INTERVAL '2 hours'),
        ('550e8400-e29b-41d4-a716-446655440002', playlist_dance_party, 28, NOW() - INTERVAL '5 hours'),
        ('550e8400-e29b-41d4-a716-446655440002', playlist_top_hits, 18, NOW() - INTERVAL '2 days');

    -- User 3: Diverse listener
    INSERT INTO user_playlist_listens (user_id, playlist_id, listen_count, last_listened_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440003', playlist_chill_vibes, 38, NOW() - INTERVAL '6 hours'),
        ('550e8400-e29b-41d4-a716-446655440003', playlist_indie, 35, NOW() - INTERVAL '8 hours'),
        ('550e8400-e29b-41d4-a716-446655440003', playlist_top_hits, 30, NOW() - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440003', playlist_pop_classics, 28, NOW() - INTERVAL '2 days'),
        ('550e8400-e29b-41d4-a716-446655440003', playlist_dance_party, 22, NOW() - INTERVAL '3 days');

    -- User 4: Pop fan
    INSERT INTO user_playlist_listens (user_id, playlist_id, listen_count, last_listened_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440004', playlist_pop_classics, 45, NOW() - INTERVAL '2 hours'),
        ('550e8400-e29b-41d4-a716-446655440004', playlist_top_hits, 40, NOW() - INTERVAL '4 hours'),
        ('550e8400-e29b-41d4-a716-446655440004', playlist_indie, 20, NOW() - INTERVAL '1 day');

    -- User 5: Dance lover
    INSERT INTO user_playlist_listens (user_id, playlist_id, listen_count, last_listened_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440005', playlist_dance_party, 62, NOW() - INTERVAL '30 minutes'),
        ('550e8400-e29b-41d4-a716-446655440005', playlist_workout, 38, NOW() - INTERVAL '2 hours'),
        ('550e8400-e29b-41d4-a716-446655440005', playlist_top_hits, 28, NOW() - INTERVAL '5 hours');

    -- User 6: Casual listener
    INSERT INTO user_playlist_listens (user_id, playlist_id, listen_count, last_listened_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440006', playlist_chill_vibes, 15, NOW() - INTERVAL '1 day'),
        ('550e8400-e29b-41d4-a716-446655440006', playlist_top_hits, 8, NOW() - INTERVAL '2 days');

    -- User 7: Power user
    INSERT INTO user_playlist_listens (user_id, playlist_id, listen_count, last_listened_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440007', playlist_top_hits, 125, NOW() - INTERVAL '1 hour'),
        ('550e8400-e29b-41d4-a716-446655440007', playlist_dance_party, 98, NOW() - INTERVAL '3 hours'),
        ('550e8400-e29b-41d4-a716-446655440007', playlist_workout, 85, NOW() - INTERVAL '6 hours'),
        ('550e8400-e29b-41d4-a716-446655440007', playlist_pop_classics, 62, NOW() - INTERVAL '1 day');

    -- User 8: Chill listener
    INSERT INTO user_playlist_listens (user_id, playlist_id, listen_count, last_listened_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440008', playlist_chill_vibes, 42, NOW() - INTERVAL '4 hours'),
        ('550e8400-e29b-41d4-a716-446655440008', playlist_indie, 28, NOW() - INTERVAL '8 hours');

    -- User 9: Newbie
    INSERT INTO user_playlist_listens (user_id, playlist_id, listen_count, last_listened_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440009', playlist_top_hits, 5, NOW() - INTERVAL '3 hours');

    -- User 10: Legendary listener
    INSERT INTO user_playlist_listens (user_id, playlist_id, listen_count, last_listened_at) VALUES
        ('550e8400-e29b-41d4-a716-446655440010', playlist_top_hits, 185, NOW() - INTERVAL '2 hours'),
        ('550e8400-e29b-41d4-a716-446655440010', playlist_pop_classics, 142, NOW() - INTERVAL '4 hours'),
        ('550e8400-e29b-41d4-a716-446655440010', playlist_dance_party, 118, NOW() - INTERVAL '6 hours'),
        ('550e8400-e29b-41d4-a716-446655440010', playlist_workout, 95, NOW() - INTERVAL '1 day');

END $$;

-- Insert genre preferences for users
-- User 1: Pop, Dance, Electronic
INSERT INTO user_genres (user_id, genre, preference_score) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'Pop', 15),
    ('550e8400-e29b-41d4-a716-446655440001', 'Dance', 12),
    ('550e8400-e29b-41d4-a716-446655440001', 'Electronic', 10);

-- User 2: Electronic, Dance, Pop
INSERT INTO user_genres (user_id, genre, preference_score) VALUES
    ('550e8400-e29b-41d4-a716-446655440002', 'Electronic', 18),
    ('550e8400-e29b-41d4-a716-446655440002', 'Dance', 14),
    ('550e8400-e29b-41d4-a716-446655440002', 'Pop', 8);

-- User 3: Chill, Indie, Pop
INSERT INTO user_genres (user_id, genre, preference_score) VALUES
    ('550e8400-e29b-41d4-a716-446655440003', 'Chill', 16),
    ('550e8400-e29b-41d4-a716-446655440003', 'Indie', 14),
    ('550e8400-e29b-41d4-a716-446655440003', 'Pop', 12);

-- User 4: Pop, Indie, Dance
INSERT INTO user_genres (user_id, genre, preference_score) VALUES
    ('550e8400-e29b-41d4-a716-446655440004', 'Pop', 20),
    ('550e8400-e29b-41d4-a716-446655440004', 'Indie', 15),
    ('550e8400-e29b-41d4-a716-446655440004', 'Dance', 10);

-- User 5: Dance, Electronic, Pop
INSERT INTO user_genres (user_id, genre, preference_score) VALUES
    ('550e8400-e29b-41d4-a716-446655440005', 'Dance', 25),
    ('550e8400-e29b-41d4-a716-446655440005', 'Electronic', 18),
    ('550e8400-e29b-41d4-a716-446655440005', 'Pop', 12);

-- User 6: Chill, Pop
INSERT INTO user_genres (user_id, genre, preference_score) VALUES
    ('550e8400-e29b-41d4-a716-446655440006', 'Chill', 10),
    ('550e8400-e29b-41d4-a716-446655440006', 'Pop', 5);

-- User 7: Pop, Dance, Electronic
INSERT INTO user_genres (user_id, genre, preference_score) VALUES
    ('550e8400-e29b-41d4-a716-446655440007', 'Pop', 35),
    ('550e8400-e29b-41d4-a716-446655440007', 'Dance', 30),
    ('550e8400-e29b-41d4-a716-446655440007', 'Electronic', 25);

-- User 8: Chill, Indie
INSERT INTO user_genres (user_id, genre, preference_score) VALUES
    ('550e8400-e29b-41d4-a716-446655440008', 'Chill', 22),
    ('550e8400-e29b-41d4-a716-446655440008', 'Indie', 18);

-- User 9: Pop
INSERT INTO user_genres (user_id, genre, preference_score) VALUES
    ('550e8400-e29b-41d4-a716-446655440009', 'Pop', 3);

-- User 10: Pop, Dance, Electronic, Indie
INSERT INTO user_genres (user_id, genre, preference_score) VALUES
    ('550e8400-e29b-41d4-a716-446655440010', 'Pop', 45),
    ('550e8400-e29b-41d4-a716-446655440010', 'Dance', 38),
    ('550e8400-e29b-41d4-a716-446655440010', 'Electronic', 32),
    ('550e8400-e29b-41d4-a716-446655440010', 'Indie', 28);

-- Insert sample game sessions for recent activity
-- User 1: Recent rhythm game sessions
INSERT INTO game_sessions (user_id, game_type, song_title, song_artist, score, duration_seconds, coins_earned, completed, started_at, ended_at, metadata) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'RHYTHM_GAME', 'Beat Drop', 'Various Artists', 28500, 195, 285, true, NOW() - INTERVAL '3 hours', NOW() - INTERVAL '2 hours 56 minutes', '{"accuracy": 95.2, "max_combo": 152}'),
    ('550e8400-e29b-41d4-a716-446655440001', 'DINO_GAME', 'Electronic Beats', 'DJ Mix', 12000, 142, 240, true, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour 58 minutes', '{"obstacles_dodged": 85}');

-- User 7: ProGamer sessions
INSERT INTO game_sessions (user_id, game_type, song_title, song_artist, score, duration_seconds, coins_earned, completed, started_at, ended_at, metadata) VALUES
    ('550e8400-e29b-41d4-a716-446655440007', 'RHYTHM_GAME', 'Ultimate Challenge', 'Pro Beats', 45000, 210, 450, true, NOW() - INTERVAL '1 hour', NOW() - INTERVAL '56 minutes', '{"accuracy": 98.7, "max_combo": 250, "perfect_hits": 180}'),
    ('550e8400-e29b-41d4-a716-446655440007', 'DINO_GAME', 'Speed Run', 'Fast Track', 25000, 188, 500, true, NOW() - INTERVAL '4 hours', NOW() - INTERVAL '3 hours 57 minutes', '{"obstacles_dodged": 180}');

-- User 10: Legendary sessions
INSERT INTO game_sessions (user_id, game_type, song_title, song_artist, score, duration_seconds, coins_earned, completed, started_at, ended_at, metadata) VALUES
    ('550e8400-e29b-41d4-a716-446655440010', 'RHYTHM_GAME', 'Legend Mode', 'Epic Orchestra', 52000, 245, 520, true, NOW() - INTERVAL '12 hours', NOW() - INTERVAL '11 hours 56 minutes', '{"accuracy": 99.1, "max_combo": 320, "perfect_hits": 240}'),
    ('550e8400-e29b-41d4-a716-446655440010', 'DINO_GAME', 'Marathon Run', 'Endurance Mix', 32000, 420, 640, true, NOW() - INTERVAL '15 hours', NOW() - INTERVAL '14 hours 53 minutes', '{"obstacles_dodged": 250}');

-- Insert sample coin transactions
INSERT INTO coin_transactions (user_id, transaction_type, amount, source, description, metadata, created_at) VALUES
    -- User 1 transactions
    ('550e8400-e29b-41d4-a716-446655440001', 'EARN', 285, 'RHYTHM_GAME', 'Score: 28500', '{"score": 28500, "game_type": "RHYTHM_GAME"}', NOW() - INTERVAL '3 hours'),
    ('550e8400-e29b-41d4-a716-446655440001', 'EARN', 240, 'DINO_GAME', 'Score: 12000', '{"score": 12000, "game_type": "DINO_GAME"}', NOW() - INTERVAL '2 hours'),
    ('550e8400-e29b-41d4-a716-446655440001', 'SPEND', 500, 'SHOP_PURCHASE', 'Unlocked special theme', '{"item": "theme_neon"}', NOW() - INTERVAL '1 day'),

    -- User 7 transactions (power user)
    ('550e8400-e29b-41d4-a716-446655440007', 'EARN', 450, 'RHYTHM_GAME', 'Score: 45000', '{"score": 45000, "game_type": "RHYTHM_GAME"}', NOW() - INTERVAL '1 hour'),
    ('550e8400-e29b-41d4-a716-446655440007', 'EARN', 500, 'DINO_GAME', 'Score: 25000', '{"score": 25000, "game_type": "DINO_GAME"}', NOW() - INTERVAL '4 hours'),
    ('550e8400-e29b-41d4-a716-446655440007', 'SPEND', 1000, 'SHOP_PURCHASE', 'Premium playlist unlock', '{"item": "premium_pack_1"}', NOW() - INTERVAL '2 days'),

    -- User 10 transactions (legendary)
    ('550e8400-e29b-41d4-a716-446655440010', 'EARN', 520, 'RHYTHM_GAME', 'Score: 52000', '{"score": 52000, "game_type": "RHYTHM_GAME"}', NOW() - INTERVAL '12 hours'),
    ('550e8400-e29b-41d4-a716-446655440010', 'EARN', 640, 'DINO_GAME', 'Score: 32000', '{"score": 32000, "game_type": "DINO_GAME"}', NOW() - INTERVAL '15 hours'),
    ('550e8400-e29b-41d4-a716-446655440010', 'SPEND', 2000, 'SHOP_PURCHASE', 'Ultimate bundle', '{"item": "ultimate_bundle"}', NOW() - INTERVAL '5 days');

-- Re-enable triggers
SET session_replication_role = 'origin';

-- Refresh materialized views for leaderboards
REFRESH MATERIALIZED VIEW rhythm_game_leaderboard;
REFRESH MATERIALIZED VIEW dino_game_leaderboard;

-- Commit transaction
COMMIT;

-- Verify data
SELECT
    'Users created: ' || COUNT(*) as result
FROM users;

SELECT
    'Total coins in system: ' || SUM(current_balance) as result
FROM user_coins;

SELECT
    'Total games played: ' || SUM(total_games_played) as result
FROM user_stats;

SELECT
    'Favorite playlists: ' || COUNT(*) as result
FROM user_favorite_playlists;

-- Display user summary
SELECT
    u.username,
    uc.current_balance as coins,
    us.total_games_played as games,
    us.rhythm_game_high_score as rhythm_score,
    us.dino_game_high_score as dino_score
FROM users u
JOIN user_coins uc ON uc.user_id = u.id
JOIN user_stats us ON us.user_id = u.id
ORDER BY us.total_games_played DESC;
