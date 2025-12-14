import express from 'express';
import pool from '../db.js';

const router = express.Router();

// In-memory cache for note maps
const noteMapCache = new Map();

// Get note map for a song (check cache, then DB, return null if doesn't exist)
router.get('/:songIdentifier', async (req, res) => {
  try {
    const { songIdentifier } = req.params;
    const difficulty = req.query.difficulty || 'medium';

    // Check cache first
    const cacheKey = `${songIdentifier}-${difficulty}`;
    if (noteMapCache.has(cacheKey)) {
      console.log(`[RhythmNotes] Cache hit for ${cacheKey}`);
      return res.json({
        success: true,
        cached: true,
        noteMap: noteMapCache.get(cacheKey)
      });
    }

    // Try to get song_id from the identifier (could be YouTube URL or song ID)
    let songId;
    if (songIdentifier.includes('youtube.com') || songIdentifier.includes('youtu.be')) {
      // For YouTube URLs, use the URL as the identifier
      const result = await pool.query(
        'SELECT id FROM songs WHERE youtube_url = $1',
        [songIdentifier]
      );
      if (result.rows.length > 0) {
        songId = result.rows[0].id;
      }
    } else {
      // Otherwise treat it as a song ID
      songId = parseInt(songIdentifier);
    }

    if (!songId) {
      return res.json({
        success: true,
        exists: false,
        noteMap: null
      });
    }

    // Query database
    const result = await pool.query(
      `SELECT notes, note_count, duration, metadata
       FROM rhythm_notes
       WHERE song_id = $1 AND difficulty = $2`,
      [songId, difficulty]
    );

    if (result.rows.length === 0) {
      console.log(`[RhythmNotes] No note map found for song ${songId}, difficulty ${difficulty}`);
      return res.json({
        success: true,
        exists: false,
        noteMap: null
      });
    }

    const noteMap = result.rows[0];
    console.log(`[RhythmNotes] Found note map for song ${songId}, ${noteMap.note_count} notes`);

    // Store in cache
    noteMapCache.set(cacheKey, noteMap);

    res.json({
      success: true,
      exists: true,
      cached: false,
      noteMap
    });
  } catch (error) {
    console.error('Error fetching rhythm notes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch rhythm notes'
    });
  }
});

// Save note map for a song
router.post('/:songIdentifier', async (req, res) => {
  try {
    const { songIdentifier } = req.params;
    const { notes, difficulty = 'medium', duration } = req.body;

    if (!notes || !Array.isArray(notes)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid notes data'
      });
    }

    // Try to get song_id from the identifier
    let songId;
    if (songIdentifier.includes('youtube.com') || songIdentifier.includes('youtu.be')) {
      const result = await pool.query(
        'SELECT id FROM songs WHERE youtube_url = $1',
        [songIdentifier]
      );
      if (result.rows.length > 0) {
        songId = result.rows[0].id;
      } else {
        // Create a placeholder song entry for this YouTube URL
        const insertResult = await pool.query(
          `INSERT INTO songs (title, artist_id, youtube_url, duration)
           VALUES ($1, $2, $3, $4)
           RETURNING id`,
          ['Unknown Song', 1, songIdentifier, duration]
        );
        songId = insertResult.rows[0].id;
      }
    } else {
      songId = parseInt(songIdentifier);
    }

    if (!songId) {
      return res.status(400).json({
        success: false,
        error: 'Invalid song identifier'
      });
    }

    // Insert or update note map
    const result = await pool.query(
      `INSERT INTO rhythm_notes (song_id, difficulty, notes, note_count, duration)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (song_id, difficulty)
       DO UPDATE SET
         notes = EXCLUDED.notes,
         note_count = EXCLUDED.note_count,
         duration = EXCLUDED.duration,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [songId, difficulty, JSON.stringify(notes), notes.length, duration]
    );

    const savedNoteMap = result.rows[0];

    // Update cache
    const cacheKey = `${songIdentifier}-${difficulty}`;
    noteMapCache.set(cacheKey, {
      notes: savedNoteMap.notes,
      note_count: savedNoteMap.note_count,
      duration: savedNoteMap.duration,
      metadata: savedNoteMap.metadata
    });

    console.log(`[RhythmNotes] Saved note map for song ${songId}, ${notes.length} notes`);

    res.json({
      success: true,
      noteMap: savedNoteMap
    });
  } catch (error) {
    console.error('Error saving rhythm notes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save rhythm notes'
    });
  }
});

// Clear cache (for debugging)
router.delete('/cache/clear', (req, res) => {
  const size = noteMapCache.size;
  noteMapCache.clear();
  res.json({
    success: true,
    message: `Cleared ${size} cached note maps`
  });
});

export default router;
