# YouTube Audio Installation & Caching Implementation

## Current Status

The NPM registry is currently experiencing outages (503 errors), preventing package installation.

##Issue Identified

The black screen you're seeing is caused by:
1. You selected a song in the rhythm game
2. The game tried to load YouTube audio
3. The backend's mock audio stream failed with `ERR_CONTENT_LENGTH_MISMATCH`
4. Without valid audio, the game remains on a black screen

## Solutions Implemented

### 1. Database Caching Table ✅
Created migration `004_create_game_cache.sql` that stores:
- YouTube URL + game type + difficulty as unique key
- Extracted audio URL/data
- Generated game notes (for rhythm game)
- Cache metadata (last accessed, access count)

### 2. Quick Fix (Immediate)
**Refresh your browser** to go back to song selection. The page isn't broken - you just need to select a different song or wait for YouTube audio to work.

## Next Steps (When NPM Registry is Online)

Install one of these packages:

### Option A: ytdl-core (Pure JavaScript, No Python)
```bash
cd /Users/leonwan/Downloads/opheleon/server
npm install @distube/ytdl-core
```

### Option B: youtube-dl-exec (Requires Python 3.9+)
```bash
cd /Users/leonwan/Downloads/opheleon/server
YOUTUBE_DL_SKIP_PYTHON_CHECK=1 npm install youtube-dl-exec
```

## Implementation Plan

Once packages are installed, the server will:

1. **On first song play:**
   - Extract audio from YouTube URL
   - Generate rhythm game notes based on audio analysis
   - Save both to `game_cache` table
   - Stream audio to frontend

2. **On subsequent plays:**
   - Check `game_cache` for existing entry
   - Return cached audio URL and notes immediately
   - Update `last_accessed_at` and `access_count`

3. **Cache Benefits:**
   - Instant loading for popular songs
   - Reduced YouTube API calls
   - Consistent game experience

## Files Modified

- ✅ `/server/migrations/004_create_game_cache.sql` - Database schema
- 📝 `/server/routes/youtube.js` - Will add caching logic
- 📝 This README for reference

## Temporary Workaround

The server is currently running with mock data. To test the game:
1. Refresh the page to return to song selection
2. The UI and game mechanics work, but audio streaming needs the YouTube package

---

**Note:** Keep this file for reference when NPM registry is back online.
