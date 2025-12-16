-- Add 50+ more songs using existing artists
-- Artist IDs: The Weeknd (16), Taylor Swift (17), Drake (18), Dua Lipa (19), Bad Bunny (20),
-- Billie Eilish (21), Ed Sheeran (22), Ariana Grande (23), Post Malone (24), Olivia Rodrigo (25),
-- BTS (26), Coldplay (27), SZA (28), Harry Styles (29), Travis Scott (30)

INSERT INTO songs (name, artist_id, youtube_url, duration, difficulty, is_featured) VALUES
-- The Weeknd (16) - already has Blinding Lights, Starboy, Save Your Tears
('After Hours', 16, 'https://www.youtube.com/watch?v=ygTZZpVkmKg', 361, 'medium', true),
('I Feel It Coming', 16, 'https://www.youtube.com/watch?v=qFLhGq0060w', 269, 'easy', false),
('Can''t Feel My Face', 16, 'https://www.youtube.com/watch?v=KEI4qSrkPAs', 213, 'medium', true),

-- Taylor Swift (17) - already has Anti-Hero, Shake It Off, Blank Space
('Lover', 17, 'https://www.youtube.com/watch?v=e-ORhEE9VVg', 221, 'easy', true),
('Cardigan', 17, 'https://www.youtube.com/watch?v=K-a8s8OLBSE', 239, 'medium', false),
('Willow', 17, 'https://www.youtube.com/watch?v=RsEZmictANA', 214, 'easy', false),

-- Drake (18) - already has God''s Plan, One Dance, Hotline Bling
('In My Feelings', 18, 'https://www.youtube.com/watch?v=DRS_PpOrUZ4', 217, 'medium', true),
('Passionfruit', 18, 'https://www.youtube.com/watch?v=COz9lDCFHjw', 298, 'easy', false),
('Nice For What', 18, 'https://www.youtube.com/watch?v=U9BwWKXjVaI', 210, 'medium', true),

-- Dua Lipa (19) - already has Levitating, Don''t Start Now, Physical
('New Rules', 19, 'https://www.youtube.com/watch?v=k2qgadSvNyU', 209, 'medium', true),
('IDGAF', 19, 'https://www.youtube.com/watch?v=Mgfe5tIwOj0', 217, 'medium', false),
('Break My Heart', 19, 'https://www.youtube.com/watch?v=Nj2U6rhnucI', 221, 'easy', false),

-- Bad Bunny (20) - already has Tití Me Preguntó, Moscow Mule
('Dakiti', 20, 'https://www.youtube.com/watch?v=WXzFCS72QIA', 205, 'hard', true),
('Callaita', 20, 'https://www.youtube.com/watch?v=gHs3VYzZQfk', 250, 'medium', true),
('Yonaguni', 20, 'https://www.youtube.com/watch?v=6iA49NUKVco', 204, 'medium', false),

-- Billie Eilish (21) - already has bad guy, everything i wanted, Happier Than Ever
('Lovely', 21, 'https://www.youtube.com/watch?v=V1Pl8CzNzCw', 200, 'easy', true),
('when the party''s over', 21, 'https://www.youtube.com/watch?v=pbMwTqkKSps', 195, 'easy', true),
('bury a friend', 21, 'https://www.youtube.com/watch?v=HUHC9tYz8ik', 193, 'hard', false),

-- Ed Sheeran (22) - already has Shape of You, Perfect
('Thinking Out Loud', 22, 'https://www.youtube.com/watch?v=lp-EO5I60KA', 281, 'easy', true),
('Photograph', 22, 'https://www.youtube.com/watch?v=nSDgHBxUbVQ', 258, 'easy', true),
('Castle on the Hill', 22, 'https://www.youtube.com/watch?v=K0ibBPhiaG0', 261, 'medium', false),
('Bad Habits', 22, 'https://www.youtube.com/watch?v=orJSJGHjBLI', 231, 'medium', true),

-- Ariana Grande (23) - already has 7 rings, thank u next
('positions', 23, 'https://www.youtube.com/watch?v=tcYodQoapMg', 172, 'medium', true),
('God is a woman', 23, 'https://www.youtube.com/watch?v=kHLHSlExFis', 197, 'medium', true),
('no tears left to cry', 23, 'https://www.youtube.com/watch?v=ffxKSjUwKdU', 205, 'hard', true),
('Side To Side', 23, 'https://www.youtube.com/watch?v=SXiSVQZLje8', 226, 'hard', false),

