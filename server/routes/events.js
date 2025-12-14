import express from 'express'
import { query } from '../db.js'

const router = express.Router()

// Get all active themed events
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT e.*,
              a.name as artist_name,
              (SELECT COUNT(*) FROM event_trivia_questions WHERE event_id = e.id) as question_count,
              (SELECT COUNT(*) FROM event_rewards WHERE event_id = e.id) as reward_count
       FROM themed_events e
       LEFT JOIN artists a ON e.artist_id = a.id
       WHERE e.is_active = true
         AND e.start_date <= NOW()
         AND e.end_date >= NOW()
       ORDER BY e.start_date DESC`,
      []
    )
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching events:', error)
    res.status(500).json({ error: 'Failed to fetch events' })
  }
})

// Get event by ID with user progress
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.query.userId // Optional user ID for progress

    const eventResult = await query(
      `SELECT e.*,
              a.name as artist_name,
              (SELECT COUNT(*) FROM event_trivia_questions WHERE event_id = e.id) as question_count,
              (SELECT COUNT(*) FROM event_rewards WHERE event_id = e.id) as reward_count
       FROM themed_events e
       LEFT JOIN artists a ON e.artist_id = a.id
       WHERE e.id = $1`,
      [id]
    )

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' })
    }

    const event = eventResult.rows[0]

    // Get user progress if userId provided
    if (userId) {
      const progressResult = await query(
        `SELECT * FROM user_event_progress
         WHERE user_id = $1 AND event_id = $2`,
        [userId, id]
      )

      event.userProgress = progressResult.rows[0] || {
        minutes_listened: 0,
        is_unlocked: false,
        unlocked_at: null
      }
    }

    res.json(event)
  } catch (error) {
    console.error('Error fetching event:', error)
    res.status(500).json({ error: 'Failed to fetch event' })
  }
})

// Get event rewards
router.get('/:id/rewards', async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.query.userId

    const result = await query(
      `SELECT r.*,
              CASE WHEN uer.id IS NOT NULL THEN true ELSE false END as is_earned
       FROM event_rewards r
       LEFT JOIN user_event_rewards uer
         ON r.id = uer.reward_id AND uer.user_id = $2
       WHERE r.event_id = $1
       ORDER BY
         CASE r.rarity
           WHEN 'common' THEN 1
           WHEN 'rare' THEN 2
           WHEN 'epic' THEN 3
           WHEN 'legendary' THEN 4
         END`,
      [id, userId || null]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching event rewards:', error)
    res.status(500).json({ error: 'Failed to fetch event rewards' })
  }
})

// Get event trivia questions
router.get('/:id/trivia', async (req, res) => {
  try {
    const { id } = req.params

    const result = await query(
      `SELECT id, event_id, question, correct_answer, wrong_answer_1,
              wrong_answer_2, wrong_answer_3, difficulty, points, hint
       FROM event_trivia_questions
       WHERE event_id = $1
       ORDER BY RANDOM()`,
      [id]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching trivia questions:', error)
    res.status(500).json({ error: 'Failed to fetch trivia questions' })
  }
})

// Submit trivia score
router.post('/:id/trivia/score', async (req, res) => {
  try {
    const { id } = req.params
    const { userId, score, questionsAnswered, questionsCorrect, timeTaken } = req.body

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' })
    }

    // Insert score
    await query(
      `INSERT INTO user_event_trivia_scores
       (user_id, event_id, score, questions_answered, questions_correct, time_taken_seconds)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, id, score, questionsAnswered, questionsCorrect, timeTaken]
    )

    // Update leaderboard
    await query(
      `INSERT INTO event_leaderboard (event_id, user_id, total_score, games_played, best_score)
       VALUES ($1, $2, $3, 1, $3)
       ON CONFLICT (event_id, user_id)
       DO UPDATE SET
         total_score = event_leaderboard.total_score + $3,
         games_played = event_leaderboard.games_played + 1,
         best_score = GREATEST(event_leaderboard.best_score, $3),
         updated_at = NOW()`,
      [id, userId, score]
    )

    // Check and award rewards based on score
    if (score >= 500) {
      await awardReward(userId, id, 'score_500')
    }
    if (questionsCorrect === questionsAnswered && questionsAnswered > 0) {
      await awardReward(userId, id, 'perfect_score')
    }
    await awardReward(userId, id, 'play_game')

    res.json({ success: true, score })
  } catch (error) {
    console.error('Error submitting trivia score:', error)
    res.status(500).json({ error: 'Failed to submit score' })
  }
})

