import express from 'express'
import { query } from '../db.js'

const router = express.Router()

// Get user's displayed rewards
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    console.log(`[displayedRewards] Fetching rewards for user ${userId}`)

    const result = await query(
      'SELECT displayed_badge_id, displayed_title_id FROM user_displayed_rewards WHERE user_id = $1',
      [userId]
    )

    console.log(`[displayedRewards] Query result:`, { rowCount: result.rows.length, rows: result.rows })

    if (result.rows.length === 0) {
      console.log(`[displayedRewards] No rewards found, returning nulls`)
      return res.json({ displayedBadge: null, displayedTitle: null })
    }

    console.log(`[displayedRewards] Sending response:`, {
      displayedBadge: result.rows[0].displayed_badge_id,
      displayedTitle: result.rows[0].displayed_title_id
    })

    res.json({
      displayedBadge: result.rows[0].displayed_badge_id,
      displayedTitle: result.rows[0].displayed_title_id
    })
  } catch (error) {
    console.error('[displayedRewards] Error fetching displayed rewards:', error)
    res.status(500).json({ error: 'Failed to fetch displayed rewards' })
  }
})

// Update user's displayed rewards
router.post('/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { displayedBadge, displayedTitle } = req.body

    // Upsert (insert or update)
    await query(
      `INSERT INTO user_displayed_rewards (user_id, displayed_badge_id, displayed_title_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id)
       DO UPDATE SET
         displayed_badge_id = $2,
         displayed_title_id = $3,
         updated_at = NOW()`,
      [userId, displayedBadge, displayedTitle]
    )

    res.json({
      success: true,
      message: 'Displayed rewards updated successfully',
      displayedBadge,
      displayedTitle
    })
  } catch (error) {
    console.error('Error updating displayed rewards:', error)
    res.status(500).json({ error: 'Failed to update displayed rewards' })
  }
})

export default router
