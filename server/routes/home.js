import express from 'express'
import { query } from '../db.js'

const router = express.Router()

// Root route - redirect to /all
router.get('/', async (req, res) => {
  try {
    const [featuredPlaylists, featuredSongs, featuredArtists, featuredGenres] = await Promise.all([
      // Featured Playlists
      query(
        `SELECT p.*, COUNT(ps.song_id) as song_count
         FROM playlists p
         LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
         WHERE p.is_featured = true
         GROUP BY p.id
         ORDER BY p.created_at DESC
         LIMIT 10`,
        []
      ),

      // Featured Songs
      query(
        `SELECT s.*, a.name as artist_name
         FROM songs s
         LEFT JOIN artists a ON s.artist_id = a.id
         WHERE s.is_featured = true
         ORDER BY s.created_at DESC
         LIMIT 20`,
        []
      ),

      // Featured Artists
      query(
        `SELECT a.id, a.name, a.genre, a.icon AS icon_emoji, a.bio, a.is_featured,
                a.image_url, a.created_at, a.updated_at, COUNT(DISTINCT s.id) as song_count
         FROM artists a
         LEFT JOIN songs s ON a.id = s.artist_id
         WHERE a.is_featured = true
         GROUP BY a.id, a.name, a.genre, a.icon, a.bio, a.is_featured,
                  a.image_url, a.created_at, a.updated_at
         ORDER BY a.created_at DESC
         LIMIT 15`,
        []
      ),

      // Featured Genres
      query(
        `SELECT g.*, COUNT(DISTINCT p.id) as playlist_count
         FROM genres g
         LEFT JOIN playlists p ON g.id = p.genre_id
         WHERE g.is_featured = true
         GROUP BY g.id
         ORDER BY g.name ASC
         LIMIT 12`,
        []
      )
    ])

    res.json({
      featuredPlaylists: featuredPlaylists.rows,
      featuredSongs: featuredSongs.rows,
      featuredArtists: featuredArtists.rows,
      featuredGenres: featuredGenres.rows,
      favoritePlaylists: []
    })
  } catch (error) {
    console.error('Error fetching home page data:', error)
    res.status(500).json({ error: 'Failed to fetch home page data' })
  }
})

