import pg from 'pg'
const { Pool } = pg

const pool = new Pool({
  host: 'localhost',
  port: 5433,
  database: 'opheleon_dev',
  user: 'opheleon',
  password: 'opheleon_dev_password'
})

async function checkUsers() {
  try {
    console.log('Checking users in database...\n')

    const result = await pool.query('SELECT id, username FROM users ORDER BY created_at')

    console.log(`Found ${result.rows.length} users:\n`)
    result.rows.forEach(row => {
      console.log(`  ID: ${row.id}`)
      console.log(`  Username: ${row.username}\n`)
    })

  } catch (error) {
    console.error('Error checking users:', error)
  } finally {
    await pool.end()
  }
}

checkUsers()
