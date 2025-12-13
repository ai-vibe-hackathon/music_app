"""
Audio Processing Service for Opheleon
Handles:
1. Audio analysis (BPM, key detection)
2. Stem separation using Demucs
3. Mashup generation
"""

import os
import json
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS
import librosa
import numpy as np
from demucs.pretrained import get_model
from demucs.apply import apply_model
import torch
import torchaudio
from pathlib import Path
from pydub import AudioSegment

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = os.getenv('UPLOAD_FOLDER', '/tmp/opheleon/uploads')
STEMS_FOLDER = os.getenv('STEMS_FOLDER', '/tmp/opheleon/stems')
MASHUP_FOLDER = os.getenv('MASHUP_FOLDER', '/tmp/opheleon/mashups')

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(STEMS_FOLDER, exist_ok=True)
os.makedirs(MASHUP_FOLDER, exist_ok=True)

# Load Demucs model (lazy loading)
demucs_model = None

def get_demucs_model():
    global demucs_model
    if demucs_model is None:
        logger.info("Loading Demucs model...")
        demucs_model = get_model('htdemucs')
        logger.info("Demucs model loaded successfully")
    return demucs_model


def detect_key(y, sr):
    """
    Detect musical key using chroma features
    Returns key in format like 'C', 'Am', 'D#m'
    """
    try:
        # Compute chroma features
        chroma = librosa.feature.chroma_cqt(y=y, sr=sr)

        # Average chroma across time
        chroma_avg = np.mean(chroma, axis=1)

        # Find dominant pitch class
        key_idx = np.argmax(chroma_avg)

        # Map to key names
        keys_major = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
        keys_minor = ['Cm', 'C#m', 'Dm', 'D#m', 'Em', 'Fm', 'F#m', 'Gm', 'G#m', 'Am', 'A#m', 'Bm']

        # Simple major/minor detection based on chroma energy distribution
        # If 3rd and 6th scale degrees are prominent, likely minor
        minor_weight = chroma_avg[(key_idx + 3) % 12] + chroma_avg[(key_idx + 8) % 12]
        major_weight = chroma_avg[(key_idx + 4) % 12] + chroma_avg[(key_idx + 7) % 12]

        if minor_weight > major_weight:
            return keys_minor[key_idx]
        else:
            return keys_major[key_idx]
    except Exception as e:
        logger.error(f"Error detecting key: {e}")
        return None


@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'service': 'audio-processing'})


@app.route('/analyze', methods=['POST'])
def analyze_audio():
    """
    Analyze audio file to extract BPM, key, and other features
    Expected: POST with audio file
    Returns: JSON with analysis results
    """
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400

        audio_file = request.files['file']
        song_id = request.form.get('song_id')

        # Save uploaded file
        file_path = os.path.join(UPLOAD_FOLDER, f"{song_id}_original.mp3")
        audio_file.save(file_path)

        logger.info(f"Analyzing audio for song_id: {song_id}")

        # Load audio with librosa
        y, sr = librosa.load(file_path, sr=22050, mono=True)

        # Detect BPM
        tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
        bpm = float(tempo)

        # Detect key
        key = detect_key(y, sr)

        # Calculate additional features
        # Energy (RMS)
        rms = librosa.feature.rms(y=y)
        energy = float(np.mean(rms))

        # Spectral centroid (brightness)
        spectral_centroid = librosa.feature.spectral_centroid(y=y, sr=sr)
        brightness = float(np.mean(spectral_centroid))

        # Duration
        duration = int(librosa.get_duration(y=y, sr=sr))

        # Tempo descriptor
        if bpm < 80:
            tempo_desc = 'slow'
        elif bpm < 120:
            tempo_desc = 'medium'
        elif bpm < 160:
            tempo_desc = 'fast'
        else:
            tempo_desc = 'very_fast'

        result = {
            'song_id': song_id,
            'bpm': round(bpm, 2),
            'musical_key': key,
            'energy': round(energy, 2),
            'brightness': round(brightness, 2),
            'duration': duration,
            'tempo': tempo_desc
        }

        logger.info(f"Analysis complete for song_id {song_id}: {result}")

        return jsonify(result)

    except Exception as e:
        logger.error(f"Error analyzing audio: {e}", exc_info=True)
        return jsonify({'error': str(e)}), 500


