-- Migration: Themed Events System
-- Create tables for limited-time themed events with unlockable games and rewards

-- Themed Events table
CREATE TABLE IF NOT EXISTS themed_events (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    theme_type VARCHAR(100) NOT NULL, -- 'artist', 'genre', 'seasonal', etc.
    artist_id INTEGER REFERENCES artists(id),
    icon_emoji VARCHAR(10) DEFAULT '🎉',
    banner_image_url TEXT,
    background_color VARCHAR(50) DEFAULT '#8B5CF6',
    accent_color VARCHAR(50) DEFAULT '#A78BFA',
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    unlock_minutes_required INTEGER NOT NULL DEFAULT 30, -- Minutes of listening required
    game_type VARCHAR(100) NOT NULL DEFAULT 'trivia', -- 'trivia', 'rhythm', 'guessing', etc.
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User event progress tracking
CREATE TABLE IF NOT EXISTS user_event_progress (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_id INTEGER NOT NULL REFERENCES themed_events(id) ON DELETE CASCADE,
    minutes_listened INTEGER DEFAULT 0,
    is_unlocked BOOLEAN DEFAULT false,
    unlocked_at TIMESTAMP,
    last_listened_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, event_id)
);

-- Event listening sessions (tracks individual listening sessions)
CREATE TABLE IF NOT EXISTS event_listening_sessions (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_id INTEGER NOT NULL REFERENCES themed_events(id) ON DELETE CASCADE,
    song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
    duration_seconds INTEGER NOT NULL,
    listened_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Event rewards
CREATE TABLE IF NOT EXISTS event_rewards (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES themed_events(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    reward_type VARCHAR(100) NOT NULL, -- 'badge', 'avatar', 'theme', 'points', etc.
    icon_emoji VARCHAR(10) DEFAULT '🏆',
    image_url TEXT,
    rarity VARCHAR(50) DEFAULT 'common', -- 'common', 'rare', 'epic', 'legendary'
    points_value INTEGER DEFAULT 0,
    is_limited BOOLEAN DEFAULT true,
    unlock_requirement VARCHAR(255), -- e.g., 'play_game', 'perfect_score', 'participate'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User earned rewards
CREATE TABLE IF NOT EXISTS user_event_rewards (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_id INTEGER NOT NULL REFERENCES themed_events(id) ON DELETE CASCADE,
    reward_id INTEGER NOT NULL REFERENCES event_rewards(id) ON DELETE CASCADE,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, reward_id)
);

-- Event trivia questions
CREATE TABLE IF NOT EXISTS event_trivia_questions (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES themed_events(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    wrong_answer_1 TEXT NOT NULL,
    wrong_answer_2 TEXT NOT NULL,
    wrong_answer_3 TEXT NOT NULL,
    difficulty VARCHAR(50) DEFAULT 'medium', -- 'easy', 'medium', 'hard'
    points INTEGER DEFAULT 100,
    hint TEXT,
    explanation TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User trivia scores
CREATE TABLE IF NOT EXISTS user_event_trivia_scores (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_id INTEGER NOT NULL REFERENCES themed_events(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    questions_answered INTEGER NOT NULL,
    questions_correct INTEGER NOT NULL,
    time_taken_seconds INTEGER,
    played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Event leaderboard
CREATE TABLE IF NOT EXISTS event_leaderboard (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES themed_events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_score INTEGER DEFAULT 0,
    games_played INTEGER DEFAULT 0,
    best_score INTEGER DEFAULT 0,
    rank INTEGER,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(event_id, user_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_themed_events_dates ON themed_events(start_date, end_date, is_active);
CREATE INDEX IF NOT EXISTS idx_themed_events_artist ON themed_events(artist_id);
CREATE INDEX IF NOT EXISTS idx_user_event_progress_user ON user_event_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_event_progress_event ON user_event_progress(event_id);
CREATE INDEX IF NOT EXISTS idx_event_listening_sessions_user_event ON event_listening_sessions(user_id, event_id);
CREATE INDEX IF NOT EXISTS idx_event_rewards_event ON event_rewards(event_id);
CREATE INDEX IF NOT EXISTS idx_user_event_rewards_user ON user_event_rewards(user_id);
CREATE INDEX IF NOT EXISTS idx_event_trivia_questions_event ON event_trivia_questions(event_id);
CREATE INDEX IF NOT EXISTS idx_event_leaderboard_event ON event_leaderboard(event_id);
CREATE INDEX IF NOT EXISTS idx_event_leaderboard_rank ON event_leaderboard(event_id, rank);

-- Insert sample Blackpink themed event
INSERT INTO themed_events (
    name,
    description,
    theme_type,
    icon_emoji,
    background_color,
    accent_color,
    start_date,
    end_date,
    unlock_minutes_required,
    game_type
) VALUES (
    'BLACKPINK x Opheleon',
    'Test your BLACKPINK knowledge! Listen to BLACKPINK songs to unlock exclusive trivia and earn limited edition rewards.',
    'artist',
    '💗',
    '#FF1493',
    '#FFB6C1',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP + INTERVAL '7 days',
    15,
    'trivia'
) RETURNING id;

-- Get the event ID for inserting trivia questions (will be 1 if this is the first event)
-- Insert sample trivia questions for BLACKPINK event
INSERT INTO event_trivia_questions (event_id, question, correct_answer, wrong_answer_1, wrong_answer_2, wrong_answer_3, difficulty, points, hint, explanation) VALUES
(1, 'In what year did BLACKPINK officially debut?', '2016', '2015', '2017', '2018', 'easy', 100, 'Think about when "Boombayah" was released', 'BLACKPINK debuted on August 8, 2016 with the single album "Square One" featuring "Boombayah" and "Whistle".'),
(1, 'How many members are in BLACKPINK?', '4', '3', '5', '6', 'easy', 100, 'Count the main vocalists and rappers', 'BLACKPINK consists of four members: Jisoo, Jennie, Rosé, and Lisa.'),
(1, 'Which BLACKPINK member was born in New Zealand?', 'Rosé', 'Jennie', 'Jisoo', 'Lisa', 'medium', 150, 'She has a unique accent when speaking English', 'Rosé was born in Auckland, New Zealand before moving to Australia.'),
(1, 'What was BLACKPINK''s first music video to reach 1 billion views on YouTube?', 'DDU-DU DDU-DU', 'Boombayah', 'Kill This Love', 'How You Like That', 'medium', 150, 'Released in 2018', 'DDU-DU DDU-DU became the first K-pop group music video to reach 1 billion views.'),
(1, 'Which member is known as the "Main Dancer"?', 'Lisa', 'Jennie', 'Rosé', 'Jisoo', 'easy', 100, 'She''s from Thailand', 'Lisa is BLACKPINK''s main dancer and is known for her exceptional dance skills.'),
(1, 'What is the name of BLACKPINK''s official fandom?', 'BLINK', 'PINK', 'BP ARMY', 'QUEENS', 'easy', 100, 'Combine "Black" and "Pink"', 'The fandom name BLINK is a combination of "Black" and "Pink".'),
(1, 'Which fashion brand did Jennie become a global ambassador for?', 'Chanel', 'Dior', 'Gucci', 'Louis Vuitton', 'medium', 150, 'A French luxury fashion house', 'Jennie is a global ambassador for Chanel.'),
(1, 'In which year did BLACKPINK perform at Coachella?', '2019', '2018', '2020', '2021', 'medium', 150, 'The year before the pandemic', 'BLACKPINK became the first female K-pop group to perform at Coachella in 2019.'),
(1, 'What is Jisoo''s solo debut song called?', 'FLOWER', 'SOLO', 'On The Ground', 'MONEY', 'medium', 150, 'Released in 2023', 'Jisoo''s solo debut single is titled "FLOWER".'),
(1, 'Which record label does BLACKPINK belong to?', 'YG Entertainment', 'SM Entertainment', 'JYP Entertainment', 'HYBE', 'easy', 100, 'Same company as BIGBANG and 2NE1', 'BLACKPINK is under YG Entertainment.');

-- Insert sample rewards for BLACKPINK event
INSERT INTO event_rewards (event_id, name, description, reward_type, icon_emoji, rarity, points_value, unlock_requirement) VALUES
(1, 'BLINK Badge', 'Official BLINK member badge', 'badge', '💗', 'common', 50, 'participate'),
(1, 'Crown Avatar Frame', 'Limited edition BLACKPINK crown frame', 'avatar', '👑', 'rare', 100, 'play_game'),
(1, 'Pink Venom Theme', 'Exclusive Pink Venom color theme', 'theme', '🎨', 'epic', 200, 'score_500'),
(1, 'Legendary BLINK Title', 'Legendary BLINK title and badge', 'badge', '✨', 'legendary', 500, 'perfect_score');
