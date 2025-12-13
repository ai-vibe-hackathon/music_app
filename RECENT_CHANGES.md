# Recent Changes Summary

## 1. Jump Rhythm Game - Added SongSelection Menu

### Files Modified:

#### `/src/components/JumpGame.jsx`
**Changes:**
- Added import for SongSelection component
- Removed manual YouTube URL input and difficulty selector
- Added state variables for loading feedback
- Replaced `fetchSong()` with `handleSongSelect(song)` that receives song from menu

**Before:**
```javascript
// User had to manually enter YouTube URL and select difficulty
<input
  type="text"
  value={youtubeUrl}
  onChange={(e) => setYoutubeUrl(e.target.value)}
  placeholder="https://www.youtube.com/watch?v=..."
/>
<select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
  <option value="easy">Easy</option>
  <option value="medium">Medium</option>
  <option value="hard">Hard</option>
</select>
<button onClick={fetchSong}>Start Game</button>
```

**After:**
```javascript
// Now shows song selection menu like other games
{showSongSelection && (
  <SongSelection
    onSongSelect={handleSongSelect}
    isLoading={isLoadingSong}
    loadingProgress={loadingProgress}
  />
)}
```

**New handleSongSelect function:**
```javascript
const handleSongSelect = async (song) => {
  setIsLoadingSong(true)
  setLoadingProgress('Loading song...')
  setYoutubeUrl(song.youtubeUrl)

  try {
    setLoadingProgress('Generating rhythm blocks...')
    // Uses medium difficulty by default
    const notesResponse = await fetch(
      `${BACKEND_URL}/generate-notes?url=${encodeURIComponent(song.youtubeUrl)}&difficulty=medium`
    )

    const notesData = await notesResponse.json()

    // Convert notes to blocks for 2-lane game
    const generatedBlocks = notesData.notes
      .map(note => ({
        lane: note.lane % 2, // Map to 2 lanes
        y: -note.timestamp * 100,
        timestamp: note.timestamp,
        hit: false
      }))
      .sort((a, b) => b.y - a.y)

    gameStateRef.current.blocks = generatedBlocks
    setBlocks(generatedBlocks)

    setLoadingProgress('Loading audio...')
    const audioUrl = `${BACKEND_URL}/audio?url=${encodeURIComponent(song.youtubeUrl)}`
    setAudioFile(audioUrl)

    setShowSongSelection(false)
    setLoadingProgress('')
    startCountdown()
  } catch (error) {
    console.error('Error fetching song:', error)
    alert('Failed to load song. Please try again.')
    setLoadingProgress('')
  } finally {
    setIsLoadingSong(false)
  }
}
```

#### `/src/App.jsx`
**Changes:**
- Added import for JumpGame component
- Added route for jump-game

**What was added:**
```javascript
// Import at top
import JumpGame from './components/JumpGame'

// Route in renderContent()
if (currentPath.startsWith('/game/jump-game') || currentGame === 'jump-game') {
  return <JumpGame onBack={handleBackToGames} />
}
```

---

## 2. Server Configuration Fix

### File Modified: `/server/server.js`

**The Issue:**
- Server was trying to use real database routes (`playlists.js`)
- PostgreSQL database is not running
- This caused "Failed to fetch playlists" errors

**The Fix:**
Changed line 8 from:
```javascript
import playlistsRoutes from './routes/playlists.js'
```

To:
```javascript
import playlistsRoutes from './routes/playlists-mock.js'
```

**Why this fixes the error:**
- Mock routes return hardcoded data without needing database
- Real routes require PostgreSQL connection on port 5433
- Frontend can now load playlists successfully

---

## 3. How Everything Works Now

### Jump Rhythm Game Flow:
1. User clicks "Jump Rhythm" card on Games page
2. Game loads and shows SongSelection menu (same as other games)
3. User picks a song from the curated list
4. Game shows loading progress:
   - "Loading song..."
   - "Generating rhythm blocks..."
   - "Loading audio..."
5. Countdown starts (3, 2, 1, GO!)
6. Game begins with blocks appearing in rhythm

### Key Features:
- **2-lane system**: Left and Right arrows (or A/D keys)
- **Portrait canvas**: 400x700 pixels
- **Rhythm-based**: Blocks generated from song's beat
- **Scoring**: Points for hitting blocks, combo multiplier
- **Game over conditions**:
  - Pressing wrong key (wrong lane)
  - Missing a block
- **High score**: Saved to localStorage

### Favorites System:
- **Current state**: Uses localStorage (client-side only)
- **Why**: Database not running
- **How to enable database**:
  1. Start Docker: `colima start`
  2. Start PostgreSQL: `docker-compose up -d`
  3. Change server.js line 8 back to `playlists.js`
  4. Restart server

---

## Summary of All Changes

### New Files Created:
1. `/src/components/JumpGame.jsx` - Complete game component
2. `/src/components/JumpGame.scss` - Game styling (following `jump-game__` naming convention)

### Files Modified:
1. `/src/App.jsx` - Added JumpGame import and route
2. `/src/pages/Games.jsx` - Added Jump Rhythm game card
3. `/server/server.js` - Switched to mock playlists routes
4. `/src/components/JumpGame.jsx` - Added SongSelection menu (removed manual input)

### What Works:
✅ Jump Rhythm game fully integrated
✅ SongSelection menu on all games
✅ Playlists page loads successfully
✅ Favorites (localStorage-based)
✅ All existing games still work

### What Needs Database (Currently Disabled):
❌ Database-backed favorites sync
❌ User data persistence across devices
❌ Real playlist data from PostgreSQL

---

## Quick Reference

### To test Jump Rhythm game:
1. Navigate to http://localhost:5173/games
2. Click "Jump Rhythm" card (🎯 icon)
3. Select a song from the menu
4. Use Arrow Keys or A/D to jump between lanes
5. Hit blocks in rhythm with the music

### File naming convention (established earlier):
- All CSS classes use format: `{fileName}__{elementName}`
- Example: `jump-game__container`, `jump-game__canvas`, `jump-game__title`
- See `/CSS_NAMING_CONVENTION.md` for full guide
