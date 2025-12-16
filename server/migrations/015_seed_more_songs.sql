-- Add more artists
INSERT INTO artists (name, genre, icon, bio, is_featured) VALUES
('SZA', 'R&B', '💫', 'Grammy-winning R&B artist known for introspective lyrics', true),
('The Chainsmokers', 'Electronic', '🔗', 'DJ duo known for viral electronic hits', true),
('Coldplay', 'Rock', '🌟', 'British rock band with anthemic songs', true),
('Beyoncé', 'R&B', '👑', 'Queen Bey - iconic R&B and pop superstar', true),
('Bruno Mars', 'Pop', '🎩', 'Multi-talented performer with funk-pop style', true),
('Imagine Dragons', 'Rock', '🐉', 'Alternative rock band with powerful anthems', true),
('Harry Styles', 'Pop', '🍓', 'Former One Direction member turned solo pop star', true),
('Doja Cat', 'Hip Hop', '🐱', 'Versatile rapper and singer with viral hits', true),
('The 1975', 'Rock', '💗', 'British pop rock band with experimental sound', true),
('Travis Scott', 'Hip Hop', '🌵', 'Houston rapper known for psychedelic trap', true),
('Lil Nas X', 'Hip Hop', '🤠', 'Genre-bending artist who broke the internet', true),
('Adele', 'Pop', '🎤', 'British powerhouse vocalist', true),
('Rihanna', 'R&B', '💎', 'Barbadian singer and business mogul', true),
('Justin Bieber', 'Pop', '🎶', 'Canadian pop sensation', true),
('Lizzo', 'Pop', '🎺', 'Body-positive pop and R&B artist', true),
('Lana Del Rey', 'Pop', '🌹', 'Cinematic pop with nostalgic themes', true),
('Tame Impala', 'Rock', '🌀', 'Psychedelic rock project of Kevin Parker', true),
('Megan Thee Stallion', 'Hip Hop', '🐎', 'Houston rapper known for confident lyrics', true),
('21 Savage', 'Hip Hop', '🔪', 'Atlanta rapper with dark, melodic flow', true),
('Lorde', 'Pop', '👸', 'New Zealand indie pop artist', true);

-- Add more songs with YouTube URLs
INSERT INTO songs (name, artist_id, youtube_url, duration, difficulty, is_featured) VALUES
-- SZA (artist_id 13)
('Kill Bill', 13, 'https://www.youtube.com/watch?v=a8DFzho3Le4', 153, 'medium', true),
('Good Days', 13, 'https://www.youtube.com/watch?v=kS7nCe-2mIY', 279, 'easy', true),
('I Hate U', 13, 'https://www.youtube.com/watch?v=jRXNSWP5K0k', 175, 'medium', false),

-- The Chainsmokers (artist_id 14)
('Closer', 14, 'https://www.youtube.com/watch?v=PT2_F-1esPk', 244, 'medium', true),
('Don''t Let Me Down', 14, 'https://www.youtube.com/watch?v=Io0fBr1XBUA', 208, 'medium', true),
('Something Just Like This', 14, 'https://www.youtube.com/watch?v=FM7MFYoylVs', 247, 'easy', true),

-- Coldplay (artist_id 15)
('Viva La Vida', 15, 'https://www.youtube.com/watch?v=dvgZkm1xWPE', 242, 'medium', true),
('Fix You', 15, 'https://www.youtube.com/watch?v=k4V3Mo61fJM', 294, 'easy', true),
('Yellow', 15, 'https://www.youtube.com/watch?v=yKNxeF4KMsY', 269, 'easy', true),
('The Scientist', 15, 'https://www.youtube.com/watch?v=RB-RcX5DS5A', 309, 'medium', false),
('Adventure of a Lifetime', 15, 'https://www.youtube.com/watch?v=QtXby3twMmI', 263, 'medium', true),

-- Beyoncé (artist_id 16)
('Crazy in Love', 16, 'https://www.youtube.com/watch?v=ViwtNLUqkMY', 236, 'hard', true),
('Halo', 16, 'https://www.youtube.com/watch?v=bnVUHWCynig', 261, 'medium', true),
('Single Ladies', 16, 'https://www.youtube.com/watch?v=4m1EFMoRFvY', 193, 'hard', true),
('Formation', 16, 'https://www.youtube.com/watch?v=WDZJPJV__bQ', 206, 'medium', false),

-- Bruno Mars (artist_id 17)
('Uptown Funk', 17, 'https://www.youtube.com/watch?v=OPf0YbXqDm0', 269, 'hard', true),
('24K Magic', 17, 'https://www.youtube.com/watch?v=UqyT8IEBkvY', 226, 'medium', true),
('That''s What I Like', 17, 'https://www.youtube.com/watch?v=PMivT7MJ41M', 207, 'medium', true),
('Just the Way You Are', 17, 'https://www.youtube.com/watch?v=LjhCEhWiKXk', 221, 'easy', true),
('Locked Out of Heaven', 17, 'https://www.youtube.com/watch?v=e-fA-gBCkj0', 233, 'medium', false),

