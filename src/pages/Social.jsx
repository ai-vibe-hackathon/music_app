import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import AdCard from '../components/AdCard'
import './Social.scss'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

// Badge and Title definitions (shared with Profile.jsx)
const BADGES = {
  first_game: { name: 'First Steps', icon: '🎮', rarity: 'common' },
  veteran: { name: 'Veteran Player', icon: '🎯', rarity: 'common' },
  dedicated: { name: 'Dedicated', icon: '💪', rarity: 'uncommon' },
  centurion: { name: 'Centurion', icon: '🏆', rarity: 'rare' },
  sharpshooter: { name: 'Sharpshooter', icon: '🎯', rarity: 'rare' },
  perfectionist: { name: 'Perfectionist', icon: '⭐', rarity: 'rare' },
  rhythm_master: { name: 'Rhythm Master', icon: '🎵', rarity: 'epic' },
  georunner_champion: { name: 'GeoRunner Champion', icon: '🔷', rarity: 'epic' }
}

const TITLES = {
  maestro: { name: 'Maestro', condition: '50+ perfect games' },
  perfectionist: { name: 'Perfectionist', condition: '95%+ accuracy average' },
  legend: { name: 'Legend', condition: 'Top 100 player' },
  rhythm_god: { name: 'Rhythm God', condition: 'Max level rhythm game' }
}

