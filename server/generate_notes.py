#!/usr/bin/env python3
"""
Generate rhythm game notes from audio using Madmom beat tracking
"""
import sys
import json
import madmom
import numpy as np

def generate_notes(audio_file, difficulty='medium'):
    """
    Generate note patterns for rhythm game using beat tracking and onset detection

    Args:
        audio_file: Path to audio file
        difficulty: 'easy', 'medium', or 'hard'

    Returns:
        List of note objects with timestamp and lane
    """

    # Initialize beat tracker with DBN (Dynamic Bayesian Network)
    beat_processor = madmom.features.beats.DBNBeatTrackingProcessor(fps=100)
    beat_activations = madmom.features.beats.RNNBeatProcessor()(audio_file)
    beats = beat_processor(beat_activations)

    # Initialize onset detector for more precise note placement
    onset_processor = madmom.features.onsets.OnsetPeakPickingProcessor(
        threshold=0.5,
        fps=100
    )
    onset_activations = madmom.features.onsets.RNNOnsetProcessor()(audio_file)
    onsets = onset_processor(onset_activations)

    # Combine beats and onsets
    all_timestamps = np.unique(np.concatenate([beats, onsets]))
    all_timestamps.sort()

    # Filter based on difficulty
    if difficulty == 'easy':
        # Only use main beats (every other beat)
        all_timestamps = beats[::2]
    elif difficulty == 'medium':
        # Use all beats
        all_timestamps = beats
    else:  # hard
        # Use beats + onsets (most notes)
        pass

    # Load audio to analyze frequency content for lane assignment
    spec_processor = madmom.audio.spectrogram.SpectrogramProcessor()
    spec = spec_processor(audio_file)

    notes = []
    num_lanes = 3  # Q, W, E lanes (0, 1, 2)

    for i, timestamp in enumerate(all_timestamps):
        # Convert timestamp to frame number
        frame_idx = int(timestamp * 100)  # 100 fps

        if frame_idx >= len(spec):
            continue

        # Analyze frequency content at this timestamp
        frame = spec[frame_idx]

        # Split into frequency bands for lane assignment
        # Low frequencies (bass) -> lane 0
        # Mid frequencies -> lane 1
        # High frequencies -> lane 2
        low = np.mean(frame[:len(frame)//3])
        mid = np.mean(frame[len(frame)//3:2*len(frame)//3])
        high = np.mean(frame[2*len(frame)//3:])

        # Assign lane based on dominant frequency
        if low > mid and low > high:
            lane = 0
        elif high > mid:
            lane = 2
        else:
            lane = 1

        notes.append({
            'timestamp': float(timestamp),
            'lane': int(lane)
        })

    return notes

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(json.dumps({'error': 'No audio file provided'}))
        sys.exit(1)

    audio_file = sys.argv[1]
    difficulty = sys.argv[2] if len(sys.argv) > 2 else 'medium'

    try:
        notes = generate_notes(audio_file, difficulty)
        print(json.dumps({
            'success': True,
            'notes': notes,
            'count': len(notes)
        }))
    except Exception as e:
        print(json.dumps({
            'success': False,
            'error': str(e)
        }))
        sys.exit(1)
