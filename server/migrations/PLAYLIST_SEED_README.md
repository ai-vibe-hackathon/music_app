# Playlist Seed Data

This document describes the seeded playlists for the Opheleon discover page.

## How to Run

To seed or re-seed the playlists, run:

```bash
PGPASSWORD=opheleon_dev_password psql -h localhost -p 5433 -U opheleon -d opheleon_dev -f server/migrations/seed_playlists.sql
```

## Seeded Playlists

The following 10 featured playlists have been created:

### 1. Pop Perfection 🎤
- **Genre**: Pop
- **Songs**: 8
- **Description**: The hottest pop tracks that define modern music. From chart-toppers to instant classics.
- **Songs**: Blinding Lights, Anti-Hero, Levitating, Shape of You, As It Was, Shake It Off, Blank Space, Don't Start Now

### 2. Chill Vibes 🌙
- **Genre**: Chill
- **Songs**: 7
- **Description**: Relaxing beats and smooth melodies for unwinding and focus time.

### 3. Dance All Night 💃
- **Genre**: Dance
- **Songs**: 6
- **Description**: High-energy dance tracks to keep the party going. Turn up the volume!

### 4. Hip-Hop Essentials 🎧
- **Genre**: Hip-Hop
- **Songs**: 5
- **Description**: Essential hip-hop tracks from the biggest artists in the game.

### 5. Indie Gems 🎸
- **Genre**: Indie
- **Songs**: 6
- **Description**: Hidden gems and indie favorites for the discerning listener.

### 6. Feel Good Anthems ☀️
- **Genre**: Pop
- **Songs**: 8
- **Description**: Uplifting tracks that put you in a great mood. Perfect for any time of day!

### 7. Late Night Drive 🌃
- **Genre**: R&B
- **Songs**: 7
- **Description**: Atmospheric tracks perfect for those midnight cruises through the city.

### 8. Workout Motivation 💪
- **Genre**: Energy
- **Songs**: 6
- **Description**: High-energy tracks to power through your workout. No excuses!

### 9. Heartbreak Hotel 💔
- **Genre**: Emotional
- **Songs**: 7
- **Description**: For when you are in your feelings. Emotional ballads and relatable lyrics.

### 10. Latin Heat 🔥
- **Genre**: Latin
- **Songs**: 3
- **Description**: Hot Latin tracks that make you want to move. ¡Vamos a bailar!

## Features

- All playlists are marked as **featured** (`is_featured = true`)
- Each playlist has a unique emoji cover
- Songs are properly ordered with position numbers
- Song counts are automatically calculated
- Uses `ON CONFLICT DO NOTHING` to allow re-running without duplicates

## Verification

To verify the playlists were created correctly:

```sql
-- Check all featured playlists
SELECT title, genre, song_count, cover_emoji
FROM playlists
WHERE is_featured = true
ORDER BY created_at;

-- Check songs in a specific playlist
SELECT p.title, s.name, a.name as artist, ps.position
FROM playlists p
JOIN playlist_songs ps ON p.id = ps.playlist_id
JOIN songs s ON ps.song_id = s.id
LEFT JOIN artists a ON s.artist_id = a.id
WHERE p.external_id = 'playlist_pop_hits_2024'
ORDER BY ps.position;
```

## Notes

- The script uses existing songs from the database
- Created_by is set to NULL (system-created playlists)
- Playlists can be safely re-run due to `ON CONFLICT` clauses
- To clear and start fresh, uncomment the DELETE statements at the top of seed_playlists.sql
