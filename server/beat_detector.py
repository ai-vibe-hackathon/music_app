#!/usr/bin/env python3
"""
Beat detection using madmom library for rhythm game note generation.
This script analyzes audio files and outputs beat timestamps with lane assignments.
"""

import sys
import json
import tempfile
import subprocess
from pathlib import Path

try:
    from madmom.features.beats import DBNBeatTrackingProcessor, RNNBeatProcessor
    from madmom.audio.signal import SignalProcessor, FramedSignalProcessor
    from madmom.audio.spectrogram import (
        FilteredSpectrogramProcessor,
        LogarithmicSpectrogramProcessor,
        SpectrogramDifferenceProcessor
    )
    import numpy as np
except ImportError as e:
    print(json.dumps({
        'error': f'Failed to import madmom: {str(e)}',
        'success': False
    }), file=sys.stderr)
    sys.exit(1)


def detect_beats(audio_url, difficulty='medium'):
    """
    Detect beats in an audio file and generate rhythm game notes.

    Args:
        audio_url: URL or path to audio file
        difficulty: Game difficulty level (easy, medium, hard)

    Returns:
        Dictionary with beat timestamps and note information
    """
    try:
        # Create temporary file for audio
        with tempfile.NamedTemporaryFile(suffix='.audio', delete=False) as temp_audio:
            temp_path = temp_audio.name

        # Download audio using yt-dlp if it's a URL
        if audio_url.startswith('http'):
            # Extract audio stream URL using yt-dlp
            result = subprocess.run(
                ['yt-dlp', '-f', 'bestaudio', '-g', audio_url],
                capture_output=True,
                text=True,
                timeout=30
            )

            if result.returncode != 0:
                return {
                    'error': f'Failed to extract audio URL: {result.stderr}',
                    'success': False
                }

            stream_url = result.stdout.strip()

            # Download the audio stream
            result = subprocess.run(
                ['curl', '-L', '-o', temp_path, stream_url],
                capture_output=True,
                timeout=120
            )

            if result.returncode != 0:
                return {
                    'error': f'Failed to download audio: {result.stderr.decode()}',
                    'success': False
                }
        else:
            # Copy local file
            import shutil
            shutil.copy(audio_url, temp_path)

        # Initialize beat tracking processor
        # Using DBNBeatTrackingProcessor which is state-of-the-art for beat tracking
        proc = DBNBeatTrackingProcessor(fps=100)

        # Also use RNN beat processor for onset detection
        act = RNNBeatProcessor()(temp_path)

        # Detect beats
        beats = proc(act)

        # Clean up temp file
        Path(temp_path).unlink(missing_ok=True)

        if len(beats) == 0:
            return {
                'error': 'No beats detected in audio',
                'success': False
            }

        # Generate notes based on detected beats and difficulty
        notes = generate_notes_from_beats(beats, difficulty)

        return {
            'success': True,
            'notes': notes,
            'beat_count': len(beats),
            'note_count': len(notes)
        }

    except subprocess.TimeoutExpired:
        return {
            'error': 'Audio processing timed out',
            'success': False
        }
    except Exception as e:
        return {
            'error': f'Beat detection failed: {str(e)}',
            'success': False
        }


def generate_notes_from_beats(beats, difficulty='medium'):
    """
    Convert beat timestamps into rhythm game notes with lane assignments.

    Args:
        beats: Array of beat timestamps in seconds
        difficulty: Game difficulty (easy, medium, hard)

    Returns:
        List of note dictionaries with timestamp, lane, and type
    """
    notes = []

    # Define note types in priority order
    note_types = ['drum', 'bass', 'guitar', 'vocal']
    lanes = [0, 1, 2, 3]  # 4 lanes for DFJK keys

    # Difficulty settings
    if difficulty == 'easy':
        # Use every 2nd beat (slower)
        beat_skip = 2
        max_simultaneous = 1  # Only single notes
    elif difficulty == 'hard':
        # Use all beats plus add some extra notes on strong beats
        beat_skip = 1
        max_simultaneous = 2  # Allow chords
    else:  # medium
        beat_skip = 1
        max_simultaneous = 1

    # Track last used lane to avoid repetition
    last_lane = -1
    type_index = 0

    for i, beat_time in enumerate(beats):
        # Skip beats based on difficulty
        if i % beat_skip != 0:
            continue

        # Determine number of simultaneous notes
        num_notes = 1
        if difficulty == 'hard' and i % 4 == 0:  # Strong beats
            num_notes = min(2, max_simultaneous)

        # Generate notes for this beat
        beat_notes = []
        used_lanes = []

        for n in range(num_notes):
            # Select lane (avoid repetition)
            available_lanes = [l for l in lanes if l != last_lane and l not in used_lanes]
            if not available_lanes:
                available_lanes = lanes

            lane = available_lanes[np.random.randint(len(available_lanes))]
            used_lanes.append(lane)
            last_lane = lane

            # Assign note type in cycle
            note_type = note_types[type_index % len(note_types)]
            type_index += 1

            beat_notes.append({
                'timestamp': float(beat_time),
                'time': float(beat_time),
                'lane': int(lane),
                'type': note_type
            })

        notes.extend(beat_notes)

    return notes


def main():
    """Main entry point for command-line usage."""
    if len(sys.argv) < 2:
        print(json.dumps({
            'error': 'Usage: beat_detector.py <audio_url> [difficulty]',
            'success': False
        }))
        sys.exit(1)

    audio_url = sys.argv[1]
    difficulty = sys.argv[2] if len(sys.argv) > 2 else 'medium'

    # Validate difficulty
    if difficulty not in ['easy', 'medium', 'hard']:
        print(json.dumps({
            'error': f'Invalid difficulty: {difficulty}. Must be easy, medium, or hard.',
            'success': False
        }))
        sys.exit(1)

    # Detect beats
    result = detect_beats(audio_url, difficulty)

    # Output result as JSON
    print(json.dumps(result, indent=2))

    # Exit with appropriate code
    sys.exit(0 if result.get('success') else 1)


if __name__ == '__main__':
    main()
