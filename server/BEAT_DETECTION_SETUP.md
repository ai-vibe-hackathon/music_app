# AI Beat Detection Setup

## Overview

The rhythm game now supports professional-grade beat detection using the `madmom` Python library. The system will:
1. **First attempt**: Use AI beat detection with madmom for accurate, music-aware note generation
2. **Fallback**: Use algorithmic generation if madmom is unavailable or fails

## Backend Integration

The beat detection has been integrated into `server/routes/youtube-real.js` at the `/generate-notes` endpoint.

### Flow:
```
Request for notes → Try madmom beat detector → Success? Use AI-generated notes
                                           ↓
                                       Failure? Fall back to algorithmic notes
```

## Installing madmom (Required for AI Beat Detection)

### Dependencies
```bash
pip3 install Cython numpy scipy mido
pip3 install madmom
```

### Verify Installation
```bash
python3 -c "import madmom; print('madmom version:', madmom.__version__)"
```

## Beat Detector Script

Location: `server/beat_detector.py`

### Usage
```bash
python3 server/beat_detector.py <youtube_url> [difficulty]
```

### Example
```bash
python3 server/beat_detector.py "https://www.youtube.com/watch?v=dQw4w9WgXcQ" medium
```

### Parameters
- `youtube_url`: YouTube video URL or local audio file path
- `difficulty`: `easy`, `medium`, or `hard` (default: `medium`)

### Output Format
```json
{
  "success": true,
  "notes": [
    {
      "timestamp": 2.15,
      "time": 2.15,
      "lane": 0,
      "type": "drum"
    },
    ...
  ],
  "beat_count": 145,
  "note_count": 145
}
```

## How It Works

### AI Beat Detection (madmom)
1. **RNNBeatProcessor**: Uses a Recurrent Neural Network to detect musical onsets
2. **DBNBeatTrackingProcessor**: Uses a Dynamic Bayesian Network to track beats accurately
3. **Note Generation**: Maps detected beats to game notes based on difficulty

### Difficulty Settings
- **Easy**: Uses every 2nd beat, single notes only
- **Medium**: Uses all beats, single notes
- **Hard**: Uses all beats, allows 2-note chords on strong beats

### Features
- Smart lane assignment (avoids repetition)
- Note type cycling (drum → bass → guitar → vocal)
- Automatic fallback to algorithmic generation if AI fails

## Troubleshooting

### "No module named 'madmom'"
Install madmom using pip3:
```bash
pip3 install madmom
```

### "No module named 'Cython'"
Install Cython first:
```bash
pip3 install Cython
pip3 install madmom
```

### AI detection always fails
Check the logs in your backend console. Common issues:
- Missing Python dependencies
- yt-dlp not found (needed for YouTube URL processing)
- Audio download timeout (increases processing time)

The system will automatically fall back to algorithmic generation in these cases.

## Benefits of AI Beat Detection

1. **Music-aware**: Actually analyzes the audio instead of using fixed intervals
2. **Better sync**: Notes match actual rhythm and beats in the song
3. **Immersive gameplay**: Players feel more connected to the music
4. **Professional grade**: Uses state-of-the-art MIR (Music Information Retrieval) algorithms

## Algorithmic Fallback

If madmom is not available, the system uses a simple time-based algorithm:
- Easy: 0.75 notes/second
- Medium: 1.5 notes/second
- Hard: 3 notes/second

Notes are still varied in lane and type, but don't sync with actual musical beats.
