// Playlist configuration for the rhythm games
// These are audio-only versions of popular songs

// All available playlists in the app
export const allPlaylists = [
  {
    id: 'top-hits-2025',
    title: 'Top Hits 2025',
    description: 'The hottest tracks dominating the charts right now',
    cover: '🔥',
    genre: 'Pop',
    songCount: 10
  },
  {
    id: 'pop-classics',
    title: 'Pop Classics',
    description: 'Timeless pop anthems that never get old',
    cover: '🎵',
    genre: 'Pop',
    songCount: 8
  },
  {
    id: 'dance-party',
    title: 'Dance Party',
    description: 'High-energy beats to get you moving',
    cover: '💃',
    genre: 'Dance',
    songCount: 7
  },
  {
    id: 'chill-vibes',
    title: 'Chill Vibes',
    description: 'Mellow tunes for relaxation and focus',
    cover: '🌊',
    genre: 'Chill',
    songCount: 6
  },
  {
    id: 'workout-motivation',
    title: 'Workout Motivation',
    description: 'Pump up your energy with these intense tracks',
    cover: '💪',
    genre: 'Fitness',
    songCount: 12
  },
  {
    id: 'indie-discoveries',
    title: 'Indie Discoveries',
    description: 'Fresh sounds from independent artists',
    cover: '🎸',
    genre: 'Indie',
    songCount: 15
  },
  {
    id: 'electronic-pulse',
    title: 'Electronic Pulse',
    description: 'The best in EDM, house, and electronic music',
    cover: '⚡',
    genre: 'Electronic',
    songCount: 10
  },
  {
    id: 'hip-hop-essentials',
    title: 'Hip Hop Essentials',
    description: 'Classic and modern hip hop hits',
    cover: '🎤',
    genre: 'Hip Hop',
    songCount: 14
  },
  {
    id: 'rock-legends',
    title: 'Rock Legends',
    description: 'Iconic rock songs that defined generations',
    cover: '🤘',
    genre: 'Rock',
    songCount: 11
  },
  {
    id: 'coffee-shop-acoustic',
    title: 'Coffee Shop Acoustic',
    description: 'Soft acoustic melodies for a cozy atmosphere',
    cover: '☕',
    genre: 'Acoustic',
    songCount: 9
  },
  {
    id: 'summer-vibes',
    title: 'Summer Vibes',
    description: 'Sunny tracks perfect for beach days',
    cover: '🌞',
    genre: 'Pop',
    songCount: 13
  },
  {
    id: 'late-night-drive',
    title: 'Late Night Drive',
    description: 'Atmospheric songs for midnight cruising',
    cover: '🌙',
    genre: 'Chill',
    songCount: 8
  },
  {
    id: 'throwback-90s',
    title: 'Throwback 90s',
    description: 'Nostalgic hits from the golden decade',
    cover: '📼',
    genre: 'Retro',
    songCount: 16
  },
  {
    id: 'jazz-lounge',
    title: 'Jazz Lounge',
    description: 'Smooth jazz for sophisticated evenings',
    cover: '🎺',
    genre: 'Jazz',
    songCount: 10
  },
  {
    id: 'country-roads',
    title: 'Country Roads',
    description: 'Modern country and classic favorites',
    cover: '🤠',
    genre: 'Country',
    songCount: 12
  },
  {
    id: 'latin-heat',
    title: 'Latin Heat',
    description: 'Reggaeton, salsa, and Latin pop hits',
    cover: '🔴',
    genre: 'Latin',
    songCount: 11
  },
  {
    id: 'study-focus',
    title: 'Study Focus',
    description: 'Instrumental background music for concentration',
    cover: '📚',
    genre: 'Instrumental',
    songCount: 20
  },
  {
    id: 'gaming-zone',
    title: 'Gaming Zone',
    description: 'Epic soundtracks and energetic gaming music',
    cover: '🎮',
    genre: 'Gaming',
    songCount: 14
  },
  {
    id: 'rnb-soul',
    title: 'R&B Soul',
    description: 'Smooth R&B and soulful vocals',
    cover: '💜',
    genre: 'R&B',
    songCount: 13
  },
  {
    id: 'alternative-edge',
    title: 'Alternative Edge',
    description: 'Bold and unconventional alternative tracks',
    cover: '🎭',
    genre: 'Alternative',
    songCount: 10
  },
  {
    id: 'love-songs',
    title: 'Love Songs',
    description: 'Romantic ballads and sweet serenades',
    cover: '💕',
    genre: 'Romance',
    songCount: 15
  },
  {
    id: 'morning-energy',
    title: 'Morning Energy',
    description: 'Uplifting songs to start your day right',
    cover: '🌅',
    genre: 'Pop',
    songCount: 12
  },
  {
    id: 'party-anthems',
    title: 'Party Anthems',
    description: 'Turn up the volume with these club bangers',
    cover: '🎉',
    genre: 'Dance',
    songCount: 18
  },
  {
    id: 'classical-masterpieces',
    title: 'Classical Masterpieces',
    description: 'Timeless orchestral and piano compositions',
    cover: '🎻',
    genre: 'Classical',
    songCount: 14
  }
];