@app.route('/separate', methods=['POST'])
def separate_stems():
    """
    Separate audio into stems (vocals, bass, drums, other)
    Uses Meta's Demucs model
    Expected: POST with audio file and song_id
    Returns: JSON with paths to separated stems
    """
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400

        audio_file = request.files['file']
        song_id = request.form.get('song_id')

        # Save uploaded file
        file_path = os.path.join(UPLOAD_FOLDER, f"{song_id}_original.mp3")
        audio_file.save(file_path)

        logger.info(f"Separating stems for song_id: {song_id}")

        # Load audio with torchaudio
        waveform, sample_rate = torchaudio.load(file_path)

        # Get Demucs model
        model = get_demucs_model()

        # Apply model
        sources = apply_model(
            model,
            waveform.unsqueeze(0),
            device='cpu',  # Use 'cuda' if GPU available
            shifts=1,
            split=True,
            overlap=0.25,
            progress=False
        )

        # sources shape: [batch, stems, channels, time]
        # stems order: [drums, bass, other, vocals]
        sources = sources[0]  # Remove batch dimension

        stem_names = ['drums', 'bass', 'other', 'vocals']
        stem_paths = {}

        # Create song-specific stems directory
        song_stems_dir = os.path.join(STEMS_FOLDER, str(song_id))
        os.makedirs(song_stems_dir, exist_ok=True)

        # Save each stem
        for idx, stem_name in enumerate(stem_names):
            stem_path = os.path.join(song_stems_dir, f"{stem_name}.wav")
            torchaudio.save(stem_path, sources[idx].cpu(), sample_rate)
            stem_paths[stem_name] = stem_path
            logger.info(f"Saved {stem_name} stem to {stem_path}")

        # Also create instrumental (all except vocals)
        instrumental = sources[0] + sources[1] + sources[2]  # drums + bass + other
        instrumental_path = os.path.join(song_stems_dir, "instrumental.wav")
        torchaudio.save(instrumental_path, instrumental.cpu(), sample_rate)
        stem_paths['instrumental'] = instrumental_path

        logger.info(f"Stem separation complete for song_id {song_id}")

        return jsonify({
            'song_id': song_id,
            'stems': stem_paths,
            'status': 'completed'
        })

    except Exception as e:
        logger.error(f"Error separating stems: {e}", exc_info=True)
        return jsonify({'error': str(e)}), 500


@app.route('/mashup', methods=['POST'])
def create_mashup():
    """
    Create mashup by combining vocals from one song with instrumentals from another
    Expected: JSON with {
        'mashup_id': int,
        'song1_id': int,
        'song2_id': int,
        'vocal_source': 1 or 2,  # which song provides vocals
        'instrumental_source': 1 or 2,  # which song provides instrumentals
        'bpm_adjust': true/false  # whether to adjust tempo
    }
    Returns: JSON with path to generated mashup
    """
    try:
        data = request.get_json()

        mashup_id = data.get('mashup_id')
        song1_id = data.get('song1_id')
        song2_id = data.get('song2_id')
        vocal_source = data.get('vocal_source')
        instrumental_source = data.get('instrumental_source')
        bpm_adjust = data.get('bpm_adjust', False)

        logger.info(f"Creating mashup {mashup_id}: vocals from song {vocal_source}, instrumentals from song {instrumental_source}")

        # Determine which stems to use
        vocal_song_id = song1_id if vocal_source == 1 else song2_id
        instrumental_song_id = song1_id if instrumental_source == 1 else song2_id

        # Load vocals stem
        vocals_path = os.path.join(STEMS_FOLDER, str(vocal_song_id), "vocals.wav")
        if not os.path.exists(vocals_path):
            return jsonify({'error': f'Vocals stem not found for song {vocal_song_id}. Run stem separation first.'}), 404

        # Load instrumental stem
        instrumental_path = os.path.join(STEMS_FOLDER, str(instrumental_song_id), "instrumental.wav")
        if not os.path.exists(instrumental_path):
            return jsonify({'error': f'Instrumental stem not found for song {instrumental_song_id}. Run stem separation first.'}), 404

        # Load audio files with pydub for easier manipulation
        vocals = AudioSegment.from_wav(vocals_path)
        instrumental = AudioSegment.from_wav(instrumental_path)

        # Optional: Adjust BPM (time stretching)
        if bpm_adjust:
            # This is a placeholder - actual BPM adjustment is complex
            # You might want to use rubberband or soundtouch for this
            logger.info("BPM adjustment requested but not implemented yet")

        # Match durations (use shorter duration)
        min_duration = min(len(vocals), len(instrumental))
        vocals = vocals[:min_duration]
        instrumental = instrumental[:min_duration]

        # Mix vocals and instrumental
        # Adjust volumes if needed
        mashup = vocals.overlay(instrumental)

        # Export mashup
        mashup_path = os.path.join(MASHUP_FOLDER, f"mashup_{mashup_id}.mp3")
        mashup.export(mashup_path, format="mp3", bitrate="192k")

        # Get file size
        file_size = os.path.getsize(mashup_path)

        logger.info(f"Mashup {mashup_id} created successfully at {mashup_path}")

        return jsonify({
            'mashup_id': mashup_id,
            'mashup_path': mashup_path,
            'file_size_bytes': file_size,
            'duration_ms': len(mashup),
            'status': 'completed'
        })

    except Exception as e:
        logger.error(f"Error creating mashup: {e}", exc_info=True)
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=False)
