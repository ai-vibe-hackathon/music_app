# User Profile API Documentation

## Overview

RESTful API endpoints for fetching and managing user profile data in the Opheleon music rhythm game application.

**Base URL:** `http://localhost:3002/api`

**Authentication:** All endpoints require JWT authentication via the `Authorization` header.

```
Authorization: Bearer <token>
```

## Endpoints

### 1. GET /users/:id/profile

Get complete user profile with coins and statistics.

**Authentication:** Required

**Parameters:**
- `id` (path) - User UUID

**Response:**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "username": "RhythmMaster",
    "email": "rhythmmaster@test.com",
    "createdAt": "2024-01-15T10:30:00.000Z"
  },
  "coins": 12500,
  "stats": {
    "totalGamesPlayed": 125,
    "totalTimePlayed": 18000,
    "rhythmGamesPlayed": 80,
    "rhythmHighScore": 98750,
    "rhythmTotalScore": 4200000,
    "dinoGamesPlayed": 45,
    "dinoHighScore": 5420,
    "dinoTotalScore": 125000,
    "perfectHits": 2850,
    "greatHits": 1920,
    "goodHits": 845,
    "missedHits": 320,
    "level": 12,
    "experiencePoints": 45000,
    "avgScore": 43400,
    "accuracy": 95
  }
}
```

**Calculated Fields:**
- `avgScore` = (rhythmTotalScore + dinoTotalScore) / totalGamesPlayed
- `accuracy` = (perfectHits + greatHits + goodHits) / (perfectHits + greatHits + goodHits + missedHits) * 100

**Status Codes:**
- 200: Success
- 401: Unauthorized (missing/invalid token)
- 404: User not found
- 500: Internal server error

### 2. GET /users/:id/stats/detailed

Get detailed statistics including leaderboard positions and play history.

**Authentication:** Required

**Parameters:**
- `id` (path) - User UUID

**Response:**
```json
{
  "leaderboard": {
    "rhythmRank": 15,
    "dinoRank": 42
  },
  "playHistory": [
    {
      "date": "2025-01-10",
      "games_played": 12,
      "total_duration": 3600
    },
    {
      "date": "2025-01-09",
      "games_played": 8,
      "total_duration": 2400
    }
  ]
}
```

**Notes:**
- `playHistory` returns last 30 days of activity
- Ranks are null if user hasn't played that game type
- Duration is in seconds

### 3. GET /users/:id/favorites

Get user's favorite playlists, songs, and artists.

**Authentication:** Required

**Parameters:**
- `id` (path) - User UUID

**Response:**
```json
{
  "playlists": [
    {
      "id": "playlist-uuid",
      "title": "Lo-fi Beats",
      "description": "Chill beats for studying",
      "cover_image_url": "https://...",
      "song_count": 25,
      "total_duration": 5400,
      "favorited_at": "2025-01-05T14:30:00.000Z"
    }
  ],
  "songs": [
    {
      "id": "song-uuid",
      "title": "Resonance",
      "duration": 213,
      "thumbnail_url": "https://...",
      "artist_name": "HOME",
      "favorited_at": "2025-01-08T10:15:00.000Z"
    }
  ],
  "artists": [
    {
      "id": "artist-uuid",
      "name": "Lofi Girl",
      "image_url": "https://...",
      "follower_count": 13500000,
      "favorited_at": "2025-01-03T09:00:00.000Z"
    }
  ]
}
```

**Notes:**
- Returns up to 20 items per category
- Ordered by most recent first (favorited_at DESC)
- Songs and artists arrays will be empty if music schema not applied

### 4. GET /users/:id/genres

Get user's favorite genres with preference scores.

**Authentication:** Required

**Parameters:**
- `id` (path) - User UUID

**Response:**
```json
{
  "genres": [
    {
      "id": "genre-uuid",
      "name": "Electronic",
      "color": "#00D9FF",
      "icon": "🎛️",
      "listen_count": 125,
      "preference_score": 0.95
    },
    {
      "id": "genre-uuid",
      "name": "Lo-fi",
      "color": "#95A5A6",
      "icon": "☕",
      "listen_count": 89,
      "preference_score": 0.82
    }
  ]
}
```

**Notes:**
- Returns top 10 genres
- Ordered by preference score DESC, then listen count DESC
- `preference_score` is 0.00 to 1.00
- Includes color and icon for UI display

### 5. GET /users/:id/recent-games

Get recent game sessions.

**Authentication:** Required

**Parameters:**
- `id` (path) - User UUID
- `limit` (query, optional) - Number of games to return (default: 10)

**Response:**
```json
{
  "recentGames": [
    {
      "id": "session-uuid",
      "game_type": "rhythm",
      "score": 45820,
      "duration": 180,
      "difficulty": "hard",
      "perfect_hits": 45,
      "great_hits": 28,
      "good_hits": 12,
      "missed_hits": 5,
      "max_combo": 42,
      "coins_earned": 250,
      "played_at": "2025-01-10T15:30:00.000Z"
    }
  ]
}
```

**Notes:**
- Ordered by most recent first (played_at DESC)
- Includes detailed hit statistics
- Shows coins earned from that session

### 6. GET /users/:id/listening-history

Get listening history for playlists and songs.

**Authentication:** Required

**Parameters:**
- `id` (path) - User UUID
- `limit` (query, optional) - Number of items to return (default: 20)

**Response:**
```json
{
  "mostListenedPlaylists": [
    {
      "id": "playlist-uuid",
      "title": "Lo-fi Beats",
      "cover_image_url": "https://...",
      "listen_count": 45,
      "last_listened_at": "2025-01-10T12:00:00.000Z",
      "total_time_seconds": 8100
    }
  ],
  "recentlyPlayedSongs": [
    {
      "id": "song-uuid",
      "title": "Resonance",
      "duration": 213,
      "thumbnail_url": "https://...",
      "artist_name": "HOME",
      "play_count": 12,
      "last_played_at": "2025-01-10T14:30:00.000Z",
      "total_duration": 2556
    }
  ]
}
```

**Notes:**
- Playlists ordered by listen count DESC
- Songs ordered by last played DESC
- Songs array empty if music schema not applied

### 7. PATCH /users/:id/profile

Update user profile information.

**Authentication:** Required (user can only update their own profile)

**Parameters:**
- `id` (path) - User UUID

**Request Body:**
```json
{
  "email": "newemail@example.com"
}
```

**Response:**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "username": "RhythmMaster",
    "email": "newemail@example.com"
  }
}
```

