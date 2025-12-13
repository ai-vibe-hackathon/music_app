# Opheleon Mashup Feature

## Overview

The Mashup feature allows users to combine vocals from one song with instrumentals from another, creating unique mashup tracks. The system uses AI-powered audio analysis and stem separation to intelligently match compatible songs and generate high-quality mashups.

## Architecture

### Components

1. **Frontend (React)**
   - `MashupCreator.jsx` - Multi-step UI for creating mashups
   - `MashupCreator.scss` - Cyberpunk/rock concert styling

2. **Backend (Node.js/Express)**
   - `routes/mashup.js` - API endpoints for mashup operations
   - Database integration for storing mashup metadata

3. **Audio Service (Python/Flask)**
   - `audio-service/app.py` - Microservice for audio processing
   - BPM and key detection using Librosa
   - Stem separation using Meta's Demucs
   - Mashup generation using Pydub

4. **Database (PostgreSQL)**
   - `migrations/004_create_mashup_tables.sql` - Schema for mashup feature
   - Tables: `mashups`, `song_stems`, `mashup_likes`
   - Added columns to `songs` table for analysis data

## Features

### 1. Audio Analysis
- **BPM Detection**: Automatically detects beats per minute
- **Key Detection**: Identifies musical key (C, Am, D#m, etc.)
- **Energy Analysis**: Measures track energy/intensity
- **Tempo Classification**: slow, medium, fast, very_fast

### 2. Song Matching
- **Compatibility Algorithm**: Scores songs based on:
  - BPM similarity (within configurable tolerance)
  - Musical key matching
  - Compatibility score (100 = perfect match)
- **Smart Filtering**: Only shows songs with generated stems

### 3. Stem Separation
- Uses **Demucs** (Meta AI's state-of-the-art model)
- Separates audio into:
  - Vocals
  - Bass
  - Drums
  - Other instruments
  - Instrumental (combined bass + drums + other)

### 4. Mashup Generation
- Combines vocals from one track with instrumentals from another
- Optional BPM adjustment (time stretching)
- Automatic duration matching
- High-quality MP3 export (192kbps)

## Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.10+
- PostgreSQL 14+
- FFmpeg (for audio processing)

### 1. Database Migration

```bash
cd server
psql -U your_username -d opheleon_dev -f migrations/004_create_mashup_tables.sql
```

### 2. Install Python Audio Service

```bash
cd audio-service

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Install Node.js Dependencies

```bash
cd server
npm install form-data node-fetch
```

### 4. Environment Variables

Add to `server/.env`:
```env
AUDIO_SERVICE_URL=http://localhost:5001
```

Add to `audio-service/.env` (optional):
```env
PORT=5001
UPLOAD_FOLDER=/tmp/opheleon/uploads
STEMS_FOLDER=/tmp/opheleon/stems
MASHUP_FOLDER=/tmp/opheleon/mashups
```

### 5. Start Services

Terminal 1 - Audio Service:
```bash
cd audio-service
source venv/bin/activate
python app.py
```

Terminal 2 - Node.js Backend:
```bash
cd server
node server.js
```

Terminal 3 - React Frontend:
```bash
npm run dev
```

### 6. Update server.js

Add mashup routes to `server/server.js`:

```javascript
import mashupRoutes from './routes/mashup.js'

// ... other routes ...
app.use('/api/mashup', mashupRoutes)
```

## API Endpoints

### Analysis
- `POST /api/mashup/analyze/:songId` - Analyze song for BPM/key
- `POST /api/mashup/separate/:songId` - Separate song into stems

### Matching
- `GET /api/mashup/compatible/:songId?bpmTolerance=5&limit=10` - Find compatible songs

### Mashup Operations
- `POST /api/mashup/create` - Create new mashup
- `GET /api/mashup` - Get all mashups
- `GET /api/mashup/:id` - Get specific mashup
- `POST /api/mashup/:id/like` - Like a mashup
- `DELETE /api/mashup/:id/like` - Unlike a mashup

## Usage Flow

1. **Prepare Songs**
   - Songs must be analyzed first: `POST /api/mashup/analyze/:songId`
   - Generate stems: `POST /api/mashup/separate/:songId`

2. **Create Mashup**
   - User selects first song
   - System finds compatible songs based on BPM/key
   - User selects second song
   - User chooses which provides vocals vs instrumentals
   - System generates mashup

3. **Enjoy Result**
   - Mashup is saved to database
   - Audio file stored in MASHUP_FOLDER
   - Can be played, liked, and shared

## Database Schema

### songs table (additions)
```sql
bpm DECIMAL(6, 2)           -- Detected BPM
musical_key VARCHAR(10)      -- Musical key (e.g., 'C', 'Am')
energy DECIMAL(3, 2)         -- Energy level 0-1
tempo VARCHAR(20)            -- slow/medium/fast/very_fast
analyzed_at TIMESTAMP        -- When analysis was performed
stems_generated BOOLEAN      -- Whether stems exist
```

### mashups table
```sql
id                    -- Primary key
name                  -- Mashup name
description           -- Description
song1_id              -- First song
song2_id              -- Second song
vocal_source          -- 1 or 2 (which song provides vocals)
instrumental_source   -- 1 or 2 (which provides instrumentals)
audio_path            -- Path to generated audio file
status                -- pending/processing/completed/failed
duration              -- Duration in seconds
created_by            -- User who created it
```

### song_stems table
```sql
song_id               -- Reference to song
stem_type             -- vocals/bass/drums/other/instrumental
file_path             -- Path to stem file
file_size_bytes       -- File size
```

## Performance Considerations

### Stem Separation
- **Time**: ~30-60 seconds per song (CPU), ~10-20 seconds (GPU)
- **Storage**: ~50-100MB per song (all stems)
- **Recommendation**: Pre-process popular songs during off-peak hours

### Mashup Generation
- **Time**: ~5-10 seconds per mashup
- **Storage**: ~5-15MB per mashup
- **Recommendation**: Implement queue system for concurrent requests

## Optimization Tips

1. **Use GPU**: Set `device='cuda'` in app.py if GPU available (50-70% faster)
2. **Cache stems**: Don't regenerate stems for the same song
3. **Background processing**: Use job queue (e.g., Bull, BullMQ) for async processing
4. **CDN**: Serve generated mashups from CDN for better performance
5. **Batch analysis**: Analyze multiple songs in parallel

## AI Models Used

### Demucs (Meta AI)
- **Purpose**: Stem separation (vocals/bass/drums/other)
- **Model**: htdemucs (Hybrid Transformer Demucs)
- **Quality**: State-of-the-art separation quality
- **License**: MIT
- **Paper**: https://arxiv.org/abs/2111.03600

### Librosa
- **Purpose**: Audio analysis (BPM, key, features)
- **Quality**: Industry standard for MIR (Music Information Retrieval)
- **License**: ISC
- **Docs**: https://librosa.org/

## Future Enhancements

1. **Advanced BPM Adjustment**
   - Use Rubberband or Soundtouch for better time stretching
   - Preserve pitch while adjusting tempo

2. **Key Transposition**
   - Automatically transpose songs to matching keys
   - Better harmonic compatibility

3. **AI Mixing**
   - Automatic EQ and compression
   - Volume balancing
   - Crossfading and transitions

4. **Collaborative Filtering**
   - Recommend mashup combinations
   - Learn from successful mashups

5. **Real-time Preview**
   - Stream mashup preview before full generation
   - Quick quality check

## Troubleshooting

### Demucs installation issues
```bash
# If torch installation fails
pip install torch==2.0.1 --index-url https://download.pytorch.org/whl/cpu

# Then install demucs
pip install demucs
```

### FFmpeg not found
```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt-get install ffmpeg

# Windows
# Download from https://ffmpeg.org/download.html
```

### Out of memory errors
- Reduce batch size in Demucs: set `split=True, shifts=1`
- Use smaller audio service worker count in gunicorn
- Increase system swap space

## Docker Deployment (Optional)

```bash
cd audio-service
docker build -t opheleon-audio-service .
docker run -p 5001:5001 -v /tmp/opheleon:/tmp/opheleon opheleon-audio-service
```

## License

This feature uses open-source AI models:
- Demucs: MIT License
- Librosa: ISC License

## Credits

- **Demucs**: Alexandre Défossez (Meta AI)
- **Librosa**: Brian McFee and contributors
- **Essentia**: MTG-UPF Barcelona
