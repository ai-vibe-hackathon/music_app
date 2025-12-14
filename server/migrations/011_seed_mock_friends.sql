-- Seed mock friend users that are referenced in Social.jsx
-- These need to exist so we can add displayed rewards for them

-- Insert mock friends (only if they don't already exist)
INSERT INTO users (id, username, email, password_hash, created_at)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'MusicLover42', 'musiclover42@example.com', '$2b$10$dummyhash1', CURRENT_TIMESTAMP),
  ('00000000-0000-0000-0000-000000000002', 'BeatMaster99', 'beatmaster99@example.com', '$2b$10$dummyhash2', CURRENT_TIMESTAMP),
  ('00000000-0000-0000-0000-000000000003', 'RhythmQueen', 'rhythmqueen@example.com', '$2b$10$dummyhash3', CURRENT_TIMESTAMP),
  ('00000000-0000-0000-0000-000000000004', 'GeoRunner', 'georunner@example.com', '$2b$10$dummyhash4', CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- Add displayed rewards for the mock friends to demonstrate the feature
INSERT INTO user_displayed_rewards (user_id, displayed_badge_id, displayed_title_id)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'rhythm_master', 'maestro'),
  ('00000000-0000-0000-0000-000000000002', 'perfect_streak', 'legend'),
  ('00000000-0000-0000-0000-000000000003', 'music_explorer', 'virtuoso'),
  ('550e8400-e29b-41d4-a716-446655440007', 'champion', 'pro_gamer')
ON CONFLICT (user_id) DO UPDATE SET
  displayed_badge_id = EXCLUDED.displayed_badge_id,
  displayed_title_id = EXCLUDED.displayed_title_id,
  updated_at = NOW();
