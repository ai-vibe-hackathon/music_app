import pg from 'pg'
import { readFile, readdir } from 'fs/promises'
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

    // Get all migration files and sort them
    const migrationsDir = join(__dirname, 'migrations')
    const files = await readdir(migrationsDir)
    const sqlFiles = files
      .filter(f => f.endsWith('.sql'))
      .sort((a, b) => {
        // Sort by numeric prefix (000, 001, 002, etc.)
        const numA = parseInt(a.split('_')[0])
        const numB = parseInt(b.split('_')[0])
        return numA - numB
      })

    console.log(`Found ${sqlFiles.length} migration files\n`)

    // Run each migration
    for (const file of sqlFiles) {
      console.log(`📝 Running migration ${file}`)
      try {
        const migration = await readFile(join(migrationsDir, file), 'utf-8')
        await client.query(migration)
        console.log(`✅ ${file} completed\n`)
      } catch (error) {
        console.error(`❌ Migration ${file} failed:`, error.message)
        // Continue with other migrations instead of failing completely
        console.log(`⚠️  Skipping ${file} and continuing...\n`)
      }
    }

    // Verify data
    console.log('📊 Database summary:')

    const tables = ['users', 'genres', 'artists', 'playlists', 'songs', 'themed_events']
    for (const table of tables) {
      try {
        const result = await client.query(`SELECT COUNT(*) FROM ${table}`)
        console.log(`   - ${table}: ${result.rows[0].count}`)
      } catch (error) {
        console.log(`   - ${table}: table not found`)
      }
    }

    console.log('\n✨ Migrations completed!')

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
