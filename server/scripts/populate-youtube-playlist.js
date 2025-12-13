import fs from 'fs'
import readline from 'readline'
import pool from '../db.js'

const PLAYLIST_FILE = '/tmp/playlist_songs.jsonl'

async function populatePlaylistSongs() {
  const client = await pool.connect()

  try {
    console.log('Starting to populate songs from YouTube playlist...\n')

    await client.query('BEGIN')

    // Clear existing songs to avoid duplicates
    console.log('Clearing existing songs...')
    await client.query('DELETE FROM playlist_songs')
    await client.query('DELETE FROM songs')
    await client.query('DELETE FROM artists')

    const fileStream = fs.createReadStream(PLAYLIST_FILE)
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    })

    let songCount = 0
    const artistCache = new Map() // Cache artist IDs to avoid duplicate lookups

    for await (const line of rl) {
      const videoData = JSON.parse(line)

      // Extract song details
      const title = videoData.title
      const artistName = videoData.uploader || videoData.channel || 'Unknown Artist'
      const youtubeUrl = `https://www.youtube.com/watch?v=${videoData.id}`
      const duration = videoData.duration || 0

      // Get or create artist
      let artistId = artistCache.get(artistName)

      if (!artistId) {
        // Try to find existing artist first
        const existingArtist = await client.query(
          'SELECT id FROM artists WHERE name = $1',
          [artistName]
        )

        if (existingArtist.rows.length > 0) {
          artistId = existingArtist.rows[0].id
        } else {
          // Create new artist
          const artistResult = await client.query(
            `INSERT INTO artists (name, genre, is_featured)
             VALUES ($1, $2, $3)
             RETURNING id`,
            [artistName, 'Pop', false]
          )
          artistId = artistResult.rows[0].id
          console.log(`✓ Created artist: ${artistName} (ID: ${artistId})`)
        }
        artistCache.set(artistName, artistId)
      }

      // Insert song
      const songResult = await client.query(
        `INSERT INTO songs (name, artist_id, youtube_url, duration, difficulty, is_featured)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [title, artistId, youtubeUrl, duration, 'medium', false]
      )

      songCount++
      console.log(`✓ Added song ${songCount}: ${title} by ${artistName}`)
    }

    await client.query('COMMIT')

    console.log(`\n✓ Successfully populated ${songCount} songs from YouTube playlist!`)
    console.log(`✓ Created ${artistCache.size} unique artists`)

  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Error populating playlist songs:', error)
    throw error
  } finally {
    client.release()
  }
}

// Run the script
populatePlaylistSongs()
  .then(() => {
    console.log('\n✓ Database population complete!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Failed to populate database:', error)
    process.exit(1)
  })