-- Imagine Dragons (artist_id 18)
('Believer', 18, 'https://www.youtube.com/watch?v=7wtfhZwyrcc', 204, 'hard', true),
('Radioactive', 18, 'https://www.youtube.com/watch?v=ktvTqknDobU', 186, 'medium', true),
('Thunder', 18, 'https://www.youtube.com/watch?v=fKopy74weus', 187, 'medium', true),
('Demons', 18, 'https://www.youtube.com/watch?v=mWRsgZuwf_8', 175, 'easy', true),
('Whatever It Takes', 18, 'https://www.youtube.com/watch?v=gOsM-DYAEhY', 201, 'medium', false),

-- Harry Styles (artist_id 19)
('As It Was', 19, 'https://www.youtube.com/watch?v=H5v3kku4y6Q', 167, 'easy', true),
('Watermelon Sugar', 19, 'https://www.youtube.com/watch?v=DkF1dEFkQKE', 174, 'medium', true),
('Sign of the Times', 19, 'https://www.youtube.com/watch?v=qN4ooNx77u0', 340, 'medium', true),
('Adore You', 19, 'https://www.youtube.com/watch?v=BEQ39DZGzP4', 207, 'easy', false),

-- Doja Cat (artist_id 20)
('Say So', 20, 'https://www.youtube.com/watch?v=pok8H_KF1FA', 239, 'medium', true),
('Woman', 20, 'https://www.youtube.com/watch?v=zdvW5VCR5fo', 172, 'hard', true),
('Kiss Me More', 20, 'https://www.youtube.com/watch?v=0EVVKs6DQLo', 208, 'medium', true),

-- The 1975 (artist_id 21)
('Somebody Else', 21, 'https://www.youtube.com/watch?v=Bimd2nZirT4', 348, 'medium', false),
('The Sound', 21, 'https://www.youtube.com/watch?v=FSnAllHtG70', 257, 'medium', true),

-- Travis Scott (artist_id 22)
('SICKO MODE', 22, 'https://www.youtube.com/watch?v=6ONRf7h3Mdk', 312, 'hard', true),
('goosebumps', 22, 'https://www.youtube.com/watch?v=Dst9gZkq1a8', 243, 'medium', true),
('HIGHEST IN THE ROOM', 22, 'https://www.youtube.com/watch?v=tfSS1e3kYeo', 176, 'medium', false),

-- Lil Nas X (artist_id 23)
('Old Town Road', 23, 'https://www.youtube.com/watch?v=w2Ov5jzm3j8', 113, 'easy', true),
('MONTERO', 23, 'https://www.youtube.com/watch?v=6swmTBVI83k', 137, 'medium', true),
('Industry Baby', 23, 'https://www.youtube.com/watch?v=UTHLKHL_whs', 212, 'hard', true),

-- Adele (artist_id 24)
('Hello', 24, 'https://www.youtube.com/watch?v=YQHsXMglC9A', 295, 'medium', true),
('Rolling in the Deep', 24, 'https://www.youtube.com/watch?v=rYEDA3JcQqw', 228, 'medium', true),
('Someone Like You', 24, 'https://www.youtube.com/watch?v=hLQl3WQQoQ0', 284, 'easy', true),
('Easy On Me', 24, 'https://www.youtube.com/watch?v=U3ASj1L6_sY', 224, 'medium', true),

-- Rihanna (artist_id 25)
('Umbrella', 25, 'https://www.youtube.com/watch?v=CvBfHwUxHIk', 258, 'medium', true),
('Diamonds', 25, 'https://www.youtube.com/watch?v=lWA2pjMjpBs', 225, 'easy', true),
('Work', 25, 'https://www.youtube.com/watch?v=HL1UzIK-flA', 219, 'medium', true),
('We Found Love', 25, 'https://www.youtube.com/watch?v=tg00YEETFzg', 216, 'hard', true),

-- Justin Bieber (artist_id 26)
('Sorry', 26, 'https://www.youtube.com/watch?v=fRh_vgS2dFE', 200, 'medium', true),
('Love Yourself', 26, 'https://www.youtube.com/watch?v=oyEuk8j8imI', 233, 'easy', true),
('What Do You Mean?', 26, 'https://www.youtube.com/watch?v=DK_0jXPuIr0', 205, 'medium', true),
('Peaches', 26, 'https://www.youtube.com/watch?v=tQ0yjYUFKAE', 198, 'medium', true),

-- Lizzo (artist_id 27)
('Truth Hurts', 27, 'https://www.youtube.com/watch?v=P00HMxdsVZI', 173, 'medium', true),
('Good as Hell', 27, 'https://www.youtube.com/watch?v=SmbmeOgWsqE', 159, 'easy', true),
('About Damn Time', 27, 'https://www.youtube.com/watch?v=YpqaWQiyQRA', 191, 'medium', true),

