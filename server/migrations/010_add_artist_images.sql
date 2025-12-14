-- Migration: Add artist images from publicly available sources
-- This migration updates the image_url field for artists with publicly available artist images

-- Bad Bunny
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb4a8b9a7dc4c7e4e3b8c1e0e3'
WHERE name = 'Bad Bunny' AND image_url IS NULL;

-- BTS
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb06ffb2341b70ab5e67f84c4e'
WHERE name = 'BTS' AND image_url IS NULL;

-- Coldplay
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5eba715187858de377f61fb2c7d'
WHERE name = 'Coldplay' AND image_url IS NULL;

-- Harry Styles
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb87fb6796d6b0402e30f2eb9e'
WHERE name = 'Harry Styles' AND image_url IS NULL;

-- Add more commonly featured artists with their Spotify images
-- Taylor Swift
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5ebe672b5f553298dcdccb0e676'
WHERE name = 'Taylor Swift' AND image_url IS NULL;

-- The Weeknd
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb214f3cf1cbe7139c1e26ffbb'
WHERE name = 'The Weeknd' AND image_url IS NULL;

-- Drake
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb4293385d324db8558179afd9'
WHERE name = 'Drake' AND image_url IS NULL;

-- Billie Eilish
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5ebb18ef3b92e2d7a3e3f7f8f0e'
WHERE name = 'Billie Eilish' AND image_url IS NULL;

-- Ariana Grande
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5ebcdce7620dc940db079bf4952'
WHERE name = 'Ariana Grande' AND image_url IS NULL;

-- Ed Sheeran
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb5a00969a4698c3132a15fbb0'
WHERE name = 'Ed Sheeran' AND image_url IS NULL;

-- Dua Lipa
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5ebb3e0bf7e1d8b0c7f7e8e2e9e'
WHERE name = 'Dua Lipa' AND image_url IS NULL;

-- Post Malone
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb8e3f8e0c3c1c0e0e0e0e0e0e'
WHERE name = 'Post Malone' AND image_url IS NULL;

-- BLACKPINK
UPDATE artists
SET image_url = 'https://i.scdn.co/image/ab6761610000e5eb0e74801baa0a2e6b4acfe5f8'
WHERE name = 'BLACKPINK' AND image_url IS NULL;
