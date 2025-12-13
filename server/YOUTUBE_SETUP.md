# YouTube Audio Streaming Setup Guide

## Current Status

The server is currently using **mock YouTube routes** (`routes/youtube-mock.js`) which serve a local test audio file for development purposes.

To enable **real YouTube functionality**, you need to install `youtube-dl-exec` package.

## Installation Steps

### Option 1: NPM Package (Recommended)

Once NPM registry is available, run:

```bash
cd /Users/leonwan/Downloads/opheleon/server
YOUTUBE_DL_SKIP_PYTHON_CHECK=1 npm install youtube-dl-exec --save
```

### Option 2: System Binary with Custom Wrapper

If NPM continues to have issues, you can install yt-dlp system-wide and create a wrapper:

1. **Install yt-dlp via Homebrew** (requires fixing permissions first):
   ```bash
   # Fix Homebrew permissions
   sudo chown -R leonwan /opt/homebrew

   # Install yt-dlp
   brew install yt-dlp
   ```

2. **Create a Node.js wrapper** for yt-dlp in `server/utils/youtube-wrapper.js`:
   ```javascript
   import { exec } from 'child_process'
   import { promisify } from 'util'

   const execAsync = promisify(exec)

   export async function getVideoInfo(url) {
     const { stdout } = await execAsync(
       `yt-dlp --dump-json --no-playlist "${url}"`
     )
     return JSON.parse(stdout)
   }

   export async function getAudioUrl(url) {
     const { stdout } = await execAsync(
       `yt-dlp -f 'ba' -g --no-playlist "${url}"`
     )
     return stdout.trim()
   }
   ```

3. **Update `routes/youtube.js`** to use the wrapper instead of youtube-dl-exec.

## Switching to Real YouTube Routes

Once youtube-dl-exec is installed, update `server.js`:

**Change line 11 from:**
```javascript
import youtubeRoutes from './routes/youtube-mock.js'
```

**To:**
```javascript
import youtubeRoutes from './routes/youtube.js'
```

Then restart the server:
```bash
lsof -ti:3002 | xargs kill -9
node server.js
```

## Testing Real YouTube Integration

1. Navigate to `/game/rhythm-game` in your app
2. Enter a YouTube URL (e.g., `https://www.youtube.com/watch?v=dQw4w9WgXcQ`)
3. Select difficulty and start the game
4. The server should:
   - Fetch video metadata
   - Extract audio stream URL
   - Generate notes based on AI analysis
   - Stream audio to the player

## Current Mock Implementation

The mock routes (`routes/youtube-mock.js`) currently:
- ✅ Serve a 30-second test audio file directly (no redirect)
- ✅ Generate random notes based on difficulty
- ✅ Return mock video metadata
- ❌ Don't fetch real YouTube videos
- ❌ Don't perform audio analysis for note generation

## Real Implementation Features

The real routes (`routes/youtube.js`) will:
- ✅ Fetch actual YouTube videos using youtube-dl-exec
- ✅ Extract real video metadata (title, duration, thumbnail)
- ✅ Stream audio directly from YouTube
- ✅ Generate AI-powered notes based on actual audio analysis
- ✅ Support any YouTube video URL

## Troubleshooting

### Error: "Cannot find module 'youtube-dl-exec'"

**Solution:** The package isn't installed yet. Run the installation command above.

### Error: "503 Service Unavailable"

**Solution:** NPM registry is temporarily down. Try again later or use Option 2.

### Audio plays but notes aren't accurate

**Solution:** This means you're still using mock routes. Verify that `server.js` imports from `./routes/youtube.js`.

### Homebrew permission errors

**Solution:** Run:
```bash
sudo chown -R leonwan /opt/homebrew
chmod u+w /opt/homebrew
```

## What Changed in This Session

### Fixed Audio Playback Issue

**Problem:** Audio element was getting `networkState: 3, readyState: 0` error because the mock route was using `res.redirect()` which HTML5 audio elements don't handle well.

**Solution:** Updated `/Users/leonwan/Downloads/opheleon/server/routes/youtube-mock.js` to serve the file directly using `res.sendFile()` with proper headers:

```javascript
router.get('/audio', async (req, res) => {
  const audioPath = path.join(__dirname, '..', 'public', 'test-audio.mp3')

  res.setHeader('Content-Type', 'audio/mpeg')
  res.setHeader('Accept-Ranges', 'bytes')
  res.setHeader('Access-Control-Allow-Origin', '*')

  res.sendFile(audioPath, (err) => {
    if (err) {
      console.error('Error sending audio file:', err)
      res.status(500).json({ error: 'Failed to load audio file' })
    }
  })
})
```

This should now work correctly with the rhythm game. Try selecting a song and it should play the test audio file without errors.
