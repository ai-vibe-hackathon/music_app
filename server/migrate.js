import pg from 'pg'
import { readFile } from 'fs/promises'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://opheleon:opheleon_dev_password@localhost:5432/opheleon_dev',
})

async function runMigrations() {
  const client = await pool.connect()

  try {
    console.log('🚀 Starting database migrations...\n')

    // Run migration 001 - Create tables
    console.log('📝 Running migration 001_create_music_tables.sql')
    const migration001 = await readFile(
      join(__dirname, 'migrations', '001_create_music_tables.sql'),
      'utf-8'
    )
    await client.query(migration001)
    console.log('✅ Tables created successfully\n')

    // Run migration 002 - Seed data
    console.log('📝 Running migration 002_seed_music_data.sql')
    const migration002 = await readFile(
      join(__dirname, 'migrations', '002_seed_music_data.sql'),
      'utf-8'
    )
    await client.query(migration002)
    console.log('✅ Sample data inserted successfully\n')

    // Verify data
    const genresCount = await client.query('SELECT COUNT(*) FROM genres')
    const artistsCount = await client.query('SELECT COUNT(*) FROM artists')
    const playlistsCount = await client.query('SELECT COUNT(*) FROM playlists')
    const songsCount = await client.query('SELECT COUNT(*) FROM songs')

    console.log('📊 Database summary:')
    console.log(`   - Genres: ${genresCount.rows[0].count}`)
    console.log(`   - Artists: ${artistsCount.rows[0].count}`)
    console.log(`   - Playlists: ${playlistsCount.rows[0].count}`)
    console.log(`   - Songs: ${songsCount.rows[0].count}`)
    console.log('\n✨ Migrations completed successfully!')

  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

runMigrations().catch(err => {
  console.error('Fatal error:', err)
  process.exit(1)
})