**Status Codes:**
- 200: Success
- 400: No fields to update
- 401: Unauthorized
- 403: Forbidden (trying to update another user's profile)
- 404: User not found
- 500: Internal server error

**Notes:**
- Currently only email can be updated
- Username is not editable for data integrity
- User must be authenticated as the profile owner

## Error Responses

All endpoints return errors in the following format:

```json
{
  "error": "Error message description"
}
```

**Common Error Codes:**
- 401: Authentication required or invalid token
- 403: Forbidden action
- 404: Resource not found
- 500: Internal server error

## Authentication

### Getting a Token

Login to get a JWT token:

```
POST /api/auth/login
Content-Type: application/json

{
  "username": "RhythmMaster"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "username": "RhythmMaster",
    "email": "rhythmmaster@test.com"
  }
}
```

### Using the Token

Include the token in the Authorization header for all API requests:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Token Expiration

Tokens expire after 7 days. The client should handle 401 responses by redirecting to login.

## Example Usage

### Fetching Profile Data (JavaScript)

```javascript
const userId = 'user-uuid'
const token = localStorage.getItem('auth_token')

async function fetchProfile() {
  try {
    const response = await fetch(`http://localhost:3002/api/users/${userId}/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (!response.ok) {
      throw new Error('Failed to fetch profile')
    }

    const data = await response.json()
    console.log('Profile:', data)
    return data
  } catch (error) {
    console.error('Error:', error)
  }
}
```

### Fetching Multiple Endpoints in Parallel

```javascript
async function fetchAllProfileData(userId, token) {
  const [profile, favorites, genres, games] = await Promise.all([
    fetch(`http://localhost:3002/api/users/${userId}/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json()),
    fetch(`http://localhost:3002/api/users/${userId}/favorites`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json()),
    fetch(`http://localhost:3002/api/users/${userId}/genres`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json()),
    fetch(`http://localhost:3002/api/users/${userId}/recent-games?limit=5`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(r => r.json())
  ])

  return { profile, favorites, genres, games }
}
```

### Updating Profile

```javascript
async function updateEmail(userId, newEmail, token) {
  const response = await fetch(`http://localhost:3002/api/users/${userId}/profile`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email: newEmail })
  })

  if (!response.ok) {
    throw new Error('Failed to update profile')
  }

  return await response.json()
}
```

## Database Schema

The API queries the following database tables:

- `users` - User accounts
- `user_coins` - Coin balances
- `user_stats` - Gameplay statistics
- `user_favorite_playlists` - Favorite playlists
- `user_favorite_songs` - Favorite songs (if music schema applied)
- `user_favorite_artists` - Favorite artists (if music schema applied)
- `user_genres` - Genre preferences
- `game_sessions` - Individual game sessions
- `user_playlist_listens` - Playlist listening history
- `user_song_stats` - Song play statistics (if music schema applied)
- `playlists` - Playlist metadata
- `songs` - Song metadata (if music schema applied)
- `artists` - Artist metadata (if music schema applied)
- `genres` - Genre metadata

## Performance Considerations

1. **Parallel Requests**: Fetch multiple endpoints in parallel using Promise.all()
2. **Caching**: Consider caching profile data on the client side
3. **Pagination**: Use the limit parameter for large datasets
4. **Database Indexes**: All foreign keys are indexed for fast lookups
5. **Connection Pooling**: The API uses PostgreSQL connection pooling (max 20 connections)

## Rate Limiting

Currently, there is no rate limiting implemented. This should be added in production using middleware like `express-rate-limit`.

## CORS

The API accepts requests from:
- http://localhost:5173 (Vite dev server)
- http://localhost:3001
- *.vercel.app (Vercel deployments)

Credentials are enabled for cookie-based authentication (future enhancement).

## Next Steps

1. **Add Redis Caching**: Cache frequently accessed data (profiles, leaderboards)
2. **Add Pagination**: Implement cursor-based pagination for large lists
3. **Add Filtering**: Allow filtering favorites by type, date range
4. **Add Sorting**: Allow custom sorting of lists
5. **Real-time Updates**: WebSocket support for live stat updates
6. **Profile Pictures**: Upload and manage user avatars
7. **Privacy Settings**: Control visibility of profile data
8. **Activity Feed**: Recent user activity across the platform
