import express from 'express'

const router = express.Router()

// Mock playlists
const mockPlaylists = [
  {
    id: 1,
    external_id: 'playlist_1',
    title: 'Chill Vibes',
    description: 'Relaxing tunes for studying and unwinding',
    genre: 'Lofi',
    cover_emoji: '🌙',
    song_count: 24,
    is_featured: true,
    is_mine: false
  },
  {
    id: 2,
    external_id: 'playlist_2',
    title: 'Workout Mix',
    description: 'High energy beats to power through your workout',
    genre: 'Electronic',
    cover_emoji: '💪',
    song_count: 18,
    is_featured: true,
    is_mine: false
  },
  {
    id: 3,
    external_id: 'playlist_3',
    title: 'Focus Flow',
    description: 'Instrumental music for deep work and concentration',
    genre: 'Ambient',
    cover_emoji: '🧠',
    song_count: 32,
    is_featured: false,
    is_mine: false
  },
  {
    id: 4,
    external_id: 'playlist_4',
    title: 'Road Trip Anthems',
    description: 'Classic hits for your next adventure',
    genre: 'Rock',
    cover_emoji: '🚗',
    song_count: 45,
    is_featured: true,
    is_mine: false
  },
  {
    id: 5,
    external_id: 'playlist_5',
    title: 'Late Night Jazz',
    description: 'Smooth jazz for evening relaxation',
    genre: 'Jazz',
    cover_emoji: '🎷',
    song_count: 28,
    is_featured: false,
    is_mine: false
  },
  {
    id: 6,
    external_id: 'playlist_6',
    title: 'Gaming Soundtrack',
    description: 'Epic video game music and soundtracks',
    genre: 'Soundtrack',
    cover_emoji: '🎮',
    song_count: 36,
    is_featured: true,
    is_mine: false
  },
  {
    id: 7,
    external_id: 'playlist_7',
    title: 'Morning Coffee',
    description: 'Gentle acoustic melodies to start your day',
    genre: 'Acoustic',
    cover_emoji: '☕',
    song_count: 20,
    is_featured: false,
    is_mine: false
  },
  {
    id: 8,
    external_id: 'playlist_8',
    title: 'Hip Hop Essentials',
    description: 'The best of hip hop from past to present',
    genre: 'Hip Hop',
    cover_emoji: '🎤',
    song_count: 50,
    is_featured: true,
    is_mine: false
  },
  {
    id: 9,
    external_id: 'playlist_9',
    title: 'Synthwave Dreams',
    description: 'Retro-futuristic electronic soundscapes',
    genre: 'Synthwave',
    cover_emoji: '🌆',
    song_count: 22,
    is_featured: false,
    is_mine: false
  },
  {
    id: 10,
    external_id: 'playlist_10',
    title: 'Indie Discoveries',
    description: 'Hidden gems from independent artists',
    genre: 'Indie',
    cover_emoji: '🎸',
    song_count: 30,
    is_featured: false,
    is_mine: false
  },
  {
    id: 11,
    external_id: 'playlist_11',
    title: 'Classical Masterpieces',
    description: 'Timeless compositions from the great composers',
    genre: 'Classical',
    cover_emoji: '🎻',
    song_count: 40,
    is_featured: true,
    is_mine: false
  },
  {
    id: 12,
    external_id: 'playlist_12',
    title: 'Party Starters',
    description: 'Get the party going with these bangers',
    genre: 'Dance',
    cover_emoji: '🎉',
    song_count: 35,
    is_featured: true,
    is_mine: false
  },
  {
    id: 13,
    external_id: 'playlist_13',
    title: 'Anime Openings',
    description: 'Epic anime opening themes and soundtracks',
    genre: 'Anime',
    cover_emoji: '⚔️',
    song_count: 42,
    is_featured: false,
    is_mine: false
  },
  {
    id: 14,
    external_id: 'playlist_14',
    title: 'R&B Smooth',
    description: 'Silky smooth R&B grooves',
    genre: 'R&B',
    cover_emoji: '💫',
    song_count: 26,
    is_featured: false,
    is_mine: false
  },
  {
    id: 15,
    external_id: 'playlist_15',
    title: 'Country Roads',
    description: 'Modern and classic country favorites',
    genre: 'Country',
    cover_emoji: '🤠',
    song_count: 38,
    is_featured: false,
    is_mine: false
  }
]

// Get all playlists
router.get('/', async (req, res) => {
  res.json(mockPlaylists)
})

// Create a new playlist
router.post('/', async (req, res) => {
  const { title, description, genre, cover_emoji } = req.body

  if (!title) {
    return res.status(400).json({ error: 'Title is required' })
  }

  const newPlaylist = {
    id: mockPlaylists.length + 1,
    external_id: `playlist_${Date.now()}`,
    title,
    description: description || null,
    genre: genre || null,
    cover_emoji: cover_emoji || '🎵',
    song_count: 0,
    is_featured: false
  }

  mockPlaylists.push(newPlaylist)
  res.status(201).json(newPlaylist)
})

// Get single playlist by id
router.get('/:id', async (req, res) => {
  const { id } = req.params
  const playlist = mockPlaylists.find(p => p.id === parseInt(id))

  if (!playlist) {
    return res.status(404).json({ error: 'Playlist not found' })
  }

  res.json(playlist)
})

console.log('✓ Mock playlists routes loaded')

export default router