// Get featured playlists
router.get('/featured-playlists', async (req, res) => {
  try {
    const result = await query(
      `SELECT p.*, COUNT(ps.song_id) as song_count
       FROM playlists p
       LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
       WHERE p.is_featured = true
       GROUP BY p.id
       ORDER BY p.created_at DESC
       LIMIT 10`,
      []
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching featured playlists:', error)
    res.status(500).json({ error: 'Failed to fetch featured playlists' })
  }
})

// Get featured songs
router.get('/featured-songs', async (req, res) => {
  try {
    const result = await query(
      `SELECT s.*, a.name as artist_name
       FROM songs s
       LEFT JOIN artists a ON s.artist_id = a.id
       WHERE s.is_featured = true
       ORDER BY s.created_at DESC
       LIMIT 20`,
      []
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching featured songs:', error)
    res.status(500).json({ error: 'Failed to fetch featured songs' })
  }
})

// Get featured artists
router.get('/featured-artists', async (req, res) => {
  try {
    const result = await query(
      `SELECT a.id, a.name, a.genre, a.icon AS icon_emoji, a.bio, a.is_featured,
              a.image_url, a.created_at, a.updated_at, COUNT(DISTINCT s.id) as song_count
       FROM artists a
       LEFT JOIN songs s ON a.id = s.artist_id
       WHERE a.is_featured = true
       GROUP BY a.id, a.name, a.genre, a.icon, a.bio, a.is_featured,
                a.image_url, a.created_at, a.updated_at
       ORDER BY a.created_at DESC
       LIMIT 15`,
      []
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching featured artists:', error)
    res.status(500).json({ error: 'Failed to fetch featured artists' })
  }
})

// Get featured genres
router.get('/featured-genres', async (req, res) => {
  try {
    const result = await query(
      `SELECT g.*, COUNT(DISTINCT ps.playlist_id) as playlist_count
       FROM genres g
       LEFT JOIN playlists p ON g.id = p.genre_id
       LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
       WHERE g.is_featured = true
       GROUP BY g.id
       ORDER BY g.name ASC
       LIMIT 12`,
      []
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching featured genres:', error)
    res.status(500).json({ error: 'Failed to fetch featured genres' })
  }
})

// Get user's favorite playlists
router.get('/favorite-playlists/:userId', async (req, res) => {
  try {
    const { userId } = req.params

    const result = await query(
      `SELECT p.*, COUNT(ps.song_id) as song_count
       FROM playlists p
       INNER JOIN user_favorites uf ON p.id = uf.playlist_id
       LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
       WHERE uf.user_id = $1
       GROUP BY p.id
       ORDER BY uf.created_at DESC
       LIMIT 20`,
      [userId]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching favorite playlists:', error)
    res.status(500).json({ error: 'Failed to fetch favorite playlists' })
  }
})

// Get all home page data in one request (optimized)
router.get('/all/:userId?', async (req, res) => {
  try {
    const { userId } = req.params

    const [featuredPlaylists, featuredSongs, featuredArtists, featuredGenres, favoritePlaylists] = await Promise.all([
      // Featured Playlists
      query(
        `SELECT p.*, COUNT(ps.song_id) as song_count
         FROM playlists p
         LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
         WHERE p.is_featured = true
         GROUP BY p.id
         ORDER BY p.created_at DESC
         LIMIT 10`,
        []
      ),

      // Featured Songs
      query(
        `SELECT s.*, a.name as artist_name
         FROM songs s
         LEFT JOIN artists a ON s.artist_id = a.id
         WHERE s.is_featured = true
         ORDER BY s.created_at DESC
         LIMIT 20`,
        []
      ),

      // Featured Artists
      query(
        `SELECT a.id, a.name, a.genre, a.icon AS icon_emoji, a.bio, a.is_featured,
                a.image_url, a.created_at, a.updated_at, COUNT(DISTINCT s.id) as song_count
         FROM artists a
         LEFT JOIN songs s ON a.id = s.artist_id
         WHERE a.is_featured = true
         GROUP BY a.id, a.name, a.genre, a.icon, a.bio, a.is_featured,
                  a.image_url, a.created_at, a.updated_at
         ORDER BY a.created_at DESC
         LIMIT 15`,
        []
      ),

      // Featured Genres
      query(
        `SELECT g.id, g.name, g.description, g.icon, g.icon, g.is_featured, g.created_at, g.updated_at,
                0 as playlist_count
         FROM genres g
         WHERE g.is_featured = true
         ORDER BY g.name ASC
         LIMIT 12`,
        []
      ),

      // User's Favorite Playlists (if userId provided)
      userId ? query(
        `SELECT p.*, COUNT(ps.song_id) as song_count, MAX(ufp.favorited_at) as favorited_at
         FROM playlists p
         INNER JOIN user_favorite_playlists ufp ON p.id::text = ufp.playlist_id::text
         LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
         WHERE ufp.user_id = $1::uuid
         GROUP BY p.id
         ORDER BY MAX(ufp.favorited_at) DESC
         LIMIT 20`,
        [userId]
      ) : Promise.resolve({ rows: [] })
    ])

    res.json({
      featuredPlaylists: featuredPlaylists.rows,
      featuredSongs: featuredSongs.rows,
      featuredArtists: featuredArtists.rows,
      featuredGenres: featuredGenres.rows,
      favoritePlaylists: favoritePlaylists.rows
    })
  } catch (error) {
    console.error('Error fetching home page data:', error)
    res.status(500).json({ error: 'Failed to fetch home page data' })
  }
})

export default router
