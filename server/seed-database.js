import pool from './db.js'

async function seedDatabase() {
  const client = await pool.connect()

  try {
    console.log('🌱 Starting database seeding...')

    // Start transaction
    await client.query('BEGIN')

    // Clear existing data (in reverse order of dependencies)
    console.log('Clearing existing data...')
    await client.query(`
      TRUNCATE TABLE playlist_songs, song_stems, songs, playlists, artists, genres RESTART IDENTITY CASCADE
    `)

    // Insert Genres
    console.log('Inserting genres...')
    const genreResult = await client.query(`
      INSERT INTO genres (name, description, icon, is_featured) VALUES
      ('Pop', 'Popular music with catchy melodies', '🎤', true),
      ('Rock', 'Guitar-driven energetic music', '🎸', true),
      ('Hip Hop', 'Rhythm and rhyme based music', '🎧', true),
      ('Electronic', 'Synthesizer and digital beats', '🎹', true),
      ('Jazz', 'Improvised and sophisticated music', '🎺', false),
      ('Classical', 'Traditional orchestral compositions', '🎻', false),
      ('R&B', 'Rhythm and blues soul music', '🎵', true),
      ('Country', 'American folk and storytelling', '🤠', false)
      RETURNING id
    `)
    console.log(`✓ Inserted ${genreResult.rowCount} genres`)

    // Insert Artists
    console.log('Inserting artists...')
    const artistResult = await client.query(`
      INSERT INTO artists (name, genre, icon, bio, is_featured) VALUES
      ('Taylor Swift', 'Pop', '👸', 'American singer-songwriter known for narrative songs about her personal life', true),
      ('The Weeknd', 'R&B', '🌙', 'Canadian singer known for his unique falsetto and dark themes', true),
      ('Drake', 'Hip Hop', '🦉', 'Canadian rapper and global music icon', true),
      ('Dua Lipa', 'Pop', '💃', 'British pop star with disco-influenced sound', true),
      ('Arctic Monkeys', 'Rock', '🐵', 'British indie rock band from Sheffield', true),
      ('Billie Eilish', 'Pop', '👁️', 'Gen Z pop icon known for whisper-pop style', true),
      ('Post Malone', 'Hip Hop', '🎮', 'American rapper blending hip hop with rock and pop', true),
      ('Ariana Grande', 'Pop', '☁️', 'American singer with powerful vocals', true),
      ('Ed Sheeran', 'Pop', '🎸', 'British singer-songwriter with acoustic style', true),
      ('Kendrick Lamar', 'Hip Hop', '👑', 'Pulitzer Prize winning rapper and storyteller', true),
      ('Olivia Rodrigo', 'Pop', '🦋', 'Young pop-rock sensation', true),
      ('Bad Bunny', 'Hip Hop', '🐰', 'Puerto Rican reggaeton and Latin trap artist', true)
      RETURNING id
    `)
    console.log(`✓ Inserted ${artistResult.rowCount} artists`)

    // Insert Playlists
    console.log('Inserting playlists...')
    const playlistResult = await client.query(`
      INSERT INTO playlists (name, description, icon, genre_id, is_featured) VALUES
      ('Top Hits 2025', 'The biggest songs dominating the charts right now', '🔥', 1, true),
      ('Rock Classics', 'Timeless rock anthems that never get old', '⚡', 2, true),
      ('Hip Hop Heat', 'The hottest rap tracks of the moment', '💎', 3, true),
      ('Electronic Vibes', 'Pulsing beats and synth waves', '🌊', 4, true),
      ('Chill Acoustic', 'Relaxing acoustic guitar melodies', '🎸', 1, false),
      ('Workout Motivation', 'High energy tracks to power your workout', '💪', 3, true),
      ('Late Night Feels', 'Moody tracks for late night listening', '🌙', 7, true),
      ('Party Starters', 'Get the party started with these bangers', '🎉', 1, true)
      RETURNING id
    `)
    console.log(`✓ Inserted ${playlistResult.rowCount} playlists`)

    // Insert Songs with YouTube URLs
    console.log('Inserting songs...')
    const songResult = await client.query(`
      INSERT INTO songs (name, artist_id, youtube_url, duration, difficulty, is_featured) VALUES
      -- Taylor Swift
      ('Anti-Hero', 1, 'https://www.youtube.com/watch?v=b1kbLwvqugk', 200, 'medium', true),
      ('Shake It Off', 1, 'https://www.youtube.com/watch?v=nfWlot6h_JM', 219, 'easy', true),
      ('Blank Space', 1, 'https://www.youtube.com/watch?v=e-ORhEE9VVg', 231, 'medium', true),

      -- The Weeknd
      ('Blinding Lights', 2, 'https://www.youtube.com/watch?v=fHI8X4OXluQ', 200, 'medium', true),
      ('Starboy', 2, 'https://www.youtube.com/watch?v=34Na4j8AVgA', 230, 'medium', true),
      ('Save Your Tears', 2, 'https://www.youtube.com/watch?v=XXYlFuWEuKI', 215, 'easy', false),

      -- Drake
      ('God''s Plan', 3, 'https://www.youtube.com/watch?v=xpVfcZ0ZcFM', 218, 'medium', true),
      ('One Dance', 3, 'https://www.youtube.com/watch?v=k9H1Qr8y0GY', 173, 'easy', true),
      ('Hotline Bling', 3, 'https://www.youtube.com/watch?v=uxpDa-c-4Mc', 267, 'medium', false),

      -- Dua Lipa
      ('Levitating', 4, 'https://www.youtube.com/watch?v=TUVcZfQe-Kw', 203, 'medium', true),
      ('Don''t Start Now', 4, 'https://www.youtube.com/watch?v=oygrmJFKYZY', 183, 'easy', true),
      ('Physical', 4, 'https://www.youtube.com/watch?v=9HDEHj2yzew', 194, 'medium', false),

      -- Arctic Monkeys
      ('Do I Wanna Know?', 5, 'https://www.youtube.com/watch?v=bpOSxM0rNPM', 272, 'hard', true),
      ('505', 5, 'https://www.youtube.com/watch?v=qU9mHegkTc4', 253, 'medium', false),

      -- Billie Eilish
      ('bad guy', 6, 'https://www.youtube.com/watch?v=DyDfgMOUjCI', 194, 'medium', true),
      ('everything i wanted', 6, 'https://www.youtube.com/watch?v=qCTMq7xvdXU', 245, 'easy', false),
      ('Happier Than Ever', 6, 'https://www.youtube.com/watch?v=5GJWxDKyk3A', 298, 'hard', true),

      -- Post Malone
      ('Circles', 7, 'https://www.youtube.com/watch?v=wXhTHyIgQ_U', 215, 'easy', true),
      ('Sunflower', 7, 'https://www.youtube.com/watch?v=ApXoWvfEYVU', 158, 'easy', true),

      -- Ariana Grande
      ('7 rings', 8, 'https://www.youtube.com/watch?v=QYh6mYIJG2Y', 179, 'medium', true),
      ('thank u, next', 8, 'https://www.youtube.com/watch?v=gl1aHhXnN1k', 207, 'medium', true),

      -- Ed Sheeran
      ('Shape of You', 9, 'https://www.youtube.com/watch?v=JGwWNGJdvx8', 233, 'medium', true),
      ('Perfect', 9, 'https://www.youtube.com/watch?v=2Vv-BfVoq4g', 263, 'easy', true),

      -- Kendrick Lamar
      ('HUMBLE.', 10, 'https://www.youtube.com/watch?v=tvTRZJ-4EyI', 177, 'hard', true),
      ('DNA.', 10, 'https://www.youtube.com/watch?v=NLZRYQMLDW4', 185, 'hard', false),

      -- Olivia Rodrigo
      ('good 4 u', 11, 'https://www.youtube.com/watch?v=gNi_6U5Pm_o', 178, 'medium', true),
      ('drivers license', 11, 'https://www.youtube.com/watch?v=ZmDBbnmKpqQ', 242, 'easy', true),

      -- Bad Bunny
      ('Tití Me Preguntó', 12, 'https://www.youtube.com/watch?v=lNaVHaGvlt8', 253, 'medium', true),
      ('Moscow Mule', 12, 'https://www.youtube.com/watch?v=DTxAdIHYVMs', 245, 'medium', false)
      RETURNING id
    `)
    console.log(`✓ Inserted ${songResult.rowCount} songs`)

    // Link songs to playlists
    console.log('Linking songs to playlists...')

    // Top Hits 2025
    await client.query(`
      INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
      (1, 1, 1), (1, 4, 2), (1, 7, 3), (1, 10, 4), (1, 11, 5),
      (1, 15, 6), (1, 18, 7), (1, 19, 8), (1, 22, 9), (1, 24, 10)
    `)

    // Rock Classics
    await client.query(`
      INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
      (2, 13, 1), (2, 14, 2), (2, 17, 3)
    `)

    // Hip Hop Heat
    await client.query(`
      INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
      (3, 7, 1), (3, 8, 2), (3, 9, 3), (3, 23, 4), (3, 24, 5), (3, 27, 6), (3, 28, 7)
    `)

    // Electronic Vibes
    await client.query(`
      INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
      (4, 4, 1), (4, 5, 2), (4, 10, 3), (4, 11, 4), (4, 12, 5)
    `)

    // Chill Acoustic
    await client.query(`
      INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
      (5, 21, 1), (5, 22, 2), (5, 26, 3), (5, 16, 4)
    `)

    // Workout Motivation
    await client.query(`
      INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
      (6, 7, 1), (6, 23, 2), (6, 11, 3), (6, 15, 4), (6, 25, 5)
    `)

    // Late Night Feels
    await client.query(`
      INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
      (7, 4, 1), (7, 5, 2), (7, 6, 3), (7, 16, 4), (7, 26, 5)
    `)

    // Party Starters
    await client.query(`
      INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES
      (8, 2, 1), (8, 8, 2), (8, 10, 3), (8, 18, 4), (8, 19, 5), (8, 27, 6)
    `)

    console.log('✓ Linked songs to playlists')

    // Commit transaction
    await client.query('COMMIT')

    // Print summary
    const summary = await client.query(`
      SELECT
        (SELECT COUNT(*) FROM genres) as total_genres,
        (SELECT COUNT(*) FROM artists) as total_artists,
        (SELECT COUNT(*) FROM playlists) as total_playlists,
        (SELECT COUNT(*) FROM songs) as total_songs,
        (SELECT COUNT(*) FROM playlist_songs) as total_playlist_songs
    `)

    console.log('\n✅ Database seeding completed successfully!')
    console.log('Summary:')
    console.log(`  - Genres: ${summary.rows[0].total_genres}`)
    console.log(`  - Artists: ${summary.rows[0].total_artists}`)
    console.log(`  - Playlists: ${summary.rows[0].total_playlists}`)
    console.log(`  - Songs: ${summary.rows[0].total_songs}`)
    console.log(`  - Playlist-Song relationships: ${summary.rows[0].total_playlist_songs}`)

  } catch (error) {
    await client.query('ROLLBACK')
    console.error('❌ Error seeding database:', error)
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

// Run the seeding
seedDatabase().catch(error => {
  console.error('Fatal error:', error)
  process.exit(1)
})
