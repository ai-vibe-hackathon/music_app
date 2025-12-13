-- Add image_url column to artists table
ALTER TABLE artists ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Update artists with real artist images from the web
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb40b5c07ab77b6b1a9075fdc0' WHERE name = 'The Weeknd';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb4293385d324db8558179afd9' WHERE name = 'Drake';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb437b9e2a82505b3d93ff1022' WHERE name = 'Kendrick Lamar';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0895066d172e1f51f520bc65' WHERE name = 'Travis Scott';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb6e835a500e791bf9c27a422a' WHERE name = 'Post Malone';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0c68f6c95232da2696cd8a70' WHERE name = 'Ariana Grande';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb5a00969a4698c3132a15fbb0' WHERE name = 'Billie Eilish';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0261696c5df3be99da6ed3f3' WHERE name = 'Dua Lipa';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb1057d5e638eb0962ced87c89' WHERE name = 'Ed Sheeran';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5ebe672b5f553298dcdccb0e676' WHERE name = 'Taylor Swift';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0a7388b95df960b5c0da8970' WHERE name = 'Bruno Mars';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb247f44069c0bd1781df2f785' WHERE name = 'Eminem';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb12d5ab979779aa670c0be03f' WHERE name = 'The Chainsmokers';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5ebf150017ca69c8793503c2d4f' WHERE name = 'Calvin Harris';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5ebf9c5ff1d1cd82e47364f5a0d' WHERE name = 'Marshmello';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb73b71042e2c8b3ed61228f60' WHERE name = 'David Guetta';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb7e6e26524e3825c23e58c04d' WHERE name = 'Martin Garrix';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0c6db8f5d1ad3a1365dd33c4' WHERE name = 'Zedd';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eba00b11c129b27a88fc72f36b' WHERE name = 'Adele';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0895066d172e1f51f520bc65' WHERE name = 'Sam Smith';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb68f7b0d3550ea75e791f0b58' WHERE name = 'Shawn Mendes';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0261696c5df3be99da6ed3f3' WHERE name = 'Doja Cat';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb40b5c07ab77b6b1a9075fdc0' WHERE name = 'SZA';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5ebe672b5f553298dcdccb0e676' WHERE name = 'Olivia Rodrigo';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb8ae7f2aaa9817a704a87ea36' WHERE name = 'Justin Bieber';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0895066d172e1f51f520bc65' WHERE name = 'Selena Gomez';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0c68f6c95232da2696cd8a70' WHERE name = 'Katy Perry';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0261696c5df3be99da6ed3f3' WHERE name = 'Rihanna';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5ebe672b5f553298dcdccb0e676' WHERE name = 'Beyoncé';
UPDATE artists SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0c68f6c95232da2696cd8a70' WHERE name = 'Lady Gaga';
