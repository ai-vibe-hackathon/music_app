import pg from 'pg'
const { Pool } = pg

const pool = new Pool({
  host: 'localhost',
  port: 5433,
  database: 'opheleon_dev',
  user: 'opheleon',
  password: 'opheleon_dev_password'
})

// Friend user IDs from database
const friendRewards = [
  {
    userId: '550e8400-e29b-41d4-a716-446655440001', // RhythmMaster
    displayedBadge: 'rhythm_master',
    displayedTitle: 'elite'
  },
  {
    userId: '550e8400-e29b-41d4-a716-446655440002', // BeatDropper
    displayedBadge: 'centurion',
    displayedTitle: 'skilled'
  },
  {
    userId: '550e8400-e29b-41d4-a716-446655440003', // MelodyMaker
    displayedBadge: 'sharpshooter',
    displayedTitle: 'precision'
  },
  {
    userId: '550e8400-e29b-41d4-a716-446655440004', // BassLover
    displayedBadge: 'georunner_champion',
    displayedTitle: 'novice'
  },
  {
    userId: '550e8400-e29b-41d4-a716-446655440005', // JazzCat
    displayedBadge: 'rhythm_master',
    displayedTitle: 'master'
  }
]

async function seedRewards() {
  try {
    console.log('Seeding displayed rewards...')

    for (const reward of friendRewards) {
      const query = `
        INSERT INTO user_displayed_rewards (user_id, displayed_badge_id, displayed_title_id)
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id)
        DO UPDATE SET
          displayed_badge_id = EXCLUDED.displayed_badge_id,
          displayed_title_id = EXCLUDED.displayed_title_id
      `

      await pool.query(query, [reward.userId, reward.displayedBadge, reward.displayedTitle])
      console.log(`✓ Seeded rewards for user ${reward.userId}`)
    }

    console.log('\n✅ All rewards seeded successfully!')

    // Verify
    const result = await pool.query('SELECT * FROM user_displayed_rewards ORDER BY created_at DESC')
    console.log(`\nTotal displayed rewards in database: ${result.rows.length}`)
    console.log('\nRewards:')
    result.rows.forEach(row => {
      console.log(`  - User: ${row.user_id}`)
      console.log(`    Badge: ${row.displayed_badge_id}`)
      console.log(`    Title: ${row.displayed_title_id}`)
    })

  } catch (error) {
    console.error('Error seeding rewards:', error)
  } finally {
    await pool.end()
  }
}

seedRewards()
