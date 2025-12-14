import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import './Profile.scss'
import './Subscription.scss'
import Subscription from './Subscription'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function Profile({ userId }) {
  const { user } = useAuth()
  const [profileData, setProfileData] = useState(null)
  const [favorites, setFavorites] = useState({ playlists: [], songs: [], artists: [] })
  const [genres, setGenres] = useState([])
  const [recentGames, setRecentGames] = useState([])
  const [rewards, setRewards] = useState({ badges: [], titles: [] })
  const [friends, setFriends] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('overview') // 'overview', 'rewards', or 'subscription'

  // Displayed rewards state
  const [displayedBadge, setDisplayedBadge] = useState(null)
  const [displayedTitle, setDisplayedTitle] = useState(null)

  // Subscription state
  const [billingCycle, setBillingCycle] = useState('monthly') // 'monthly' or 'yearly'
  const [currentTier, setCurrentTier] = useState('free') // User's current tier

  // Subscription tiers data
  const tiers = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      billingText: 'Forever free',
      description: 'Perfect for casual music lovers',
      features: [
        'Access to basic playlists',
        'Play rhythm game with ads',
        'Play georunner game with ads',
        'Standard audio quality',
        'Limited song uploads',
        'Community playlists access'
      ],
      limitations: [
        'Ads between games',
        'Max 10 custom playlists',
        'Standard quality only'
      ],
      buttonText: 'Current Plan',
      isPopular: false,
      gradient: 'linear-gradient(135deg, #4B5563 0%, #374151 100%)'
    },
    {
      id: 'premium',
      name: 'Premium',
      price: billingCycle === 'monthly' ? 9.99 : 99.99,
      billingText: billingCycle === 'monthly' ? 'per month' : 'per year',
      yearlyDiscount: billingCycle === 'yearly' ? 'Save $20/year' : null,
      description: 'Unlock the full Opheleon experience',
      features: [
        'Ad-free gaming experience',
        'Unlimited custom playlists',
        'High-quality audio streaming',
        'Exclusive premium playlists',
        'Advanced game statistics',
        'Custom themes and avatars',
        'Priority customer support',
        'Early access to new features',
        'Downloadable playlists',
        'Cross-device sync'
      ],
      limitations: [],
      buttonText: currentTier === 'premium' ? 'Current Plan' : 'Upgrade to Premium',
      isPopular: true,
      gradient: 'linear-gradient(135deg, #10B981 0%, #6EE7B7 100%)'
    }
  ]

  const handleSubscribe = (tierId) => {
    if (tierId === currentTier) return

    if (tierId === 'premium') {
      alert('Payment integration coming soon!')
      // TODO: Integrate payment system (Stripe, PayPal, etc.)
    } else {
      alert('Downgrade to free tier?')
      // TODO: Handle downgrade logic
    }
  }

  // Use provided userId or fall back to current user's id
  const profileUserId = userId || user?.id

  useEffect(() => {
    if (profileUserId) {
      fetchProfileData()
    }
  }, [profileUserId])

  const fetchProfileData = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem('auth_token')

      // Fetch all profile data in parallel
      const [profileRes, favoritesRes, genresRes, gamesRes] = await Promise.all([
        fetch(`http://localhost:3002/api/users/${profileUserId}/profile`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:3002/api/users/${profileUserId}/favorites`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:3002/api/users/${profileUserId}/genres`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:3002/api/users/${profileUserId}/recent-games?limit=5`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ])

      if (!profileRes.ok) throw new Error('Failed to fetch profile')

      const profileData = await profileRes.json()
      const favoritesData = favoritesRes.ok ? await favoritesRes.json() : { playlists: [], songs: [], artists: [] }
      const genresData = genresRes.ok ? await genresRes.json() : { genres: [] }
      const gamesData = gamesRes.ok ? await gamesRes.json() : { recentGames: [] }

      setProfileData(profileData)
      setFavorites(favoritesData)
      setGenres(genresData.genres || [])
      setRecentGames(gamesData.recentGames || [])

      // Set user's subscription tier from profile data
      if (profileData.user && profileData.user.subscription_tier) {
        setCurrentTier(profileData.user.subscription_tier)
      }

      // Generate mock rewards based on user stats
      const stats = profileData.stats
      const earnedBadges = []
      const earnedTitles = []

      // Badge conditions
      if (stats.totalGamesPlayed >= 1) {
        earnedBadges.push({ id: 'first_game', name: 'First Steps', description: 'Played your first game', icon: '🎮', rarity: 'common', earnedAt: profileData.user.createdAt })
      }
      if (stats.totalGamesPlayed >= 10) {
        earnedBadges.push({ id: 'veteran', name: 'Veteran Player', description: 'Played 10 games', icon: '🎯', rarity: 'common', earnedAt: new Date().toISOString() })
      }
      if (stats.totalGamesPlayed >= 50) {
        earnedBadges.push({ id: 'dedicated', name: 'Dedicated', description: 'Played 50 games', icon: '💪', rarity: 'uncommon', earnedAt: new Date().toISOString() })
      }
      if (stats.totalGamesPlayed >= 100) {
        earnedBadges.push({ id: 'centurion', name: 'Centurion', description: 'Played 100 games', icon: '🏆', rarity: 'rare', earnedAt: new Date().toISOString() })
      }
      if (stats.accuracy >= 90) {
        earnedBadges.push({ id: 'sharpshooter', name: 'Sharpshooter', description: '90%+ accuracy', icon: '🎯', rarity: 'rare', earnedAt: new Date().toISOString() })
      }
      if (stats.perfectHits >= 100) {
        earnedBadges.push({ id: 'perfectionist', name: 'Perfectionist', description: '100 perfect hits', icon: '⭐', rarity: 'rare', earnedAt: new Date().toISOString() })
      }
      if (stats.rhythmHighScore >= 10000) {
        earnedBadges.push({ id: 'rhythm_master', name: 'Rhythm Master', description: '10,000+ rhythm score', icon: '🎵', rarity: 'epic', earnedAt: new Date().toISOString() })
      }
      if (stats.georunnerHighScore >= 5000) {
        earnedBadges.push({ id: 'georunner_champion', name: 'GeoRunner Champion', description: '5,000+ georunner score', icon: '🔷', rarity: 'epic', earnedAt: new Date().toISOString() })
      }

      // Title conditions
      if (stats.totalGamesPlayed >= 1) {
        earnedTitles.push({ id: 'novice', name: 'Novice', description: 'Just getting started', rarity: 'common' })
      }
      if (stats.totalGamesPlayed >= 50) {
        earnedTitles.push({ id: 'skilled', name: 'Skilled Player', description: 'Played 50+ games', rarity: 'uncommon' })
      }
      if (stats.accuracy >= 95) {
        earnedTitles.push({ id: 'precision', name: 'Precision Master', description: '95%+ accuracy', rarity: 'rare' })
      }
      if (stats.rhythmHighScore >= 15000) {
        earnedTitles.push({ id: 'rhythm_legend', name: 'Rhythm Legend', description: '15,000+ rhythm score', rarity: 'epic' })
      }
      if (stats.totalGamesPlayed >= 100 && stats.accuracy >= 90) {
        earnedTitles.push({ id: 'elite', name: 'Elite Performer', description: '100 games + 90% accuracy', rarity: 'legendary' })
      }

      setRewards({ badges: earnedBadges, titles: earnedTitles })

      // Generate mock friends data (since we don't have a friends API yet)
      const mockFriends = [
        {
          id: 1,
          username: 'MusicLover42',
          avatar: '🎸',
          level: 15,
          totalScore: 45230,
          favoriteArtists: ['The Weeknd', 'Drake', 'Kendrick Lamar'],
          favoriteSongs: [
            { id: 1, name: 'Blinding Lights', artist: 'The Weeknd', plays: 245 },
            { id: 2, name: 'God\'s Plan', artist: 'Drake', plays: 189 },
            { id: 3, name: 'HUMBLE.', artist: 'Kendrick Lamar', plays: 156 }
          ],
          recentBadges: [
            { id: 'rhythm_master', name: 'Rhythm Master', icon: '🎵', rarity: 'epic' },
            { id: 'perfectionist', name: 'Perfectionist', icon: '⭐', rarity: 'rare' }
          ],
          lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
          stats: { gamesPlayed: 78, accuracy: 92, totalPlayTime: 12400 },
          posts: [
            {
              id: 1,
              type: 'achievement',
              content: 'Just unlocked the Rhythm Master badge!',
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
              badge: { name: 'Rhythm Master', icon: '🎵', rarity: 'epic' }
            },
            {
              id: 2,
              type: 'score',
              content: 'New high score on Blinding Lights',
              timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
              score: 15420,
              song: 'Blinding Lights'
            }
          ]
        },
        {
          id: 2,
          username: 'BeatMaster99',
          avatar: '🎹',
          level: 22,
          totalScore: 89420,
          favoriteArtists: ['Daft Punk', 'Justice', 'Madeon'],
          favoriteSongs: [
            { id: 4, name: 'One More Time', artist: 'Daft Punk', plays: 312 },
            { id: 5, name: 'D.A.N.C.E.', artist: 'Justice', plays: 267 },
            { id: 6, name: 'Shelter', artist: 'Porter Robinson & Madeon', plays: 198 }
          ],
          recentBadges: [
            { id: 'centurion', name: 'Centurion', icon: '🏆', rarity: 'rare' },
            { id: 'dedicated', name: 'Dedicated', icon: '💪', rarity: 'uncommon' }
          ],
          lastActive: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 min ago
          stats: { gamesPlayed: 156, accuracy: 88, totalPlayTime: 23100 }
        },
        {
          id: 3,
          username: 'RhythmQueen',
          avatar: '👑',
          level: 18,
          totalScore: 62180,
          favoriteArtists: ['Ariana Grande', 'Billie Eilish', 'Taylor Swift'],
          favoriteSongs: [
            { id: 7, name: '7 rings', artist: 'Ariana Grande', plays: 287 },
            { id: 8, name: 'bad guy', artist: 'Billie Eilish', plays: 245 },
            { id: 9, name: 'Anti-Hero', artist: 'Taylor Swift', plays: 223 }
          ],
          recentBadges: [
            { id: 'sharpshooter', name: 'Sharpshooter', icon: '🎯', rarity: 'rare' },
            { id: 'veteran', name: 'Veteran Player', icon: '🎯', rarity: 'common' }
          ],
          lastActive: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
          stats: { gamesPlayed: 92, accuracy: 95, totalPlayTime: 15800 }
        },
        {
          id: 4,
          username: 'GeoRunner',
          avatar: '🔷',
          level: 12,
          totalScore: 38900,
          favoriteArtists: ['Imagine Dragons', 'Fall Out Boy', 'Panic! At The Disco'],
          favoriteSongs: [
            { id: 10, name: 'Radioactive', artist: 'Imagine Dragons', plays: 178 },
            { id: 11, name: 'Centuries', artist: 'Fall Out Boy', plays: 156 },
            { id: 12, name: 'High Hopes', artist: 'Panic! At The Disco', plays: 142 }
          ],
          recentBadges: [
            { id: 'georunner_champion', name: 'GeoRunner Champion', icon: '🔷', rarity: 'epic' },
            { id: 'first_game', name: 'First Steps', icon: '🎮', rarity: 'common' }
          ],
          lastActive: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
          stats: { gamesPlayed: 64, accuracy: 86, totalPlayTime: 9200 }
        },
        {
          id: 5,
          username: 'ProGamer2025',
          avatar: '🎮',
          level: 25,
          totalScore: 105670,
          favoriteArtists: ['Porter Robinson', 'Madeon', 'ODESZA'],
          favoriteSongs: [
            { id: 13, name: 'Shelter', artist: 'Porter Robinson & Madeon', plays: 456 },
            { id: 14, name: 'Say My Name', artist: 'ODESZA', plays: 389 },
            { id: 15, name: 'Divinity', artist: 'Porter Robinson', plays: 334 }
          ],
          recentBadges: [
            { id: 'rhythm_master', name: 'Rhythm Master', icon: '🎵', rarity: 'epic' },
            { id: 'centurion', name: 'Centurion', icon: '🏆', rarity: 'rare' },
            { id: 'perfectionist', name: 'Perfectionist', icon: '⭐', rarity: 'rare' }
          ],
          lastActive: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
          stats: { gamesPlayed: 203, accuracy: 94, totalPlayTime: 34200 }
        }
      ]

      setFriends(mockFriends)
      setError(null)

      // Fetch displayed rewards
      await fetchDisplayedRewards()
    } catch (err) {
      console.error('Error fetching profile data:', err)
      setError('Failed to load profile data')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchDisplayedRewards = async () => {
    try {
      const response = await fetch(`${API_URL}/api/displayed-rewards/${profileUserId}`)
      if (response.ok) {
        const data = await response.json()
        setDisplayedBadge(data.displayedBadge)
        setDisplayedTitle(data.displayedTitle)
      }
    } catch (err) {
      console.error('Error fetching displayed rewards:', err)
    }
  }

  const handleSetDisplayedBadge = async (badgeId) => {
    try {
      // Toggle: if already displayed, set to null
      const newBadgeId = displayedBadge === badgeId ? null : badgeId

      const response = await fetch(`${API_URL}/api/displayed-rewards/${profileUserId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayedBadge: newBadgeId,
          displayedTitle
        })
      })

      if (response.ok) {
        setDisplayedBadge(newBadgeId)
      }
    } catch (err) {
      console.error('Error updating displayed badge:', err)
    }
  }

  const handleSetDisplayedTitle = async (titleId) => {
    try {
      // Toggle: if already displayed, set to null
      const newTitleId = displayedTitle === titleId ? null : titleId

      const response = await fetch(`${API_URL}/api/displayed-rewards/${profileUserId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayedBadge,
          displayedTitle: newTitleId
        })
      })

      if (response.ok) {
        setDisplayedTitle(newTitleId)
      }
    } catch (err) {
      console.error('Error updating displayed title:', err)
    }
  }

  const formatPlayTime = (seconds) => {
    if (!seconds) return '0m'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getRelativeTime = (dateString) => {
    const now = new Date()
    const then = new Date(dateString)
    const diff = now - then
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (seconds < 60) return 'just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return formatDate(dateString)
  }

  const handlePlaylistClick = (playlistId) => {
    window.history.pushState({}, '', `/playlist/${playlistId}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const handleFriendClick = (friendId) => {
    window.history.pushState({}, '', `/profile/${friendId}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  if (isLoading) {
    return (
      <div className="profile-container">
        <div className="loading-state">
          <div className="loading-spinner">🎵</div>
          <p>Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="profile-container">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
          <button onClick={fetchProfileData} className="retry-btn">Retry</button>
        </div>
      </div>
    )
  }

  if (!profileData) return null

  const { user: userData, stats } = profileData

  const overviewStats = [
    {
      label: 'Games Played',
      value: stats.totalGamesPlayed.toLocaleString(),
      icon: '🎮',
      color: '#4CAF50'
    },
    {
      label: 'Total Play Time',
      value: formatPlayTime(stats.totalTimePlayed),
      icon: '⏱️',
      color: '#2196F3'
    }
  ]

  const gameStats = [
    {
      label: 'Rhythm Games',
      value: stats.rhythmGamesPlayed,
      subValue: `High Score: ${(stats.rhythmHighScore || 0).toLocaleString()}`,
      icon: '🎵'
    },
    {
      label: 'GeoRunner Games',
      value: stats.georunnerGamesPlayed,
      subValue: `High Score: ${(stats.georunnerHighScore || 0).toLocaleString()}`,
      icon: '🔷'
    },
    {
      label: 'Accuracy',
      value: `${stats.accuracy}%`,
      subValue: `Level ${stats.level}`,
      icon: '🎯'
    },
    {
      label: 'Perfect Hits',
      value: stats.perfectHits.toLocaleString(),
      subValue: `Great: ${stats.greatHits.toLocaleString()}`,
      icon: '⭐'
    }
  ]

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          <span className="avatar-icon">👤</span>
        </div>
        <h1 className="profile-username">{userData.username}</h1>
        <p className="profile-subtitle">Music Rhythm Master</p>
        <p className="profile-email">{userData.email}</p>
        <p className="profile-joined">Joined {formatDate(userData.createdAt)}</p>
      </div>

      {/* Tab Navigation */}
      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'rewards' ? 'active' : ''}`}
          onClick={() => setActiveTab('rewards')}
        >
          🏆 Rewards
        </button>
        {profileUserId === user?.id && (
          <button
            className={`tab-btn ${activeTab === 'subscription' ? 'active' : ''}`}
            onClick={() => setActiveTab('subscription')}
          >
            💎 Subscription
          </button>
        )}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          <div className="stats-section">
            <h2 className="section-title">Overview</h2>
            <div className="stats-grid">
              {overviewStats.map((stat, index) => (
                <div key={index} className="stat-card">
                  <div className="stat-icon" style={{ backgroundColor: stat.color }}>
                    {stat.icon}
                  </div>
                  <div className="stat-info">
                    <p className="stat-label">{stat.label}</p>
                    <p className="stat-value">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

      <div className="stats-section">
        <h2 className="section-title">Game Statistics</h2>
        <div className="game-stats-grid">
          {gameStats.map((stat, index) => (
            <div key={index} className="game-stat-card">
              <span className="game-stat-icon">{stat.icon}</span>
              <h3 className="game-stat-label">{stat.label}</h3>
              <p className="game-stat-value">{stat.value}</p>
              {stat.subValue && <p className="game-stat-subvalue">{stat.subValue}</p>}
            </div>
          ))}
        </div>
      </div>

      {genres.length > 0 && (
        <div className="user-details-section">
          <h2 className="section-title">Favorite Genres</h2>
          <div className="genre-tags">
            {genres.slice(0, 8).map((genre) => (
              <span
                key={genre.id}
                className="genre-tag"
                style={{ backgroundColor: genre.color || '#9E9E9E' }}
              >
                {genre.icon} {genre.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {recentGames.length > 0 && (
        <div className="recent-games-section">
          <h2 className="section-title">Recent Games</h2>
          <div className="recent-games-list">
            {recentGames.map((game) => (
              <div key={game.id} className="recent-game-card">
                <div className="game-type-badge">
                  {game.game_type === 'rhythm' ? '🎵' : '🦖'} {game.game_type}
                </div>
                <div className="game-details">
                  <div className="game-score">
                    <span className="score-label">Score:</span>
                    <span className="score-value">{game.score.toLocaleString()}</span>
                  </div>
                  <div className="game-stats-mini">
                    <span>⭐ {game.perfect_hits}</span>
                    <span>✨ {game.great_hits}</span>
                    <span>💫 {game.good_hits}</span>
                    <span>💥 {game.max_combo}x</span>
                  </div>
                  <div className="game-meta">
                    <span className="game-difficulty">{game.difficulty}</span>
                    <span className="game-duration">{formatPlayTime(game.duration)}</span>
                  </div>
                </div>
                <div className="game-date">
                  {formatDate(game.played_at)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="favorites-section">
        <h2 className="section-title">Favorite Playlists</h2>
        {favorites.playlists.length > 0 ? (
          <div className="favorites-grid">
            {favorites.playlists.map((playlist) => (
              <div
                key={playlist.id}
                className="favorite-playlist-card"
                onClick={() => handlePlaylistClick(playlist.id)}
              >
                {playlist.cover_image_url && (
                  <div className="playlist-cover">
                    <img src={playlist.cover_image_url} alt={playlist.title} />
                  </div>
                )}
                <div className="favorite-playlist-info">
                  <h3 className="favorite-playlist-title">{playlist.title}</h3>
                  <p className="favorite-playlist-description">{playlist.description}</p>
                  {playlist.song_count && (
                    <span className="favorite-playlist-count">
                      {playlist.song_count} songs • {formatPlayTime(playlist.total_duration)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-favorites">
            <span className="no-favorites-icon">💔</span>
            <p className="no-favorites-text">No favorite playlists yet</p>
            <p className="no-favorites-hint">Visit the Playlists page to add some favorites!</p>
          </div>
        )}
      </div>

      {favorites.songs && favorites.songs.length > 0 && (
        <div className="favorites-section">
          <h2 className="section-title">Favorite Songs</h2>
          <div className="songs-list">
            {favorites.songs.map((song) => (
              <div key={song.id} className="song-item">
                {song.thumbnail_url && (
                  <img src={song.thumbnail_url} alt={song.title} className="song-thumbnail" />
                )}
                <div className="song-info">
                  <h4 className="song-title">{song.title}</h4>
                  <p className="song-artist">{song.artist_name}</p>
                  <span className="song-duration">{formatPlayTime(song.duration)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
        </>
      )}

      {/* Rewards Tab */}
      {activeTab === 'rewards' && (
        <>
          <div className="rewards-section">
            <h2 className="section-title">Badges</h2>
            {rewards.badges.length > 0 ? (
              <div className="rewards-grid">
                {rewards.badges.map((badge) => (
                  <div key={badge.id} className={`reward-card badge-card rarity-${badge.rarity}`}>
                    <div className="reward-icon">{badge.icon}</div>
                    <h3 className="reward-name">{badge.name}</h3>
                    <p className="reward-description">{badge.description}</p>
                    <span className="reward-rarity">{badge.rarity}</span>
                    <span className="reward-earned">Earned {formatDate(badge.earnedAt)}</span>
                    <button
                      className={`set-display-btn ${displayedBadge === badge.id ? 'active' : ''}`}
                      onClick={() => handleSetDisplayedBadge(badge.id)}
                    >
                      {displayedBadge === badge.id ? '✓ Displayed' : 'Set as Display'}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-rewards">
                <span className="no-rewards-icon">🏆</span>
                <p className="no-rewards-text">No badges earned yet</p>
                <p className="no-rewards-hint">Keep playing to unlock badges!</p>
              </div>
            )}
          </div>

          <div className="rewards-section">
            <h2 className="section-title">Titles</h2>
            {rewards.titles.length > 0 ? (
              <div className="titles-list">
                {rewards.titles.map((title) => (
                  <div key={title.id} className={`title-card rarity-${title.rarity}`}>
                    <div className="title-content">
                      <h3 className="title-name">{title.name}</h3>
                      <p className="title-description">{title.description}</p>
                    </div>
                    <span className="title-rarity">{title.rarity}</span>
                    <button
                      className={`set-display-btn ${displayedTitle === title.id ? 'active' : ''}`}
                      onClick={() => handleSetDisplayedTitle(title.id)}
                    >
                      {displayedTitle === title.id ? '✓ Displayed' : 'Set as Display'}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-rewards">
                <span className="no-rewards-icon">👑</span>
                <p className="no-rewards-text">No titles earned yet</p>
                <p className="no-rewards-hint">Achieve greatness to unlock titles!</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Subscription Tab */}
      {activeTab === 'subscription' && (
       <Subscription />
      )}
    </div>
  )
}

export default Profile
