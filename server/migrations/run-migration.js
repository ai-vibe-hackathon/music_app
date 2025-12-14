import { query } from '../db.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function runMigrations() {
  try {
    console.log('Running database migrations...')

    const migrationFile = path.join(__dirname, '002_add_artist_image_url.sql')
    const sql = fs.readFileSync(migrationFile, 'utf8')

    await query(sql, [])

    console.log('✓ Migration completed: Added image_url column to artists table')
  } catch (error) {
    console.error('Migration error:', error)
    process.exit(1)
  }
}

runMigrations()