// Featured playlists shown on the homepage (subset of all playlists)
export const featuredPlaylists = allPlaylists.slice(0, 6);

// All genres available in the app
export const allGenres = [
  {
    id: 'pop',
    name: 'Pop',
    description: 'Catchy melodies and chart-topping hits',
    icon: '🎵',
    playlistCount: allPlaylists.filter(p => p.genre === 'Pop').length
  },
  {
    id: 'dance',
    name: 'Dance',
    description: 'High-energy beats to get you moving',
    icon: '💃',
    playlistCount: allPlaylists.filter(p => p.genre === 'Dance').length
  },
  {
    id: 'electronic',
    name: 'Electronic',
    description: 'EDM, house, and electronic music',
    icon: '⚡',
    playlistCount: allPlaylists.filter(p => p.genre === 'Electronic').length
  },
  {
    id: 'hip-hop',
    name: 'Hip Hop',
    description: 'Rap, beats, and urban rhythms',
    icon: '🎤',
    playlistCount: allPlaylists.filter(p => p.genre === 'Hip Hop').length
  },
  {
    id: 'rock',
    name: 'Rock',
    description: 'Guitar-driven anthems and classics',
    icon: '🤘',
    playlistCount: allPlaylists.filter(p => p.genre === 'Rock').length
  },
  {
    id: 'indie',
    name: 'Indie',
    description: 'Independent and alternative sounds',
    icon: '🎸',
    playlistCount: allPlaylists.filter(p => p.genre === 'Indie').length
  },
  {
    id: 'chill',
    name: 'Chill',
    description: 'Relaxing vibes and mellow tunes',
    icon: '🌊',
    playlistCount: allPlaylists.filter(p => p.genre === 'Chill').length
  },
  {
    id: 'jazz',
    name: 'Jazz',
    description: 'Smooth jazz and improvisational classics',
    icon: '🎺',
    playlistCount: allPlaylists.filter(p => p.genre === 'Jazz').length
  },
  {
    id: 'classical',
    name: 'Classical',
    description: 'Orchestral and piano masterpieces',
    icon: '🎻',
    playlistCount: allPlaylists.filter(p => p.genre === 'Classical').length
  },
  {
    id: 'rnb',
    name: 'R&B',
    description: 'Soul, rhythm, and blues',
    icon: '💜',
    playlistCount: allPlaylists.filter(p => p.genre === 'R&B').length
  },
  {
    id: 'country',
    name: 'Country',
    description: 'Modern country and classic favorites',
    icon: '🤠',
    playlistCount: allPlaylists.filter(p => p.genre === 'Country').length
  },
  {
    id: 'latin',
    name: 'Latin',
    description: 'Reggaeton, salsa, and Latin pop',
    icon: '🔴',
    playlistCount: allPlaylists.filter(p => p.genre === 'Latin').length
  }
];

// Featured genres shown on the homepage
export const featuredGenres = allGenres.slice(0, 8);