-- Lana Del Rey (artist_id 28)
('Summertime Sadness', 28, 'https://www.youtube.com/watch?v=TdrL3QxjyVw', 265, 'easy', false),
('Video Games', 28, 'https://www.youtube.com/watch?v=cE6wxDqdOV0', 284, 'easy', true),
('Young and Beautiful', 28, 'https://www.youtube.com/watch?v=o_1aF54DO60', 216, 'easy', true),

-- Tame Impala (artist_id 29)
('The Less I Know The Better', 29, 'https://www.youtube.com/watch?v=2SUwOgmvzK4', 216, 'medium', true),
('Feels Like We Only Go Backwards', 29, 'https://www.youtube.com/watch?v=wycjnCCgUes', 192, 'easy', false),
('Let It Happen', 29, 'https://www.youtube.com/watch?v=pFptt7Cargc', 467, 'hard', true),

-- Megan Thee Stallion (artist_id 30)
('Savage', 30, 'https://www.youtube.com/watch?v=EOxj2ROIxok', 183, 'hard', true),
('WAP', 30, 'https://www.youtube.com/watch?v=hsm4poTWjMs', 187, 'hard', true),
('Hot Girl Summer', 30, 'https://www.youtube.com/watch?v=vXVb4qRlPfI', 196, 'medium', false),

-- 21 Savage (artist_id 31)
('a lot', 31, 'https://www.youtube.com/watch?v=DmWWqogr_r8', 288, 'medium', true),
('Bank Account', 31, 'https://www.youtube.com/watch?v=p3a6OpY48jg', 220, 'medium', false),

-- Lorde (artist_id 32)
('Royals', 32, 'https://www.youtube.com/watch?v=nlcIKh6sBtc', 191, 'easy', true),
('Green Light', 32, 'https://www.youtube.com/watch?v=dMK_npDG12Q', 235, 'medium', true),
('Solar Power', 32, 'https://www.youtube.com/watch?v=wvsP_lzh2-8', 264, 'easy', false);

-- Update playlist assignments with new songs
-- Top Hits 2025 - add more current hits
INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
(1, 29, 11), (1, 55, 12), (1, 60, 13), (1, 70, 14), (1, 84, 15);

-- Rock Classics - add more rock anthems
INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
(2, 36, 4), (2, 38, 5), (2, 50, 6), (2, 52, 7), (2, 54, 8), (2, 79, 9);

-- Hip Hop Heat - add more hip hop
INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
(3, 59, 8), (3, 65, 9), (3, 66, 10), (3, 67, 11), (3, 86, 12), (3, 87, 13), (3, 89, 14);

-- Electronic Vibes - add more electronic
INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
(4, 32, 6), (4, 33, 7), (4, 34, 8);

-- Workout Motivation - add high energy tracks
INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
(6, 47, 6), (6, 49, 7), (6, 51, 8), (6, 60, 9), (6, 67, 10);

-- Late Night Feels - add moody tracks
INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
(7, 29, 6), (7, 30, 7), (7, 40, 8), (7, 81, 9), (7, 82, 10), (7, 83, 11);

-- Party Starters - add more bangers
INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
(8, 47, 7), (8, 48, 8), (8, 60, 9), (8, 86, 10), (8, 88, 11);

-- Create a new "Chill Vibes" playlist
INSERT INTO playlists (name, description, icon, genre_id, is_featured) VALUES
('Chill Vibes', 'Laid-back tracks for relaxation', '🌊', 1, true);

-- Add songs to Chill Vibes playlist (playlist_id 9)
INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
(9, 37, 1), (9, 39, 2), (9, 44, 3), (9, 56, 4), (9, 79, 5), (9, 81, 6), (9, 82, 7), (9, 83, 8), (9, 91, 9);

-- Create "Throwback Hits" playlist
INSERT INTO playlists (name, description, icon, genre_id, is_featured) VALUES
('Throwback Hits', 'Classic hits from the 2010s', '⏮️', 1, true);

-- Add songs to Throwback Hits (playlist_id 10)
INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
(10, 35, 1), (10, 36, 2), (10, 37, 3), (10, 41, 4), (10, 42, 5), (10, 47, 6),
(10, 74, 7), (10, 75, 8), (10, 76, 9), (10, 77, 10), (10, 91, 11);

-- Print summary
SELECT
    (SELECT COUNT(*) FROM genres) as total_genres,
    (SELECT COUNT(*) FROM artists) as total_artists,
    (SELECT COUNT(*) FROM playlists) as total_playlists,
    (SELECT COUNT(*) FROM songs) as total_songs,
    (SELECT COUNT(*) FROM playlist_songs) as total_playlist_songs;
