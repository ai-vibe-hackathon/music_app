import express from 'express'

const router = express.Router()

// Mock data for home page - using the data from the frontend config
const mockPlaylists = [
  {
    id: 1,
    external_id: 'top-hits-2025',
    title: 'Top Hits 2025',
    description: 'The hottest tracks dominating the charts right now',
    cover_emoji: '🔥',
    genre: 'Pop',
    song_count: 10,
    favorites_count: 12543,
    is_featured: true
  },
  {
    id: 2,
    external_id: 'pop-classics',
    title: 'Pop Classics',
    description: 'Timeless pop anthems that never get old',
    cover_emoji: '🎵',
    genre: 'Pop',
    song_count: 8,
    favorites_count: 8921,
    is_featured: true
  },
  {
    id: 3,
    external_id: 'dance-party',
    title: 'Dance Party',
    description: 'High-energy beats to get you moving',
    cover_emoji: '💃',
    genre: 'Dance',
    song_count: 7,
    favorites_count: 6754,
    is_featured: true
  },
  {
    id: 4,
    external_id: 'chill-vibes',
    title: 'Chill Vibes',
    description: 'Mellow tunes for relaxation and focus',
    cover_emoji: '🌊',
    genre: 'Chill',
    song_count: 6,
    favorites_count: 15238,
    is_featured: true
  },
  {
    id: 5,
    external_id: 'workout-motivation',
    title: 'Workout Motivation',
    description: 'Pump up your energy with these intense tracks',
    cover_emoji: '💪',
    genre: 'Fitness',
    song_count: 12,
    favorites_count: 4567,
    is_featured: true
  },
  {
    id: 6,
    external_id: 'indie-discoveries',
    title: 'Indie Discoveries',
    description: 'Fresh sounds from independent artists',
    cover_emoji: '🎸',
    genre: 'Indie',
    song_count: 15,
    favorites_count: 9832,
    is_featured: true
  }
]

const mockSongs = [
  {
    id: 1,
    name: 'Blinding Lights',
    artist_name: 'The Weeknd',
    youtube_url: 'https://www.youtube.com/watch?v=fHI8X4OXluQ',
    icon_emoji: '🌟',
    cover_emoji: '🌃',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273e6f407c7f3a0ec98845e4431',
    is_featured: true
  },
  {
    id: 2,
    name: 'Shape of You',
    artist_name: 'Ed Sheeran',
    youtube_url: 'https://www.youtube.com/watch?v=liTfD88dbCo',
    icon_emoji: '🎵',
    cover_emoji: '🎸',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96',
    is_featured: true
  },
  {
    id: 3,
    name: 'Dance Monkey',
    artist_name: 'Tones and I',
    youtube_url: 'https://www.youtube.com/watch?v=ZQy8s3l6v1Y',
    icon_emoji: '🎶',
    cover_emoji: '🐵',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273e66b2e7f3fc4c0e8f9f88258',
    is_featured: true
  },
  {
    id: 4,
    name: 'Uptown Funk',
    artist_name: 'Mark Ronson ft. Bruno Mars',
    youtube_url: 'https://www.youtube.com/watch?v=B7xai5u_tnk',
    icon_emoji: '🎺',
    cover_emoji: '🕺',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b2739e2f95ae77cf436017ada9cb',
    is_featured: true
  },
  {
    id: 5,
    name: 'Bad Guy',
    artist_name: 'Billie Eilish',
    youtube_url: 'https://www.youtube.com/watch?v=DyDfgMOUjCI',
    icon_emoji: '😎',
    cover_emoji: '💚',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b27350a3147b4edd7701a876c6ce',
    is_featured: true
  },
  {
    id: 6,
    name: 'Believer',
    artist_name: 'Imagine Dragons',
    youtube_url: 'https://www.youtube.com/watch?v=IhP3J0j9JmY',
    icon_emoji: '🔥',
    cover_emoji: '⚡',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273da6f73a25f4c79d0e6b4a8bd',
    is_featured: true
  },
  {
    id: 7,
    name: 'Levitating',
    artist_name: 'Dua Lipa',
    youtube_url: 'https://www.youtube.com/watch?v=TUVcZfQe-Kw',
    icon_emoji: '✨',
    cover_emoji: '🌟',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273be841ba4bc24340152e3a79a',
    is_featured: true
  },
  {
    id: 8,
    name: 'Closer',
    artist_name: 'The Chainsmokers ft. Halsey',
    youtube_url: 'https://www.youtube.com/watch?v=0zGcUoRlhmw',
    icon_emoji: '💫',
    cover_emoji: '🎧',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b2739e2f95ae77cf436017ada9cb',
    is_featured: true
  },
  {
    id: 9,
    name: 'Sunflower',
    artist_name: 'Post Malone & Swae Lee',
    youtube_url: 'https://www.youtube.com/watch?v=ApXoWvfEYVU',
    icon_emoji: '🌻',
    cover_emoji: '🌻',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273e2e352d89826aef6dbd5ff8f',
    is_featured: true
  },
  {
    id: 10,
    name: 'Señorita',
    artist_name: 'Shawn Mendes & Camila Cabello',
    youtube_url: 'https://www.youtube.com/watch?v=Pkh8UtuejGw',
    icon_emoji: '🌹',
    cover_emoji: '🌹',
    cover_image_url: 'https://i.scdn.co/image/ab67616d0000b273c330dc1ea42b1f94794b4fb9',
    is_featured: true
  }
]

