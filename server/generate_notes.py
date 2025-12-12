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

    # Track lane distribution to enforce balance
    lane_counts = [0, 0, 0]
    last_lane = None
    pattern_counter = 0

    for i, timestamp in enumerate(all_timestamps):
        # Convert timestamp to frame number
        frame_idx = int(timestamp * 100)  # 100 fps

        if frame_idx >= len(spec):
            continue

        # Analyze frequency content at this timestamp
        frame = spec[frame_idx]

        # Split into frequency bands
        low = np.mean(frame[:len(frame)//3])
        mid = np.mean(frame[len(frame)//3:2*len(frame)//3])
        high = np.mean(frame[2*len(frame)//3:])

        # Normalize frequencies to get weights
        total = low + mid + high
        if total > 0:
            low_weight = low / total
            mid_weight = mid / total
            high_weight = high / total
        else:
            low_weight = mid_weight = high_weight = 0.33

        # Calculate lane preferences with balancing
        total_notes = sum(lane_counts)
        if total_notes > 0:
            # Add balancing factor - prefer underused lanes
            target_per_lane = total_notes / 3.0
            balance_weights = [
                max(0, target_per_lane - lane_counts[0]) / (target_per_lane + 1),
                max(0, target_per_lane - lane_counts[1]) / (target_per_lane + 1),
                max(0, target_per_lane - lane_counts[2]) / (target_per_lane + 1)
            ]
        else:
            balance_weights = [1.0, 1.0, 1.0]

        # Combine frequency analysis with balancing
        # Use 60% frequency preference, 40% balancing
        lane_scores = [
            low_weight * 0.6 + balance_weights[0] * 0.4,
            mid_weight * 0.6 + balance_weights[1] * 0.4,
            high_weight * 0.6 + balance_weights[2] * 0.4
        ]

        # Add variety: avoid same lane 3+ times in a row
        if last_lane is not None and pattern_counter >= 2:
            lane_scores[last_lane] *= 0.3  # Strongly discourage same lane

        # Choose lane based on weighted scores
        lane = int(np.argmax(lane_scores))

        # Update tracking
        if lane == last_lane:
            pattern_counter += 1
        else:
            pattern_counter = 0
        last_lane = lane
        lane_counts[lane] += 1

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
