# Opheleon - Music Rhythm Game

A web-based music player with a Guitar Hero-style rhythm game, featuring YouTube audio extraction.

## Features

- 🎵 Audio player with play, pause, and stop controls
- 📊 Real-time circular equalizer visualization
- 🎮 Guitar Hero-style rhythm game (Q, W, O, P keys)
- 📺 YouTube audio extraction
- 📁 Local file upload support

## Setup Instructions

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Install Backend Dependencies (for YouTube support)

```bash
cd server
npm install
cd ..
```

### 3. Start the Backend Server (Terminal 1)

```bash
cd server
npm start
```

The server will run on `http://localhost:3002`

### 4. Start the Frontend (Terminal 2)

```bash
npm run dev
```

The app will run on `http://localhost:5173` (or `http://localhost:3001` if using Docker)

## Using YouTube Audio

1. Copy any YouTube video URL
2. Paste it in the "Paste YouTube URL here..." input field
3. Click "Load" or press Enter
4. The audio will be extracted and ready to play!

**Supported YouTube URL formats:**
- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`

## Alternative: Using Docker

### Build and Run with Docker

```bash
docker-compose up --build
```

Access the app at `http://localhost:3001`

**Note:** You'll still need to run the backend server separately for YouTube support:

```bash
cd server
npm install
npm start
```

## How to Play

1. Load audio (YouTube URL or upload file)
2. Click Play
3. Watch notes fall down in 4 lanes
4. Press Q, W, O, or P when notes reach the green line
5. Score points for accurate hits!

## Game Controls

- **Q** - Left lane
- **W** - Middle-left lane
- **O** - Middle-right lane
- **P** - Right lane

## Troubleshooting

### YouTube not working?
- Make sure the backend server is running on port 3002
- Check that CORS is enabled (already configured)
- Some videos may be age-restricted or region-locked

### Audio not playing?
- Check browser console for errors
- Ensure you're using a modern browser (Chrome, Firefox, Safari, Edge)
- Try a different audio source

## Tech Stack

- **Frontend:** React, Vite, Canvas API, Web Audio API
- **Backend:** Node.js, Express, ytdl-core
- **Deployment:** Docker, Docker Compose

## Development

```bash
# Frontend dev server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## License

MIT
