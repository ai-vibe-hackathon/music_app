import express from 'express'
import { query } from '../db.js'
import { fetchArtistImage, generatePlaceholderImage } from '../utils/artistImageFetcher.js'

const router = express.Router()

// Search for artists
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query

    if (!q || q.trim().length === 0) {
      return res.json([])
    }

    const result = await query(
      `SELECT a.*, COUNT(DISTINCT s.id) as song_count
       FROM artists a
       LEFT JOIN songs s ON a.id = s.artist_id
       WHERE LOWER(a.name) LIKE LOWER($1)
       GROUP BY a.id
       ORDER BY song_count DESC
       LIMIT 20`,
      [`%${q}%`]
    )

    // Transform to include mock data
    const artists = result.rows.map(artist => ({
      id: artist.id,
      name: artist.name,
      avatar: '🎤',
      genre: artist.genre || 'Music',
      verified: artist.song_count > 5,
      followers: Math.floor(Math.random() * 10000) + 1000,
      image_url: artist.image_url
    }))

    res.json(artists)
  } catch (error) {
    console.error('Error searching artists:', error)
    res.status(500).json({ error: 'Failed to search artists' })
  }
})

// Follow an artist (updated to match frontend call pattern)
router.post('/:id/follow', async (req, res) => {
  try {
    const { id: artistId } = req.params
    const userId = req.user?.userId || req.body.userId

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    // Check if artist exists
    const artistCheck = await query('SELECT id FROM artists WHERE id = $1', [artistId])
    if (artistCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Artist not found' })
    }

    await query(
      `INSERT INTO user_followed_artists (user_id, artist_id, followed_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (user_id, artist_id) DO NOTHING`,
      [userId, artistId]
    )

    res.json({ success: true, message: 'Artist followed successfully' })
  } catch (error) {
    console.error('Error following artist:', error)
    res.status(500).json({ error: 'Failed to follow artist' })
  }
})

// Fetch and update artist images
router.post('/fetch-images', async (req, res) => {
  try {
    // Get all artists without images
    const artistsResult = await query(
      `SELECT id, name FROM artists WHERE image_url IS NULL OR image_url = ''`,
      []
    )

    const artists = artistsResult.rows
    const updated = []
    const failed = []

    console.log(`Fetching images for ${artists.length} artists...`)

    // Process artists in batches to avoid rate limiting
    for (const artist of artists) {
      try {
        const imageUrl = await fetchArtistImage(artist.name)

        await query(
          `UPDATE artists SET image_url = $1, updated_at = NOW() WHERE id = $2`,
          [imageUrl, artist.id]
        )

        updated.push({ id: artist.id, name: artist.name, imageUrl })
        console.log(`✓ Updated image for ${artist.name}`)

        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500))
      } catch (error) {
        console.error(`Failed to fetch image for ${artist.name}:`, error)
        failed.push({ id: artist.id, name: artist.name, error: error.message })
      }
    }

    res.json({
      success: true,
      message: `Updated ${updated.length} artist images`,
      updated,
      failed
    })
  } catch (error) {
    console.error('Error fetching artist images:', error)
    res.status(500).json({ error: 'Failed to fetch artist images' })
  }
})

// Update a specific artist's image
router.post('/:id/update-image', async (req, res) => {
  try {
    const { id } = req.params

    // Get artist
    const artistResult = await query(
      `SELECT id, name FROM artists WHERE id = $1`,
      [id]
    )

    if (artistResult.rows.length === 0) {
      return res.status(404).json({ error: 'Artist not found' })
    }

    const artist = artistResult.rows[0]
    const imageUrl = await fetchArtistImage(artist.name)

    await query(
      `UPDATE artists SET image_url = $1, updated_at = NOW() WHERE id = $2`,
      [imageUrl, id]
    )

    res.json({
      success: true,
      artist: {
        id: artist.id,
        name: artist.name,
        imageUrl
      }
    })
  } catch (error) {
    console.error('Error updating artist image:', error)
    res.status(500).json({ error: 'Failed to update artist image' })
  }
})

// Get all artists
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT a.*, COUNT(DISTINCT s.id) as song_count
       FROM artists a
       LEFT JOIN songs s ON a.id = s.artist_id
       GROUP BY a.id
       ORDER BY a.name ASC`,
      []
    )
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching artists:', error)
    res.status(500).json({ error: 'Failed to fetch artists' })
  }
})

// Get artist by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const result = await query(
      `SELECT a.*, COUNT(DISTINCT s.id) as song_count
       FROM artists a
       LEFT JOIN songs s ON a.id = s.artist_id
       WHERE a.id = $1
       GROUP BY a.id`,
      [id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Artist not found' })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error('Error fetching artist:', error)
    res.status(500).json({ error: 'Failed to fetch artist' })
  }
})

// Get artists followed by a user
router.get('/followed/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const result = await query(
      `SELECT a.*, COUNT(DISTINCT s.id) as song_count, ufa.followed_at
       FROM artists a
       INNER JOIN user_followed_artists ufa ON a.id = ufa.artist_id
       LEFT JOIN songs s ON a.id = s.artist_id
       WHERE ufa.user_id = $1
       GROUP BY a.id, ufa.followed_at
       ORDER BY ufa.followed_at DESC`,
      [userId]
    )
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching followed artists:', error)
    res.status(500).json({ error: 'Failed to fetch followed artists' })
  }
})

// Follow an artist
router.post('/follow', async (req, res) => {
  try {
    const { userId, artistId } = req.body

    if (!userId || !artistId) {
      return res.status(400).json({ error: 'userId and artistId are required' })
    }

    await query(
      `INSERT INTO user_followed_artists (user_id, artist_id, followed_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (user_id, artist_id) DO NOTHING`,
      [userId, artistId]
    )

    res.json({ success: true, message: 'Artist followed successfully' })
  } catch (error) {
    console.error('Error following artist:', error)
    res.status(500).json({ error: 'Failed to follow artist' })
  }
})

// Unfollow an artist
router.delete('/follow', async (req, res) => {
  try {
    const { userId, artistId } = req.body

    if (!userId || !artistId) {
      return res.status(400).json({ error: 'userId and artistId are required' })
    }

    await query(
      `DELETE FROM user_followed_artists
       WHERE user_id = $1 AND artist_id = $2`,
      [userId, artistId]
    )

    res.json({ success: true, message: 'Artist unfollowed successfully' })
  } catch (error) {
    console.error('Error unfollowing artist:', error)
    res.status(500).json({ error: 'Failed to unfollow artist' })
  }
})

// Check if user follows an artist
router.get('/follow-status/:userId/:artistId', async (req, res) => {
  try {
    const { userId, artistId } = req.params
    const result = await query(
      `SELECT EXISTS(
         SELECT 1 FROM user_followed_artists
         WHERE user_id = $1 AND artist_id = $2
       ) as is_following`,
      [userId, artistId]
    )
    res.json({ isFollowing: result.rows[0].is_following })
  } catch (error) {
    console.error('Error checking follow status:', error)
    res.status(500).json({ error: 'Failed to check follow status' })
  }
})

export default router