function Social() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('feed')
  const [commentText, setCommentText] = useState({})
  const [followedArtistsFromDB, setFollowedArtistsFromDB] = useState([])
  const [loadingArtists, setLoadingArtists] = useState(false)
  const [displayedRewards, setDisplayedRewards] = useState({})
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState({ users: [], artists: [] })
  const [searchLoading, setSearchLoading] = useState(false)
  const [friendRequests, setFriendRequests] = useState(new Set())
  const [followingArtists, setFollowingArtists] = useState(new Set())

  // Mock friends data with thumbnails (using actual user IDs from database)
  const friends = [
    { id: '00000000-0000-0000-0000-000000000001', username: 'MusicLover42', avatar: '🎸', level: 15, isOnline: true },
    { id: '00000000-0000-0000-0000-000000000002', username: 'BeatMaster99', avatar: '🎹', level: 22, isOnline: true },
    { id: '00000000-0000-0000-0000-000000000003', username: 'RhythmQueen', avatar: '👑', level: 18, isOnline: false },
    { id: '00000000-0000-0000-0000-000000000004', username: 'GeoRunner', avatar: '🔷', level: 12, isOnline: false },
    { id: '550e8400-e29b-41d4-a716-446655440007', username: 'ProGamer2025', avatar: '🎮', level: 25, isOnline: true },
  ]

  // Mock followed artists data
  const followedArtists = [
    {
      id: 1,
      name: 'The Weeknd',
      avatar: '🌙',
      genre: 'R&B',
      followers: '45.2M',
      verified: true,
      songsInApp: 12
    },
    {
      id: 2,
      name: 'Billie Eilish',
      avatar: '💚',
      genre: 'Alternative',
      followers: '38.5M',
      verified: true,
      songsInApp: 8
    },
    {
      id: 3,
      name: 'Drake',
      avatar: '🦉',
      genre: 'Hip Hop',
      followers: '52.1M',
      verified: true,
      songsInApp: 15
    },
    {
      id: 4,
      name: 'Daft Punk',
      avatar: '🤖',
      genre: 'Electronic',
      followers: '28.3M',
      verified: true,
      songsInApp: 6
    },
    {
      id: 5,
      name: 'Kendrick Lamar',
      avatar: '👑',
      genre: 'Hip Hop',
      followers: '41.7M',
      verified: true,
      songsInApp: 10
    },
    {
      id: 6,
      name: 'Porter Robinson',
      avatar: '🌸',
      genre: 'Electronic',
      followers: '12.8M',
      verified: true,
      songsInApp: 7
    }
  ]

  const ADS_INTERVAL = 3 // Show ad every 3 activities

  // Mock feed activities
  const [feedActivities, setFeedActivities] = useState([
    {
      id: 1,
      artistId: 1,
      artistName: 'The Weeknd',
      avatar: '🌙',
      isArtist: true,
      verified: true,
      type: 'artist_update',
      content: 'New single "Starlight" dropping this Friday! Get ready for some midnight vibes 🌟',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
      reactions: { '❤️': 2430, '🔥': 1876, '🎉': 945 },
      comments: [
        { id: 1, username: 'MusicLover42', avatar: '🎸', text: 'Can\'t wait! Your best work yet!', timestamp: new Date(Date.now() - 30 * 60 * 1000) }
      ]
    },
    {
      id: 2,
      artistId: 3,
      artistName: 'Drake',
      avatar: '🦉',
      isArtist: true,
      verified: true,
      type: 'artist_tour',
      content: 'Excited to announce the "For All The Dogs" World Tour! Tickets on sale next Monday',
      tour: {
        name: 'For All The Dogs World Tour',
        dates: 'May - September 2025',
        cities: '45 cities worldwide'
      },
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
      reactions: { '🔥': 5240, '🎉': 3180, '😮': 1520 },
      comments: [
        { id: 1, username: 'BeatMaster99', avatar: '🎹', text: 'Toronto date please! 🙏', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) },
        { id: 2, username: 'RhythmQueen', avatar: '👑', text: 'Already setting my alarms!', timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000) }
      ]
    },
    {
      id: 3,
      artistId: 2,
      artistName: 'Billie Eilish',
      avatar: '💚',
      isArtist: true,
      verified: true,
      type: 'artist_update',
      content: 'Working on something special in the studio... 👀 Can\'t say more yet but you\'ll love it',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
      reactions: { '❤️': 3650, '😮': 2100, '🎉': 890 },
      comments: []
    },
    {
      id: 4,
      userId: '00000000-0000-0000-0000-000000000001',
      username: 'MusicLover42',
      avatar: '🎸',
      type: 'badge_earned',
      content: 'Unlocked Rhythm Master badge!',
      badge: { name: 'Rhythm Master', icon: '🎵', rarity: 'epic' },
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      reactions: { '❤️': 12, '🔥': 5, '🎉': 3 },
      comments: [
        { id: 1, username: 'BeatMaster99', avatar: '🎹', text: 'Congrats! That one is tough!', timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000) }
      ]
    },
    {
      id: 5,
      userId: '00000000-0000-0000-0000-000000000002',
      username: 'BeatMaster99',
      avatar: '🎹',
      type: 'playlist_created',
      content: 'Created a new playlist',
      playlist: { name: 'Electronic Bangers', emoji: '⚡', songCount: 24 },
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
      reactions: { '❤️': 8, '🔥': 15 },
      comments: []
    },
    {
      id: 6,
      userId: '00000000-0000-0000-0000-000000000003',
      username: 'RhythmQueen',
      avatar: '👑',
      type: 'song_favorited',
      content: 'Added to favorites',
      song: { name: 'bad guy', artist: 'Billie Eilish' },
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
      reactions: { '❤️': 6 },
      comments: [
        { id: 1, username: 'MusicLover42', avatar: '🎸', text: 'Great song choice!', timestamp: new Date(Date.now() - 7 * 60 * 60 * 1000) },
        { id: 2, username: 'ProGamer2025', avatar: '🎮', text: 'This is fire 🔥', timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000) }
      ]
    },
    {
      id: 7,
      userId: '550e8400-e29b-41d4-a716-446655440007',
      username: 'ProGamer2025',
      avatar: '🎮',
      type: 'high_score',
      content: 'New high score!',
      score: 24680,
      song: 'Shelter',
      accuracy: 98,
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
      reactions: { '🔥': 20, '🎉': 8, '👏': 5 },
      comments: [
        { id: 1, username: 'GeoRunner', avatar: '🔷', text: 'Insane score! 😱', timestamp: new Date(Date.now() - 11 * 60 * 60 * 1000) }
      ]
    },
    {
      id: 8,
      userId: '00000000-0000-0000-0000-000000000004',
      username: 'GeoRunner',
      avatar: '🔷',
      type: 'title_earned',
      content: 'Earned a new title',
      title: { name: 'GeoRunner Champion', icon: '🔷', rarity: 'epic' },
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      reactions: { '🎉': 10, '👏': 7 },
      comments: []
    },
    {
      id: 9,
      userId: '00000000-0000-0000-0000-000000000001',
      username: 'MusicLover42',
      avatar: '🎸',
      type: 'playlist_favorited',
      content: 'Favorited a playlist',
      playlist: { name: 'Top Hits 2025', emoji: '🔥', creator: 'Opheleon' },
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      reactions: { '❤️': 4 },
      comments: []
    }
  ])

  // Create feed items with ads interspersed
  const feedItems = (() => {
    const items = []
    let adCounter = 0

    feedActivities.forEach((activity, index) => {
      // Add ad every ADS_INTERVAL activities (but not before the first activity)
      if (index > 0 && index % ADS_INTERVAL === 0) {
        items.push({ type: 'ad', adIndex: adCounter, id: `ad-${adCounter}` })
        adCounter++
      }
      items.push({ type: 'activity', activity, id: `activity-${activity.id}` })
    })

    return items
  })()

  const handleFriendClick = (friendId) => {
    window.history.pushState({}, '', `/profile/${friendId}`)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  // Fetch followed artists from database
  useEffect(() => {
    const fetchFollowedArtists = async () => {
      if (!user?.id) return

      setLoadingArtists(true)
      try {
        const response = await fetch(`http://localhost:3002/api/artists/followed/${user.id}`)
        if (response.ok) {
          const data = await response.json()
          setFollowedArtistsFromDB(data)
        }
      } catch (error) {
        console.error('Error fetching followed artists:', error)
      } finally {
        setLoadingArtists(false)
      }
    }

    if (activeTab === 'artists') {
      fetchFollowedArtists()
    }
  }, [activeTab, user])

  // Fetch displayed rewards for friends and feed users
  useEffect(() => {
    const fetchDisplayedRewards = async () => {
      const userIds = new Set()

      // Collect all unique user IDs from friends
      if (activeTab === 'friends') {
        friends.forEach(friend => userIds.add(friend.id))
      }

      // Collect all unique user IDs from feed activities
      if (activeTab === 'feed') {
        feedActivities.forEach(activity => {
          if (activity.userId) userIds.add(activity.userId)
        })
      }

      // Fetch displayed rewards for each user
      const rewards = {}
      for (const userId of userIds) {
        try {
          const response = await fetch(`${API_URL}/api/displayed-rewards/${userId}`)
          if (response.ok) {
            const data = await response.json()
            rewards[userId] = data
          }
        } catch (error) {
          console.error(`Error fetching displayed rewards for user ${userId}:`, error)
        }
      }

      setDisplayedRewards(rewards)
    }

    if (activeTab === 'friends' || activeTab === 'feed') {
      fetchDisplayedRewards()
    }
  }, [activeTab, feedActivities])

  // Handle follow/unfollow artist
  const handleFollowToggle = async (artistId, isCurrentlyFollowing) => {
    if (!user?.id) return

    try {
      const method = isCurrentlyFollowing ? 'DELETE' : 'POST'
      const response = await fetch('http://localhost:3002/api/artists/follow', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, artistId })
      })

      if (response.ok) {
        // Refresh the followed artists list
        const updatedResponse = await fetch(`http://localhost:3002/api/artists/followed/${user.id}`)
        if (updatedResponse.ok) {
          const data = await updatedResponse.json()
          setFollowedArtistsFromDB(data)
        }
      }
    } catch (error) {
      console.error('Error toggling artist follow:', error)
    }
  }

  const handleReaction = (activityId, emoji) => {
    setFeedActivities(prev => prev.map(activity => {
      if (activity.id === activityId) {
        const newReactions = { ...activity.reactions }
        newReactions[emoji] = (newReactions[emoji] || 0) + 1
        return { ...activity, reactions: newReactions }
      }
      return activity
    }))
  }

  const handleComment = (activityId) => {
    const text = commentText[activityId]
    if (!text?.trim()) return

    setFeedActivities(prev => prev.map(activity => {
      if (activity.id === activityId) {
        const newComment = {
          id: activity.comments.length + 1,
          username: 'You',
          avatar: '👤',
          text: text.trim(),
          timestamp: new Date()
        }
        return { ...activity, comments: [...activity.comments, newComment] }
      }
      return activity
    }))

    setCommentText(prev => ({ ...prev, [activityId]: '' }))
  }

  const formatTimestamp = (timestamp) => {
    const now = new Date()
    const diff = now - new Date(timestamp)
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  const getActivityIcon = (type) => {
    switch (type) {
      case 'badge_earned': return '🏆'
      case 'title_earned': return '👑'
      case 'playlist_created': return '📝'
      case 'playlist_favorited': return '⭐'
      case 'song_favorited': return '❤️'
      case 'high_score': return '🎯'
      case 'artist_update': return '📢'
      case 'artist_tour': return '🎤'
      default: return '📢'
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults({ users: [], artists: [] })
      return
    }

    setSearchLoading(true)
    try {
      const token = localStorage.getItem('auth_token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}

      const [usersResponse, artistsResponse] = await Promise.all([
        fetch(`${API_URL}/api/users/search?q=${encodeURIComponent(searchQuery)}`, { headers }),
        fetch(`${API_URL}/api/artists/search?q=${encodeURIComponent(searchQuery)}`, { headers })
      ])

      const users = usersResponse.ok ? await usersResponse.json() : []
      const artists = artistsResponse.ok ? await artistsResponse.json() : []

      setSearchResults({ users, artists })
    } catch (error) {
      console.error('Error searching:', error)
      setSearchResults({ users: [], artists: [] })
    } finally {
      setSearchLoading(false)
    }
  }

  const handleAddFriend = async (userId) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        alert('Please log in to add friends')
        return
      }

      const response = await fetch(`${API_URL}/api/friends/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ friendId: userId })
      })

      if (response.ok) {
        setFriendRequests(prev => new Set(prev).add(userId))
      }
    } catch (error) {
      console.error('Error adding friend:', error)
    }
  }

  const handleFollowArtist = async (artistId) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        alert('Please log in to follow artists')
        return
      }

      const response = await fetch(`${API_URL}/api/artists/${artistId}/follow`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        setFollowingArtists(prev => new Set(prev).add(artistId))
      }
    } catch (error) {
      console.error('Error following artist:', error)
    }
  }

  return (
    <div className="social-container">
      <div className="social-header">
        <h1 className="social-title">🌟 Social Feed</h1>
        <p className="social-subtitle">Stay connected with your friends' musical journey</p>
      </div>

      {/* Tab Navigation */}
      <div className="social-tabs">
        <button
          className={`social-tab-btn ${activeTab === 'feed' ? 'active' : ''}`}
          onClick={() => setActiveTab('feed')}
        >
          📰 Feed
        </button>
        <button
          className={`social-tab-btn ${activeTab === 'friends' ? 'active' : ''}`}
          onClick={() => setActiveTab('friends')}
        >
          👥 Friends ({friends.length})
        </button>
        <button
          className={`social-tab-btn ${activeTab === 'following' ? 'active' : ''}`}
          onClick={() => setActiveTab('following')}
        >
          ⭐ Following ({followedArtists.length})
        </button>
        <button
          className={`social-tab-btn ${activeTab === 'search' ? 'active' : ''}`}
          onClick={() => setActiveTab('search')}
        >
          🔍 Search
        </button>
      </div>

      {/* Feed Tab */}
      {activeTab === 'feed' && (
        <div className="feed-section">
          {feedItems.map(item => {
            // Handle ad items
            if (item.type === 'ad') {
              return (
                <div key={item.id} className="feed-ad-wrapper">
                  <AdCard adIndex={item.adIndex} />
                </div>
              )
            }

            // Handle activity items
            const activity = item.activity
            const userRewards = activity.userId ? displayedRewards[activity.userId] : null
            const displayedBadge = userRewards?.displayedBadge ? BADGES[userRewards.displayedBadge] : null
            const displayedTitle = userRewards?.displayedTitle ? TITLES[userRewards.displayedTitle] : null

            return (
              <div key={item.id} className="activity-card">
                {/* Activity Header */}
                <div className="activity-header">
                  <div className="activity-user" onClick={() => handleFriendClick(activity.userId || activity.artistId)}>
                    <span className="activity-avatar">{activity.avatar}</span>
                    <div className="activity-user-info">
                      <div className="activity-username-container">
                        <div className="activity-name-row">
                          <span className="activity-username">{activity.username || activity.artistName}</span>
                          {activity.verified && <span className="verified-badge">✓</span>}
                          {displayedBadge && (
                            <span className="displayed-badge" title={displayedBadge.name}>
                              {displayedBadge.icon}
                            </span>
                          )}
                        </div>
                        {displayedTitle && (
                          <span className="displayed-title">{displayedTitle.name}</span>
                        )}
                      </div>
                      <span className="activity-timestamp">{formatTimestamp(activity.timestamp)}</span>
                    </div>
                  </div>
                  <span className="activity-type-icon">{getActivityIcon(activity.type)}</span>
                </div>

              {/* Activity Content */}
              <div className="activity-content">
                <p className="activity-text">{activity.content}</p>

                {/* Badge/Title Display */}
                {(activity.badge || activity.title) && (
                  <div className={`activity-reward ${(activity.badge || activity.title).rarity}`}>
                    <span className="reward-icon">{(activity.badge || activity.title).icon}</span>
                    <span className="reward-name">{(activity.badge || activity.title).name}</span>
                    <span className="reward-rarity">{(activity.badge || activity.title).rarity}</span>
                  </div>
                )}

                {/* Playlist Display */}
                {activity.playlist && (
                  <div className="activity-playlist">
                    <span className="playlist-emoji">{activity.playlist.emoji}</span>
                    <div className="playlist-info">
                      <span className="playlist-name">{activity.playlist.name}</span>
                      {activity.playlist.songCount && <span className="playlist-meta">{activity.playlist.songCount} songs</span>}
                      {activity.playlist.creator && <span className="playlist-meta">by {activity.playlist.creator}</span>}
                    </div>
                  </div>
                )}

                {/* Song Display */}
                {activity.song && (
                  <div className="activity-song">
                    <span className="song-icon">🎵</span>
                    <div className="song-info">
                      <span className="song-name">{activity.song.name || activity.song}</span>
                      {activity.song.artist && <span className="song-artist">{activity.song.artist}</span>}
                    </div>
                  </div>
                )}

                {/* High Score Display */}
                {activity.score && (
                  <div className="activity-score">
                    <div className="score-value">{activity.score.toLocaleString()}</div>
                    <div className="score-details">
                      <span>Accuracy: {activity.accuracy}%</span>
                      <span>on {activity.song}</span>
                    </div>
                  </div>
                )}

                {/* Tour Announcement */}
                {activity.tour && (
                  <div className="activity-tour">
                    <div className="tour-icon">🎸</div>
                    <div className="tour-details">
                      <div className="tour-name">{activity.tour.name}</div>
                      <div className="tour-info">
                        <span className="tour-dates">📅 {activity.tour.dates}</span>
                        <span className="tour-cities">📍 {activity.tour.cities}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Reactions */}
              <div className="activity-reactions">
                <div className="reactions-list">
                  {Object.entries(activity.reactions).map(([emoji, count]) => (
                    <button
                      key={emoji}
                      className="reaction-btn"
                      onClick={() => handleReaction(activity.id, emoji)}
                    >
                      {emoji} {count}
                    </button>
                  ))}
                </div>
                <div className="reaction-add">
                  {['❤️', '🔥', '🎉', '👏', '😮'].map(emoji => (
                    <button
                      key={emoji}
                      className="reaction-add-btn"
                      onClick={() => handleReaction(activity.id, emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comments */}
              <div className="activity-comments">
                {activity.comments.map(comment => (
                  <div key={comment.id} className="comment">
                    <span className="comment-avatar">{comment.avatar}</span>
                    <div className="comment-content">
                      <div className="comment-header">
                        <span className="comment-username">{comment.username}</span>
                        <span className="comment-timestamp">{formatTimestamp(comment.timestamp)}</span>
                      </div>
                      <p className="comment-text">{comment.text}</p>
                    </div>
                  </div>
                ))}

                {/* Add Comment */}
                <div className="comment-input">
                  <span className="comment-avatar">👤</span>
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={commentText[activity.id] || ''}
                    onChange={(e) => setCommentText(prev => ({ ...prev, [activity.id]: e.target.value }))}
                    onKeyPress={(e) => e.key === 'Enter' && handleComment(activity.id)}
                  />
                  <button onClick={() => handleComment(activity.id)}>Post</button>
                </div>
              </div>
            </div>
          )
        })}
        </div>
      )}

      {/* Friends Grid Tab */}
      {activeTab === 'friends' && (
        <div className="friends-grid">
          {friends.map(friend => {
            const friendRewards = displayedRewards[friend.id]
            const displayedBadge = friendRewards?.displayedBadge ? BADGES[friendRewards.displayedBadge] : null
            const displayedTitle = friendRewards?.displayedTitle ? TITLES[friendRewards.displayedTitle] : null

            return (
              <div
                key={friend.id}
                className="friend-thumbnail"
                onClick={() => handleFriendClick(friend.id)}
              >
                <div className="friend-avatar-container">
                  <span className="friend-avatar-large">{friend.avatar}</span>
                  {friend.isOnline && <span className="online-indicator"></span>}
                </div>
                <div className="friend-info">
                  <div className="friend-name-row">
                    <span className="friend-username">{friend.username}</span>
                    {displayedBadge && (
                      <span className="displayed-badge" title={displayedBadge.name}>
                        {displayedBadge.icon}
                      </span>
                    )}
                  </div>
                  {displayedTitle && (
                    <span className="displayed-title">{displayedTitle.name}</span>
                  )}
                  <span className="friend-level">Level {friend.level}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Following Artists Tab */}
      {activeTab === 'following' && (
        <div className="following-grid">
          {followedArtists.map(artist => (
            <div
              key={artist.id}
              className="artist-card"
            >
              <div className="artist-header">
                <div className="artist-avatar-container">
                  <span className="artist-avatar">{artist.avatar}</span>
                </div>
                <div className="artist-info">
                  <div className="artist-name-container">
                    <span className="artist-name">{artist.name}</span>
                    {artist.verified && <span className="verified-badge-artist">✓</span>}
                  </div>
                  <span className="artist-genre">{artist.genre}</span>
                  <span className="artist-followers">{artist.followers} followers</span>
                </div>
              </div>
              <div className="artist-stats">
                <div className="artist-stat">
                  <span className="stat-icon">🎵</span>
                  <span className="stat-value">{artist.songsInApp}</span>
                  <span className="stat-label">Songs in App</span>
                </div>
              </div>
              <button className="artist-following-btn">Following</button>
            </div>
          ))}
        </div>
      )}

      {/* Search Tab */}
      {activeTab === 'search' && (
        <div className="search-section">
          <div className="search-input-container">
            <input
              type="text"
              placeholder="Search for users or artists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="search-input"
            />
            <button onClick={handleSearch} className="search-btn" disabled={searchLoading}>
              {searchLoading ? '...' : '🔍'}
            </button>
          </div>

          {searchLoading ? (
            <div className="search-loading">
              <p>Searching...</p>
            </div>
          ) : (
            <>
              {/* Users Results */}
              {searchResults.users.length > 0 && (
                <div className="search-results-section">
                  <h2 className="search-section-title">Users</h2>
                  <div className="search-users-grid">
                    {searchResults.users.map(user => (
                      <div key={user.id} className="search-user-card">
                        <div className="search-user-avatar">{user.avatar || '👤'}</div>
                        <div className="search-user-info">
                          <div className="search-user-name">{user.username}</div>
                          <div className="search-user-level">Level {user.level || 1}</div>
                        </div>
                        <button
                          onClick={() => handleAddFriend(user.id)}
                          className={`search-add-friend-btn ${friendRequests.has(user.id) ? 'requested' : ''}`}
                          disabled={friendRequests.has(user.id)}
                        >
                          {friendRequests.has(user.id) ? 'Request Sent' : '+ Add Friend'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Artists Results */}
              {searchResults.artists.length > 0 && (
                <div className="search-results-section">
                  <h2 className="search-section-title">Artists</h2>
                  <div className="search-artists-grid">
                    {searchResults.artists.map(artist => (
                      <div key={artist.id} className="search-artist-card">
                        <div className="search-artist-avatar">{artist.avatar || '🎤'}</div>
                        <div className="search-artist-info">
                          <div className="search-artist-name-container">
                            <span className="search-artist-name">{artist.name}</span>
                            {artist.verified && <span className="verified-badge">✓</span>}
                          </div>
                          <div className="search-artist-genre">{artist.genre}</div>
                          <div className="search-artist-followers">{artist.followers?.toLocaleString() || 0} followers</div>
                        </div>
                        <button
                          onClick={() => handleFollowArtist(artist.id)}
                          className={`search-follow-btn ${followingArtists.has(artist.id) ? 'following' : ''}`}
                          disabled={followingArtists.has(artist.id)}
                        >
                          {followingArtists.has(artist.id) ? 'Following' : '+ Follow'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* No Results */}
              {searchQuery && !searchLoading && searchResults.users.length === 0 && searchResults.artists.length === 0 && (
                <div className="search-no-results">
                  <p>No users or artists found for "{searchQuery}"</p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default Social
