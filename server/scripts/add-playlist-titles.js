import pool from '../db.js'

async function addPlaylistTitles() {
  const client = await pool.connect()

  try {
    console.log('Checking playlist structure and adding titles if needed...\n')

    await client.query('BEGIN')

    // Check if title column exists
    const columnCheck = await client.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'playlists' AND column_name = 'title'
    `)

    if (columnCheck.rows.length === 0) {
      console.log('Adding title column to playlists table...')
      await client.query(`
        ALTER TABLE playlists
        ADD COLUMN title VARCHAR(255)
      `)
      console.log('✓ Title column added\n')
    } else {
      console.log('Title column already exists\n')
    }

    // Update titles based on existing names (if title is NULL)
    console.log('Setting titles for playlists...')
    await client.query(`
      UPDATE playlists
      SET title = name
      WHERE title IS NULL OR title = ''
    `)

    // Get all playlists with their titles
    const playlists = await client.query(`
      SELECT id, name, title, description
      FROM playlists
      ORDER BY id
    `)

    console.log('\nCurrent playlists with titles:')
    console.log('─'.repeat(80))
    playlists.rows.forEach(playlist => {
      console.log(`ID: ${playlist.id}`)
      console.log(`Name: ${playlist.name}`)
      console.log(`Title: ${playlist.title}`)
      console.log(`Description: ${playlist.description}`)
      console.log('─'.repeat(80))
    })

    await client.query('COMMIT')

    console.log(`\n✓ Successfully processed ${playlists.rows.length} playlists!`)

  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Error adding playlist titles:', error)
    throw error
  } finally {
    client.release()
  }
}

// Run the script
addPlaylistTitles()
  .then(() => {
    console.log('\n✓ Playlist titles update complete!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Failed to add playlist titles:', error)
    process.exit(1)
  })
