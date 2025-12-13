import pool from '../db.js'

async function seedPlaylists() {
  const client = await pool.connect()

  try {
    console.log('Starting to seed genres and playlists...\n')

    await client.query('BEGIN')

    // Insert genres
    console.log('📦 Seeding genres...')
    await client.query(`
      INSERT INTO genres (name, description, icon, is_featured) VALUES
        ('Pop', 'Popular mainstream music', '🎤', true),
        ('Rock', 'Rock and alternative music', '🎸', true),
        ('Hip Hop', 'Hip hop and rap music', '🎧', true),
        ('Electronic', 'Electronic and dance music', '🎹', true),
        ('Jazz', 'Jazz and blues music', '🎺', true),
        ('Classical', 'Classical and orchestral music', '🎻', false),
        ('R&B', 'Rhythm and blues', '🎵', true),
        ('Country', 'Country and folk music', '🤠', false),
        ('Indie', 'Independent and alternative', '🎨', true),
        ('Latin', 'Latin and reggaeton', '💃', false),
        ('K-Pop', 'Korean pop music', '🌟', true),
        ('Metal', 'Heavy metal and hard rock', '⚡', false)
      ON CONFLICT (name) DO NOTHING
    `)
    console.log('✓ Genres seeded\n')

    // Insert playlists
    console.log('📋 Creating playlists...')
    await client.query(`
      INSERT INTO playlists (name, description, icon, genre_id, is_featured) VALUES
        ('Top Hits 2025', 'The hottest tracks dominating the charts right now', '🔥',
          (SELECT id FROM genres WHERE name = 'Pop'), true),
        ('Workout Motivation', 'High-energy tracks to power through your workout', '💪',
          (SELECT id FROM genres WHERE name = 'Hip Hop'), true),
        ('Chill Vibes', 'Relaxing tracks for studying or unwinding', '🌊',
          (SELECT id FROM genres WHERE name = 'Indie'), true),
        ('Party Anthems', 'Turn up the volume with these party favorites', '🎉',
          (SELECT id FROM genres WHERE name = 'Electronic'), true),
        ('Road Trip Classics', 'Perfect songs for your next road adventure', '🚗',
          (SELECT id FROM genres WHERE name = 'Rock'), false),
        ('Late Night R&B', 'Smooth R&B for late night vibes', '🌃',
          (SELECT id FROM genres WHERE name = 'R&B'), true),
        ('Indie Discoveries', 'Hidden gems from indie artists', '💎',
          (SELECT id FROM genres WHERE name = 'Indie'), true),
        ('K-Pop Essentials', 'Must-listen K-pop tracks', '🎌',
          (SELECT id FROM genres WHERE name = 'K-Pop'), true),
        ('Latin Heat', 'Hot Latin and reggaeton hits', '🔥',
          (SELECT id FROM genres WHERE name = 'Latin'), false),
        ('Focus Flow', 'Instrumental tracks for deep focus', '🧠',
          (SELECT id FROM genres WHERE name = 'Electronic'), false)
    `)
    console.log('✓ Playlists created\n')

    // Get all songs
    const songsResult = await client.query('SELECT id FROM songs ORDER BY id')
    const allSongIds = songsResult.rows.map(row => row.id)

    console.log(`📝 Distributing ${allSongIds.length} songs across playlists...\n`)

    // Helper function to add songs to playlist
    const addSongsToPlaylist = async (playlistName, songIds) => {
      const playlistResult = await client.query(
        'SELECT id FROM playlists WHERE name = $1',
        [playlistName]
      )

      if (playlistResult.rows.length === 0) {
        console.log(`⚠️  Playlist "${playlistName}" not found`)
        return
      }

      const playlistId = playlistResult.rows[0].id

      for (let i = 0; i < songIds.length; i++) {
        await client.query(
          `INSERT INTO playlist_songs (playlist_id, song_id, position)
           VALUES ($1, $2, $3)
           ON CONFLICT (playlist_id, song_id) DO NOTHING`,
          [playlistId, songIds[i], i + 1]
        )
      }

      console.log(`✓ Added ${songIds.length} songs to "${playlistName}"`)
    }

    // Distribute songs across playlists
    // Top Hits 2025: First 20 songs
    await addSongsToPlaylist('Top Hits 2025', allSongIds.slice(0, 20))

    // Workout Motivation: Songs 20-35 (high energy)
    await addSongsToPlaylist('Workout Motivation', allSongIds.slice(20, 35))

    // Chill Vibes: Songs 35-50 (relaxing)
    await addSongsToPlaylist('Chill Vibes', allSongIds.slice(35, 50))

    // Party Anthems: Songs 50-65 (party)
    await addSongsToPlaylist('Party Anthems', allSongIds.slice(50, 65))

    // Road Trip Classics: Songs 65-75
    await addSongsToPlaylist('Road Trip Classics', allSongIds.slice(65, 75))

    // Late Night R&B: Songs 75-85
    await addSongsToPlaylist('Late Night R&B', allSongIds.slice(75, 85))

    // Indie Discoveries: Songs 85-92
    await addSongsToPlaylist('Indie Discoveries', allSongIds.slice(85, 92))

    // K-Pop Essentials: Songs 92-97
    await addSongsToPlaylist('K-Pop Essentials', allSongIds.slice(92, 97))

    // Latin Heat: Songs 97-100
    await addSongsToPlaylist('Latin Heat', allSongIds.slice(97, 100))

    // Focus Flow: Last 10 songs
    await addSongsToPlaylist('Focus Flow', allSongIds.slice(90, 100))

    await client.query('COMMIT')

    console.log('\n✓ Successfully seeded all playlists with YouTube songs!')

  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Error seeding playlists:', error)
    throw error
  } finally {
    client.release()
  }
}

// Run the script
seedPlaylists()
  .then(() => {
    console.log('\n✓ Playlist seeding complete!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Failed to seed playlists:', error)
    process.exit(1)
  })
