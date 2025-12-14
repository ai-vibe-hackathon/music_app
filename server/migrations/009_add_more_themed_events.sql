-- Migration: Add More Unique Themed Events
-- Creates diverse themed events for different artists and genres

-- Insert BTS Winter Special Event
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
    'BTS Winter Wonderland',
    'Celebrate winter with BTS! Listen to their cozy winter tracks and test your ARMY knowledge.',
    'seasonal',
    '❄️',
    '#5B9BD5',
    '#9DC3E6',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP + INTERVAL '14 days',
    20,
    'trivia'
) RETURNING id;

-- Insert Taylor Swift Era Event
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
    'The Eras Experience',
    'Journey through Taylor Swift''s iconic eras! From country to pop, test your Swiftie knowledge.',
    'artist',
    '✨',
    '#B8860B',
    '#FFD700',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP + INTERVAL '10 days',
    25,
    'trivia'
) RETURNING id;

-- Insert K-Pop Legends Event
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
    'K-Pop Legends Challenge',
    'Think you know K-Pop? Test your knowledge across multiple generations of Korean pop!',
    'genre',
    '🎤',
    '#9B59B6',
    '#BB8FCE',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP + INTERVAL '7 days',
    15,
    'trivia'
) RETURNING id;

-- Add sample trivia questions for BTS event (ID will be 2)
INSERT INTO event_trivia_questions (event_id, question, correct_answer, wrong_answer_1, wrong_answer_2, wrong_answer_3, difficulty, points, hint) VALUES
(2, 'What does BTS stand for?', 'Bangtan Sonyeondan', 'Beyond The Scene', 'Born To Shine', 'Boys To Success', 'easy', 100, 'The Korean name'),
(2, 'How many members are in BTS?', '7', '5', '6', '8', 'easy', 100, 'Lucky number'),
(2, 'In what year did BTS debut?', '2013', '2012', '2014', '2015', 'medium', 150, 'Over 10 years ago'),
(2, 'What is BTS''s fandom called?', 'ARMY', 'SQUAD', 'BANGTAN', 'SOLDIERS', 'easy', 100, 'Military inspired'),
(2, 'Which member is known as the leader?', 'RM', 'Jin', 'Suga', 'J-Hope', 'easy', 100, 'Rap Monster');

-- Add sample rewards for BTS event
INSERT INTO event_rewards (event_id, name, description, reward_type, icon_emoji, rarity, points_value, unlock_requirement) VALUES
(2, 'ARMY Badge', 'Official ARMY membership badge', 'badge', '💜', 'common', 50, 'participate'),
(2, 'Winter Vibes Frame', 'Cozy winter-themed avatar frame', 'avatar', '❄️', 'rare', 100, 'play_game'),
(2, 'Purple Ocean Theme', 'BTS signature purple color theme', 'theme', '💜', 'epic', 200, 'score_500');

-- Add sample trivia questions for Taylor Swift event (ID will be 3)
INSERT INTO event_trivia_questions (event_id, question, correct_answer, wrong_answer_1, wrong_answer_2, wrong_answer_3, difficulty, points, hint) VALUES
(3, 'What was Taylor Swift''s debut single?', 'Tim McGraw', 'Teardrops on My Guitar', 'Our Song', 'Love Story', 'medium', 150, 'Named after a country singer'),
(3, 'Which album features the song "Shake It Off"?', '1989', 'Red', 'Reputation', 'Lover', 'easy', 100, 'Birth year'),
(3, 'How many albums has Taylor re-recorded as of 2024?', '4', '3', '5', '6', 'medium', 150, 'Taylor''s Version'),
(3, 'What is Taylor Swift''s favorite number?', '13', '7', '11', '22', 'easy', 100, 'Unlucky for some'),
(3, 'Which album won Album of the Year at the Grammys THREE times?', 'Fearless, 1989, Folklore', 'Red, Reputation, Lover', 'Speak Now, Red, Midnights', '1989, Reputation, Evermore', 'hard', 200, 'Three different eras');

-- Add sample rewards for Taylor Swift event
INSERT INTO event_rewards (event_id, name, description, reward_type, icon_emoji, rarity, points_value, unlock_requirement) VALUES
(3, 'Swiftie Badge', 'Certified Swiftie badge', 'badge', '✨', 'common', 50, 'participate'),
(3, 'Era Crown Frame', 'Eras Tour inspired frame', 'avatar', '👑', 'rare', 100, 'play_game'),
(3, 'Folklore Aesthetic', 'Cottagecore folklore theme', 'theme', '🌲', 'epic', 200, 'score_500'),
(3, 'Mastermind Title', 'Legendary Mastermind title', 'badge', '🎯', 'legendary', 500, 'perfect_score');

-- Add sample trivia questions for K-Pop Legends event (ID will be 4)
INSERT INTO event_trivia_questions (event_id, question, correct_answer, wrong_answer_1, wrong_answer_2, wrong_answer_3, difficulty, points, hint) VALUES
(4, 'Which group is known as the "Kings of K-Pop"?', 'BIGBANG', 'BTS', 'EXO', 'Super Junior', 'medium', 150, 'YG Entertainment'),
(4, 'What does "K-Pop" stand for?', 'Korean Pop', 'Korea Pop', 'K-Style Pop', 'Korean Popular', 'easy', 100, 'Country + Genre'),
(4, 'Which was the first K-Pop group to perform at Coachella?', 'BLACKPINK', 'BTS', 'BIGBANG', 'TWICE', 'medium', 150, '2019 breakthrough'),
(4, 'Which entertainment company is known as the "Big 3"?', 'SM, YG, JYP', 'HYBE, SM, YG', 'YG, JYP, HYBE', 'SM, JYP, HYBE', 'medium', 150, 'The original three');

-- Add sample rewards for K-Pop event
INSERT INTO event_rewards (event_id, name, description, reward_type, icon_emoji, rarity, points_value, unlock_requirement) VALUES
(4, 'K-Pop Fan Badge', 'True K-Pop fan badge', 'badge', '🎤', 'common', 50, 'participate'),
(4, 'Lightstick Frame', 'Official lightstick avatar frame', 'avatar', '💡', 'rare', 100, 'play_game'),
(4, 'Hallyu Wave Theme', 'Korean wave color theme', 'theme', '🌊', 'epic', 200, 'score_500');