const mockArtists = [
  {
    id: 1,
    name: 'The Weeknd',
    genre: 'Pop / R&B',
    icon_emoji: '🌟',
    image_url: 'https://i.scdn.co/image/ab6761610000e5eb214f3cf1cbe7139c1e26ffbb',
    song_count: 3,
    is_featured: true
  },
  {
    id: 2,
    name: 'Ed Sheeran',
    genre: 'Pop',
    icon_emoji: '🎸',
    image_url: 'https://i.scdn.co/image/ab6761610000e5eb5a00969a4698c3132a15fbb0',
    song_count: 2,
    is_featured: true
  },
  {
    id: 3,
    name: 'Billie Eilish',
    genre: 'Alternative Pop',
    icon_emoji: '💚',
    image_url: 'https://i.scdn.co/image/ab6761610000e5eb4a8d8e27e21c1210e9e46fe9',
    song_count: 2,
    is_featured: true
  },
  {
    id: 4,
    name: 'Dua Lipa',
    genre: 'Pop / Dance',
    icon_emoji: '✨',
    image_url: 'https://i.scdn.co/image/ab6761610000e5eb0c68f6c95232e716f0abcc5e',
    song_count: 2,
    is_featured: true
  },
  {
    id: 5,
    name: 'Imagine Dragons',
    genre: 'Rock / Alternative',
    icon_emoji: '⚡',
    image_url: 'https://i.scdn.co/image/ab6761610000e5eb920dc5b3be0e39725a180cdb',
    song_count: 1,
    is_featured: true
  },
  {
    id: 6,
    name: 'Post Malone',
    genre: 'Hip Hop / Pop',
    icon_emoji: '🎤',
    image_url: 'https://i.scdn.co/image/ab6761610000e5ebe17c0aa1714a03d62b5ce4e0',
    song_count: 1,
    is_featured: true
  },
  {
    id: 7,
    name: 'Taylor Swift',
    genre: 'Pop / Country',
    icon_emoji: '💫',
    image_url: 'https://i.scdn.co/image/ab6761610000e5eb5a00969a4698c3132a15fbb0',
    song_count: 4,
    is_featured: true
  },
  {
    id: 8,
    name: 'Drake',
    genre: 'Hip Hop / R&B',
    icon_emoji: '🦉',
    image_url: 'https://i.scdn.co/image/ab6761610000e5eb4293385d324db8558179afd9',
    song_count: 3,
    is_featured: true
  },
  {
    id: 9,
    name: 'Ariana Grande',
    genre: 'Pop / R&B',
    icon_emoji: '🎀',
    image_url: 'https://i.scdn.co/image/ab6761610000e5ebb4e7f4f5e3b22c0e936e5a63',
    song_count: 3,
    is_featured: true
  },
  {
    id: 10,
    name: 'Bad Bunny',
    genre: 'Latin / Reggaeton',
    icon_emoji: '🐰',
    image_url: 'https://i.scdn.co/image/ab6761610000e5eb1dc2b1e78d4700fc4e2a1c93',
    song_count: 2,
    is_featured: true
  }
]

const mockGenres = [
  {
    id: 1,
    name: 'Pop',
    description: 'Catchy melodies and chart-topping hits',
    icon_emoji: '🎵',
    playlist_count: 4,
    is_featured: true
  },
  {
    id: 2,
    name: 'Dance',
    description: 'High-energy beats to get you moving',
    icon_emoji: '💃',
    playlist_count: 2,
    is_featured: true
  },
  {
    id: 3,
    name: 'Electronic',
    description: 'EDM, house, and electronic music',
    icon_emoji: '⚡',
    playlist_count: 1,
    is_featured: true
  },
  {
    id: 4,
    name: 'Hip Hop',
    description: 'Rap, beats, and urban rhythms',
    icon_emoji: '🎤',
    playlist_count: 1,
    is_featured: true
  },
  {
    id: 5,
    name: 'Rock',
    description: 'Guitar-driven anthems and classics',
    icon_emoji: '🤘',
    playlist_count: 1,
    is_featured: true
  },
  {
    id: 6,
    name: 'Indie',
    description: 'Independent and alternative sounds',
    icon_emoji: '🎸',
    playlist_count: 1,
    is_featured: true
  },
  {
    id: 7,
    name: 'Chill',
    description: 'Relaxing vibes and mellow tunes',
    icon_emoji: '🌊',
    playlist_count: 2,
    is_featured: true
  },
  {
    id: 8,
    name: 'Jazz',
    description: 'Smooth jazz and improvisational classics',
    icon_emoji: '🎺',
    playlist_count: 1,
    is_featured: true
  }
]

// Get featured playlists
router.get('/featured-playlists', async (req, res) => {
  res.json(mockPlaylists)
})

// Get featured songs
router.get('/featured-songs', async (req, res) => {
  res.json(mockSongs)
})

// Get featured artists
router.get('/featured-artists', async (req, res) => {
  res.json(mockArtists)
})

// Get featured genres
router.get('/featured-genres', async (req, res) => {
  res.json(mockGenres)
})

// Get user's favorite playlists
router.get('/favorite-playlists/:userId', async (req, res) => {
  res.json([])
})

// Get all home page data in one request (optimized)
router.get('/all/:userId?', async (req, res) => {
  res.json({
    featuredPlaylists: mockPlaylists,
    featuredSongs: mockSongs,
    featuredArtists: mockArtists,
    featuredGenres: mockGenres,
    favoritePlaylists: []
  })
})

console.log('✓ Mock home routes loaded')

export default router
