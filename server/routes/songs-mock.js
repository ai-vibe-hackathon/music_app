import express from 'express'

const router = express.Router()

// Mock songs - same as in home-mock.js
const mockSongs = [
  {
    id: 1,
    name: 'Blinding Lights',
    artist_name: 'The Weeknd',
    youtube_url: 'https://www.youtube.com/watch?v=fHI8X4OXluQ',
    icon_emoji: '🌟',
    cover_emoji: '🌃',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273e6f407c7f3a0ec98845e4431',
    is_featured: true,
    duration: 200
  },
  {
    id: 2,
    name: 'Shape of You',
    artist_name: 'Ed Sheeran',
    youtube_url: 'https://www.youtube.com/watch?v=liTfD88dbCo',
    icon_emoji: '🎵',
    cover_emoji: '🎸',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96',
    is_featured: true,
    duration: 233
  },
  {
    id: 3,
    name: 'Dance Monkey',
    artist_name: 'Tones and I',
    youtube_url: 'https://www.youtube.com/watch?v=ZQy8s3l6v1Y',
    icon_emoji: '🎶',
    cover_emoji: '🐵',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273e66b2e7f3fc4c0e8f9f88258',
    is_featured: true,
    duration: 209
  },
  {
    id: 4,
    name: 'Uptown Funk',
    artist_name: 'Mark Ronson ft. Bruno Mars',
    youtube_url: 'https://www.youtube.com/watch?v=B7xai5u_tnk',
    icon_emoji: '🎺',
    cover_emoji: '🕺',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b2739e2f95ae77cf436017ada9cb',
    is_featured: true,
    duration: 270
  },
  {
    id: 5,
    name: 'Bad Guy',
    artist_name: 'Billie Eilish',
    youtube_url: 'https://www.youtube.com/watch?v=DyDfgMOUjCI',
    icon_emoji: '😎',
    cover_emoji: '💚',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b27350a3147b4edd7701a876c6ce',
    is_featured: true,
    duration: 194
  },
  {
    id: 6,
    name: 'Believer',
    artist_name: 'Imagine Dragons',
    youtube_url: 'https://www.youtube.com/watch?v=IhP3J0j9JmY',
    icon_emoji: '🔥',
    cover_emoji: '⚡',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273da6f73a25f4c79d0e6b4a8bd',
    is_featured: true,
    duration: 204
  },
  {
    id: 7,
    name: 'Levitating',
    artist_name: 'Dua Lipa',
    youtube_url: 'https://www.youtube.com/watch?v=TUVcZfQe-Kw',
    icon_emoji: '✨',
    cover_emoji: '🌟',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273be841ba4bc24340152e3a79a',
    is_featured: true,
    duration: 203
  },
  {
    id: 8,
    name: 'Closer',
    artist_name: 'The Chainsmokers ft. Halsey',
    youtube_url: 'https://www.youtube.com/watch?v=0zGcUoRlhmw',
    icon_emoji: '💫',
    cover_emoji: '🎧',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b2739e2f95ae77cf436017ada9cb',
    is_featured: true,
    duration: 244
  },
  {
    id: 9,
    name: 'Sunflower',
    artist_name: 'Post Malone & Swae Lee',
    youtube_url: 'https://www.youtube.com/watch?v=ApXoWvfEYVU',
    icon_emoji: '🌻',
    cover_emoji: '🌻',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273e2e352d89826aef6dbd5ff8f',
    is_featured: true,
    duration: 158
  },
  {
    id: 10,
    name: 'Señorita',
    artist_name: 'Shawn Mendes & Camila Cabello',
    youtube_url: 'https://www.youtube.com/watch?v=Pkh8UtuejGw',
    icon_emoji: '🌹',
    cover_emoji: '🌹',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273c330dc1ea42b1f94794b4fb9',
    is_featured: true,
    duration: 191
  }
]

// Get all songs
router.get('/', async (req, res) => {
  res.json(mockSongs)
})

// Get song by id
router.get('/:id', async (req, res) => {
  const { id } = req.params
  const song = mockSongs.find(s => s.id === parseInt(id))

  if (!song) {
    return res.status(404).json({ error: 'Song not found' })
  }

  res.json(song)
})

console.log('✓ Mock songs routes loaded')

export default router