// Get event leaderboard
router.get('/:id/leaderboard', async (req, res) => {
  try {
    const { id } = req.params
    const limit = parseInt(req.query.limit) || 10

    const result = await query(
      `SELECT l.*, u.username, u.display_name
       FROM event_leaderboard l
       JOIN users u ON l.user_id = u.id
       WHERE l.event_id = $1
       ORDER BY l.best_score DESC, l.total_score DESC
       LIMIT $2`,
      [id, limit]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    res.status(500).json({ error: 'Failed to fetch leaderboard' })
  }
})

// Track listening session
router.post('/:id/listen', async (req, res) => {
  try {
    const { id } = req.params
    const { userId, songId, durationSeconds } = req.body

    if (!userId || !songId || !durationSeconds) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // Record listening session
    await query(
      `INSERT INTO event_listening_sessions
       (user_id, event_id, song_id, duration_seconds)
       VALUES ($1, $2, $3, $4)`,
      [userId, id, songId, durationSeconds]
    )

    // Update user progress
    const minutes = Math.floor(durationSeconds / 60)
    const progressResult = await query(
      `INSERT INTO user_event_progress
       (user_id, event_id, minutes_listened, last_listened_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_id, event_id)
       DO UPDATE SET
         minutes_listened = user_event_progress.minutes_listened + $3,
         last_listened_at = NOW()
       RETURNING *`,
      [userId, id, minutes]
    )

    const progress = progressResult.rows[0]

    // Check if event should be unlocked
    const eventResult = await query(
      `SELECT unlock_minutes_required FROM themed_events WHERE id = $1`,
      [id]
    )

    const requiredMinutes = eventResult.rows[0].unlock_minutes_required

    if (!progress.is_unlocked && progress.minutes_listened >= requiredMinutes) {
      await query(
        `UPDATE user_event_progress
         SET is_unlocked = true, unlocked_at = NOW()
         WHERE user_id = $1 AND event_id = $2`,
        [userId, id]
      )

      // Award participation reward
      await awardReward(userId, id, 'participate')

      progress.is_unlocked = true
      progress.unlocked_at = new Date()
    }

    res.json(progress)
  } catch (error) {
    console.error('Error tracking listening session:', error)
    res.status(500).json({ error: 'Failed to track listening session' })
  }
})

// Get user's earned rewards for an event
router.get('/:id/user-rewards/:userId', async (req, res) => {
  try {
    const { id, userId } = req.params

    const result = await query(
      `SELECT r.*, uer.earned_at
       FROM user_event_rewards uer
       JOIN event_rewards r ON uer.reward_id = r.id
       WHERE uer.user_id = $1 AND uer.event_id = $2
       ORDER BY uer.earned_at DESC`,
      [userId, id]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching user rewards:', error)
    res.status(500).json({ error: 'Failed to fetch user rewards' })
  }
})

// Helper function to award rewards
async function awardReward(userId, eventId, unlockRequirement) {
  try {
    // Get eligible rewards
    const rewardsResult = await query(
      `SELECT id FROM event_rewards
       WHERE event_id = $1 AND unlock_requirement = $2`,
      [eventId, unlockRequirement]
    )

    // Award each reward
    for (const reward of rewardsResult.rows) {
      await query(
        `INSERT INTO user_event_rewards (user_id, event_id, reward_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, reward_id) DO NOTHING`,
        [userId, eventId, reward.id]
      )
    }
  } catch (error) {
    console.error('Error awarding reward:', error)
  }
}

export default router