-- Post Malone (24) - already has Circles, Sunflower
('Rockstar', 24, 'https://www.youtube.com/watch?v=UceaB4D0jpo', 218, 'hard', true),
('Congratulations', 24, 'https://www.youtube.com/watch?v=SC4xMk98Pdc', 220, 'medium', true),
('Better Now', 24, 'https://www.youtube.com/watch?v=UYwF-jdcVjY', 231, 'medium', false),
('White Iverson', 24, 'https://www.youtube.com/watch?v=SLsTskih7_I', 260, 'easy', false),

-- Olivia Rodrigo (25) - already has good 4 u, drivers license
('deja vu', 25, 'https://www.youtube.com/watch?v=_lBaIWpIKlg', 215, 'medium', true),
('traitor', 25, 'https://www.youtube.com/watch?v=WPQkFDgdI2Y', 229, 'easy', false),
('vampire', 25, 'https://www.youtube.com/watch?v=RlPNh_PBZb4', 219, 'medium', true),

-- BTS (26)
('Dynamite', 26, 'https://www.youtube.com/watch?v=gdZLi9oWNZg', 199, 'hard', true),
('Butter', 26, 'https://www.youtube.com/watch?v=WMweEpGlu_U', 164, 'medium', true),
('Boy With Luv', 26, 'https://www.youtube.com/watch?v=XsX3ATc3FbA', 230, 'hard', true),
('IDOL', 26, 'https://www.youtube.com/watch?v=pBuZEGYXA6E', 216, 'hard', false),

-- Coldplay (27)
('Viva La Vida', 27, 'https://www.youtube.com/watch?v=dvgZkm1xWPE', 242, 'medium', true),
('Fix You', 27, 'https://www.youtube.com/watch?v=k4V3Mo61fJM', 294, 'easy', true),
('Yellow', 27, 'https://www.youtube.com/watch?v=yKNxeF4KMsY', 269, 'easy', true),
('The Scientist', 27, 'https://www.youtube.com/watch?v=RB-RcX5DS5A', 309, 'medium', false),
('Adventure of a Lifetime', 27, 'https://www.youtube.com/watch?v=QtXby3twMmI', 263, 'medium', true),

-- SZA (28)
('Kill Bill', 28, 'https://www.youtube.com/watch?v=a8DFzho3Le4', 153, 'medium', true),
('Good Days', 28, 'https://www.youtube.com/watch?v=kS7nCe-2mIY', 279, 'easy', true),
('I Hate U', 28, 'https://www.youtube.com/watch?v=jRXNSWP5K0k', 175, 'medium', false),
('All The Stars', 28, 'https://www.youtube.com/watch?v=JQbjS0_ZfJ0', 232, 'medium', true),

-- Harry Styles (29)
('As It Was', 29, 'https://www.youtube.com/watch?v=H5v3kku4y6Q', 167, 'easy', true),
('Watermelon Sugar', 29, 'https://www.youtube.com/watch?v=DkF1dEFkQKE', 174, 'medium', true),
('Sign of the Times', 29, 'https://www.youtube.com/watch?v=qN4ooNx77u0', 340, 'medium', true),
('Adore You', 29, 'https://www.youtube.com/watch?v=BEQ39DZGzP4', 207, 'easy', false),
('Golden', 29, 'https://www.youtube.com/watch?v=P3cffdsEXXw', 206, 'medium', false),

-- Travis Scott (30)
('SICKO MODE', 30, 'https://www.youtube.com/watch?v=6ONRf7h3Mdk', 312, 'hard', true),
('goosebumps', 30, 'https://www.youtube.com/watch?v=Dst9gZkq1a8', 243, 'medium', true),
('HIGHEST IN THE ROOM', 30, 'https://www.youtube.com/watch?v=tfSS1e3kYeo', 176, 'medium', false),
('Antidote', 30, 'https://www.youtube.com/watch?v=KnZ8h3MRuYg', 244, 'hard', false);

-- Print summary
SELECT COUNT(*) as total_songs FROM songs;