export const featuredSongs = [
  {
    id: 1,
    title: "Blinding Lights",
    artist: "The Weeknd",
    youtubeUrl: "https://www.youtube.com/watch?v=fHI8X4OXluQ",
    icon: "🌟",
    cover: "🌃",
    image: "https://i.scdn.co/image/ab67616d0000b273e6f407c7f3a0ec98845e4431"
  },
  {
    id: 2,
    title: "Shape of You",
    artist: "Ed Sheeran",
    youtubeUrl: "https://www.youtube.com/watch?v=liTfD88dbCo",
    icon: "🎵",
    cover: "🎸",
    image: "https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96"
  },
  {
    id: 3,
    title: "Dance Monkey",
    artist: "Tones and I",
    youtubeUrl: "https://www.youtube.com/watch?v=ZQy8s3l6v1Y",
    icon: "🎶",
    cover: "🐵",
    image: "https://i.scdn.co/image/ab67616d0000b273e66b2e7f3fc4c0e8f9f88258"
  },
  {
    id: 4,
    title: "Uptown Funk",
    artist: "Mark Ronson ft. Bruno Mars",
    youtubeUrl: "https://www.youtube.com/watch?v=B7xai5u_tnk",
    icon: "🎺",
    cover: "🕺",
    image: "https://i.scdn.co/image/ab67616d0000b2739e2f95ae77cf436017ada9cb"
  },
  {
    id: 5,
    title: "Bad Guy",
    artist: "Billie Eilish",
    youtubeUrl: "https://www.youtube.com/watch?v=DyDfgMOUjCI",
    icon: "😎",
    cover: "💚",
    image: "https://i.scdn.co/image/ab67616d0000b27350a3147b4edd7701a876c6ce"
  },
  {
    id: 6,
    title: "Believer",
    artist: "Imagine Dragons",
    youtubeUrl: "https://www.youtube.com/watch?v=IhP3J0j9JmY",
    icon: "🔥",
    cover: "⚡",
    image: "https://i.scdn.co/image/ab67616d0000b273da6f73a25f4c79d0e6b4a8bd"
  },
  {
    id: 7,
    title: "Levitating",
    artist: "Dua Lipa",
    youtubeUrl: "https://www.youtube.com/watch?v=TUVcZfQe-Kw",
    icon: "✨",
    cover: "🌟",
    image: "https://i.scdn.co/image/ab67616d0000b273be841ba4bc24340152e3a79a"
  },
  {
    id: 8,
    title: "Closer",
    artist: "The Chainsmokers ft. Halsey",
    youtubeUrl: "https://www.youtube.com/watch?v=0zGcUoRlhmw",
    icon: "💫",
    cover: "🎧",
    image: "https://i.scdn.co/image/ab67616d0000b2739e2f95ae77cf436017ada9cb"
  },
  {
    id: 9,
    title: "Sunflower",
    artist: "Post Malone & Swae Lee",
    youtubeUrl: "https://www.youtube.com/watch?v=ApXoWvfEYVU",
    icon: "🌻",
    cover: "🌻",
    image: "https://i.scdn.co/image/ab67616d0000b273e2e352d89826aef6dbd5ff8f"
  },
  {
    id: 10,
    title: "Señorita",
    artist: "Shawn Mendes & Camila Cabello",
    youtubeUrl: "https://www.youtube.com/watch?v=Pkh8UtuejGw",
    icon: "🌹",
    cover: "🌹",
    image: "https://i.scdn.co/image/ab67616d0000b273c330dc1ea42b1f94794b4fb9"
  }
];

export const featuredArtists = [
  {
    id: 'the-weeknd',
    name: 'The Weeknd',
    genre: 'Pop / R&B',
    icon: '🌟',
    image: 'https://i.scdn.co/image/ab6761610000e5eb214f3cf1cbe7139c1e26ffbb',
    songCount: 3
  },
  {
    id: 'ed-sheeran',
    name: 'Ed Sheeran',
    genre: 'Pop',
    icon: '🎸',
    image: 'https://i.scdn.co/image/ab6761610000e5eb5a00969a4698c3132a15fbb0',
    songCount: 2
  },
  {
    id: 'billie-eilish',
    name: 'Billie Eilish',
    genre: 'Alternative Pop',
    icon: '💚',
    image: 'https://i.scdn.co/image/ab6761610000e5eb4a8d8e27e21c1210e9e46fe9',
    songCount: 2
  },
  {
    id: 'dua-lipa',
    name: 'Dua Lipa',
    genre: 'Pop / Dance',
    icon: '✨',
    image: 'https://i.scdn.co/image/ab6761610000e5eb0c68f6c95232e716f0abcc5e',
    songCount: 2
  },
  {
    id: 'imagine-dragons',
    name: 'Imagine Dragons',
    genre: 'Rock / Alternative',
    icon: '⚡',
    image: 'https://i.scdn.co/image/ab6761610000e5eb920dc5b3be0e39725a180cdb',
    songCount: 1
  },
  {
    id: 'post-malone',
    name: 'Post Malone',
    genre: 'Hip Hop / Pop',
    icon: '🎤',
    image: 'https://i.scdn.co/image/ab6761610000e5ebe17c0aa1714a03d62b5ce4e0',
    songCount: 1
  },
  {
    id: 'taylor-swift',
    name: 'Taylor Swift',
    genre: 'Pop / Country',
    icon: '💫',
    image: 'https://i.scdn.co/image/ab6761610000e5eb5a00969a4698c3132a15fbb0',
    songCount: 4
  },
  {
    id: 'drake',
    name: 'Drake',
    genre: 'Hip Hop / R&B',
    icon: '🦉',
    image: 'https://i.scdn.co/image/ab6761610000e5eb4293385d324db8558179afd9',
    songCount: 3
  },
  {
    id: 'ariana-grande',
    name: 'Ariana Grande',
    genre: 'Pop / R&B',
    icon: '🎀',
    image: 'https://i.scdn.co/image/ab6761610000e5ebb4e7f4f5e3b22c0e936e5a63',
    songCount: 3
  },
  {
    id: 'bad-bunny',
    name: 'Bad Bunny',
    genre: 'Latin / Reggaeton',
    icon: '🐰',
    image: 'https://i.scdn.co/image/ab6761610000e5eb1dc2b1e78d4700fc4e2a1c93',
    songCount: 2
  }
];

export const playlists = {
  topHits: {
    name: "Top Hits 2025",
    description: "Most popular songs on YouTube",
    songs: featuredSongs
  },
  custom: {
    name: "Custom Playlist",
    description: "Add your own favorite songs",
    songs: []
  }
};

export default playlists;
