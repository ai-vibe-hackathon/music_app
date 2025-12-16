import { useState, useRef, useEffect, useCallback } from 'react'
import './RhythmGame.scss'

// Backend URL - uses environment variable in Docker, falls back to localhost
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'

function RhythmGame() {
  console.log('=== RhythmGame component mounted ===')

  const [gameState, setGameState] = useState('idle') // idle, countdown, playing, gameover
  const [audioFile, setAudioFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [score, setScore] = useState(0)
  const [notes, setNotes] = useState([])
  const [pressedKeys, setPressedKeys] = useState({ d: false, f: false, j: false, k: false })
  const [isPlaying, setIsPlaying] = useState(false)
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [isLoadingYoutube, setIsLoadingYoutube] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState('')
  const [combo, setCombo] = useState(0)
  const [multiplier, setMultiplier] = useState(1)
  const [hitEffects, setHitEffects] = useState([])
  const [hitTexts, setHitTexts] = useState([])
  const [countdown, setCountdown] = useState(null)
  const [health, setHealth] = useState(100)
  const [gameOver, setGameOver] = useState(false)
  const [highScore, setHighScore] = useState(0)
  const [consecutiveHits, setConsecutiveHits] = useState(0)
  const [useStoredNotes, setUseStoredNotes] = useState(false)
  const [generatedNotes, setGeneratedNotes] = useState([])

  const audioRef = useRef(null)
  const canvasRef = useRef(null)
  const gameCanvasRef = useRef(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const sourceRef = useRef(null)
  const animationRef = useRef(null)
  const gameAnimationRef = useRef(null)
  const notesRef = useRef([])
  const nextNoteIdRef = useRef(0)
  const comboRef = useRef(0)
  const hitEffectsRef = useRef([])
  const nextEffectIdRef = useRef(0)
  const healthRef = useRef(100)
  const consecutiveHitsRef = useRef(0)
  const abortControllerRef = useRef(null)
  const songLoadedRef = useRef(false) // Track if song has been loaded

  // Check for pre-selected song from localStorage on mount
  useEffect(() => {
    console.log('=== useEffect for localStorage check running ===')

    const selectedSong = localStorage.getItem('selectedSong')
    console.log('selectedSong from localStorage:', selectedSong)

    if (!selectedSong) {
      console.log('No selected song found in localStorage')
      return
    }

    // Use a flag in localStorage to track if we've already started loading
    const loadingStarted = localStorage.getItem('song_loading_started')
    if (loadingStarted) {
      console.log('Song loading already started, skipping')
      return
    }

    try {
      const song = JSON.parse(selectedSong)
      console.log('Parsed song object:', song)

      // Mark that we're starting to load BEFORE anything else
      // This persists across React Strict Mode remounts
      localStorage.setItem('song_loading_started', 'true')

      // Clear the selected song from localStorage immediately to prevent double-processing
      localStorage.removeItem('selectedSong')

      // Auto-load the song
      if (song.youtube_url) {
        console.log('Song has youtube_url, will call handleYoutubeLoad in 100ms')

        // Store song data for handleYoutubeLoad to use
        const songUrl = song.youtube_url
        const songName = `${song.name} - ${song.artist_name}`

        // Don't set countdown state here - let handleYoutubeLoad call startCountdown when ready
        // Use setTimeout to ensure handleYoutubeLoad is called after component is fully mounted
        const timeoutId = setTimeout(() => {
          console.log('Timeout fired, calling handleYoutubeLoad...')
          // Call the function that will be defined later
          handleYoutubeLoad(songUrl, songName).finally(() => {
            // Clear the flag when loading completes (success or failure)
            localStorage.removeItem('song_loading_started')
          })
        }, 100)

        // Don't return cleanup function - let the timeout fire even if component unmounts
        // The localStorage flag will prevent double-loading
      } else {
        console.log('Song has no youtube_url!')
        localStorage.removeItem('song_loading_started')
      }
    } catch (error) {
      console.error('Failed to load selected song:', error)
      localStorage.removeItem('song_loading_started')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run once on mount - handleYoutubeLoad will be available when timeout fires

  // Load high score
  useEffect(() => {
    const saved = localStorage.getItem('rhythm_game_high_score')
    if (saved) setHighScore(parseInt(saved))
  }, [])

  // Update high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score)
      localStorage.setItem('rhythm_game_high_score', score.toString())
    }
  }, [score, highScore])

  // Cleanup: abort any pending requests on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  // Calculate multiplier based on combo count
  const getMultiplier = (comboCount) => {
    if (comboCount >= 50) return 4
    if (comboCount >= 30) return 3
    if (comboCount >= 15) return 2
    if (comboCount >= 5) return 1.5
    return 1
  }

  // Get equalizer colors based on combo level
  const getComboColors = (comboCount) => {
    if (comboCount >= 50) {
      // Light Cyan/Pink for 50+ combo
      return {
        color1: 'rgba(168, 218, 220, ',
        color2: 'rgba(255, 193, 204, ',
        color3: 'rgba(179, 156, 208, ',
        glow: 'rgba(168, 218, 220, 0.8)'
      }
    } else if (comboCount >= 30) {
      // Soft Pink for 30+ combo
      return {
        color1: 'rgba(255, 193, 204, ',
        color2: 'rgba(179, 156, 208, ',
        color3: 'rgba(255, 193, 204, ',
        glow: 'rgba(255, 193, 204, 0.8)'
      }
    } else if (comboCount >= 15) {
      // Lavender for 15+ combo
      return {
        color1: 'rgba(179, 156, 208, ',
        color2: 'rgba(168, 218, 220, ',
        color3: 'rgba(179, 156, 208, ',
        glow: 'rgba(179, 156, 208, 0.8)'
      }
    } else if (comboCount >= 5) {
      // Light Cyan for 5+ combo
      return {
        color1: 'rgba(168, 218, 220, ',
        color2: 'rgba(168, 218, 220, ',
        color3: 'rgba(168, 218, 220, ',
        glow: 'rgba(168, 218, 220, 0.8)'
      }
    }
    // Lavender (default)
    return {
      color1: 'rgba(179, 156, 208, ',
      color2: 'rgba(168, 218, 220, ',
      color3: 'rgba(179, 156, 208, ',
      glow: 'rgba(179, 156, 208, 0.8)'
    }
  }

  // Get health state visual indicators
  const getHealthState = (healthValue) => {
    if (healthValue <= 20) {
      return {
        state: 'critical',
        color: '#FFC1CC', // soft pink for critical
        borderColor: 'rgba(255, 193, 204, 0.6)',
        message: 'CRITICAL!'
      }
    } else if (healthValue <= 50) {
      return {
        state: 'warning',
        color: '#B39CD0', // lavender for warning
        borderColor: 'rgba(179, 156, 208, 0.6)',
        message: 'WARNING!'
      }
    } else {
      return {
        state: 'healthy',
        color: '#A8DADC', // light cyan for healthy
        borderColor: 'rgba(168, 218, 220, 0.3)',
        message: ''
      }
    }
  }

  const GAME_HEIGHT = 700
  const GAME_WIDTH = 500  // Wider for 4 lanes
  const LANE_WIDTH = GAME_WIDTH / 4  // 4 lanes for D, F, J, K
  const HIT_LINE_Y = GAME_HEIGHT - 100  // Fretboard position
  const NOTE_HEIGHT = 20
  const FALL_TIME = 2.5 // seconds it takes for note to fall from top to hit line
  const NOTE_SPEED = HIT_LINE_Y / FALL_TIME // pixels per second
  const HIT_THRESHOLD = 30

  // Create hit effect particles
  const createHitEffect = (lane) => {
    const x = lane * LANE_WIDTH + LANE_WIDTH / 2
    const y = HIT_LINE_Y
    const particleCount = 8
    const particles = []

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount
      particles.push({
        id: nextEffectIdRef.current++,
        x,
        y,
        vx: Math.cos(angle) * 3,
        vy: Math.sin(angle) * 3 - 2,
        life: 1,
        lane
      })
    }

    hitEffectsRef.current = [...hitEffectsRef.current, ...particles]
    setHitEffects([...hitEffectsRef.current])

    // Show hit text for this lane
    const hitTextId = nextEffectIdRef.current++
    const newHitText = {
      id: hitTextId,
      lane,
      opacity: 1,
      createdAt: Date.now()
    }
    setHitTexts(prev => [...prev, newHitText])

    // Remove this hit text after 300ms
    setTimeout(() => {
      setHitTexts(prev => prev.filter(text => text.id !== hitTextId))
    }, 300)
  }

  const startCountdown = useCallback(() => {
    console.log('=== startCountdown called ===')
    console.log('Setting gameState to countdown and countdown to 3')
    setGameState('countdown')
    setCountdown(3)
  }, [])

  const handleYoutubeLoad = useCallback(async (urlOverride = null, nameOverride = null) => {
    console.log('=== handleYoutubeLoad called ===')
    console.log('urlOverride:', urlOverride)
    console.log('nameOverride:', nameOverride)
    console.log('youtubeUrl state:', youtubeUrl)

    const url = urlOverride || youtubeUrl
    console.log('Final URL to load:', url)

    if (!url.trim()) {
      console.log('URL is empty, returning early')
      return
    }

    // Abort any previous request
    if (abortControllerRef.current) {
      console.log('Aborting previous request')
      abortControllerRef.current.abort()
    }

    // Create new abort controller for this request
    abortControllerRef.current = new AbortController()
    const controller = abortControllerRef.current

    console.log('Setting loading state...')
    setIsLoadingYoutube(true)
    setLoadingProgress('Fetching video info...')

    try {
      // Validate YouTube URL
      if (!url.includes('youtube.com') && !url.includes('youtu.be')) {
        alert('Please enter a valid YouTube URL')
        setIsLoadingYoutube(false)
        setLoadingProgress('')
        return
      }

      // First, get video info with timeout
      const timeoutId = setTimeout(() => {
        if (abortControllerRef.current === controller) {
          controller.abort()
        }
      }, 30000) // 30 second timeout

      const infoResponse = await fetch(`${BACKEND_URL}/info?url=${encodeURIComponent(url)}`, {
        signal: controller.signal
      })
      clearTimeout(timeoutId)

      if (!infoResponse.ok) {
        const error = await infoResponse.json()
        alert(`Error: ${error.error || 'Failed to load video info'}`)
        setIsLoadingYoutube(false)
        setLoadingProgress('')
        return
      }

      const info = await infoResponse.json()
      setLoadingProgress(`Analyzing: ${info.title}...`)

      // Generate notes using Madmom (this may take a while)
      const notesTimeoutId = setTimeout(() => {
        if (abortControllerRef.current === controller) {
          controller.abort()
        }
      }, 120000) // 2 minute timeout for analysis

      const notesResponse = await fetch(`${BACKEND_URL}/generate-notes?url=${encodeURIComponent(url)}&difficulty=medium`, {
        signal: controller.signal
      })
      clearTimeout(notesTimeoutId)

      let generatedNotes = []
      if (notesResponse.ok) {
        const notesData = await notesResponse.json()
        if (notesData.success) {
          generatedNotes = notesData.notes
          console.log(`Loaded ${generatedNotes.length} AI-generated notes`)
          setLoadingProgress(`Loading audio: ${info.title}...`)
        } else {
          console.warn('Note generation failed, will use beat detection')
        }
      } else {
        console.warn('Note generation endpoint failed, will use beat detection')
      }

      // Stop current audio if playing
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }

      // Set the audio URL to stream from backend
      const audioUrl = `${BACKEND_URL}/audio?url=${encodeURIComponent(url)}`
      setAudioFile(audioUrl)
      setFileName(nameOverride || `${info.title} - ${info.author}`)
      setScore(0)

      // Use AI-generated notes if available, otherwise fall back to beat detection
      if (generatedNotes.length > 0) {
        // Convert timestamps to note objects that will spawn at the right time
        const aiNotes = generatedNotes.map((note, idx) => ({
          id: idx,
          lane: note.lane,
          y: 0,
          hit: false,
          timestamp: note.timestamp
        }))
        // Store for playback-based spawning
        window.aiGeneratedNotes = aiNotes
        setNotes([])
        notesRef.current = []
      } else {
        // Clear any previous AI notes
        window.aiGeneratedNotes = null
        setNotes([])
        notesRef.current = []
      }

      setYoutubeUrl('')
      setIsPlaying(false)
      setCombo(0)
      setMultiplier(1)
      comboRef.current = 0
      setLoadingProgress('')
      setIsLoadingYoutube(false)

      // Start countdown immediately
      startCountdown()

    } catch (error) {
      console.error('YouTube load failed:', error);

      // Only show error if this controller is still the active one
      // (not replaced by a new request)
      if (abortControllerRef.current === controller) {
        if (error.name === 'AbortError') {
          alert('Request timed out. The video might be too long or the server is busy.')
        } else {
          alert('Failed to load YouTube audio. Make sure the backend server is running.')
        }
        setLoadingProgress('')
        setIsLoadingYoutube(false)
      }
      // If it's not the active controller, silently ignore (was cancelled by new request)
    }
  }, [youtubeUrl, startCountdown])

  // Countdown effect
  useEffect(() => {
    if (countdown === null) return

    if (countdown === 0) {
      console.log('Countdown finished! Setting game state to playing and starting audio...')
      setGameState('playing')
      setCountdown(null)

      // Start playing
      if (audioRef.current && audioFile) {
        console.log('Audio file loaded:', audioFile)
        console.log('Audio element:', audioRef.current)
        console.log('Audio readyState:', audioRef.current.readyState)

        // Wait for audio to be ready before playing
        const attemptPlay = () => {
          if (!audioRef.current) {
            console.error('Audio ref lost!')
            return
          }

          // Check if audio has loaded enough to play
          if (audioRef.current.readyState >= 2) { // HAVE_CURRENT_DATA or higher
            console.log('Audio ready (readyState:', audioRef.current.readyState, '), calling play()...')

            // Resume audio context first if needed
            if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
              console.log('Resuming audio context first...')
              audioContextRef.current.resume().then(() => {
                console.log('Audio context resumed, state:', audioContextRef.current.state)
                audioRef.current.play()
                  .then(() => {
                    console.log('Audio playing successfully!')
                    setIsPlaying(true)
                  })
                  .catch(error => {
                    console.error('Failed to play audio:', error)
                    alert('Failed to start audio. Please try again.')
                  })
              })
            } else {
              audioRef.current.play()
                .then(() => {
                  console.log('Audio playing successfully!')
                  setIsPlaying(true)
                })
                .catch(error => {
                  console.error('Failed to play audio:', error)
                  // Retry one more time after a short delay
                  setTimeout(() => {
                    if (audioRef.current && audioRef.current.readyState >= 2) {
                      audioRef.current.play()
                        .then(() => {
                          console.log('Audio playing successfully on retry!')
                          setIsPlaying(true)
                        })
                        .catch(e => {
                          console.error('Retry failed:', e)
                          alert('Failed to start audio after retry. Please refresh and try again.')
                        })
                    }
                  }, 200)
                })
            }
          } else {
            // Audio not ready yet, wait a bit and try again
            console.log('Audio not ready yet (readyState:', audioRef.current.readyState, '), waiting 100ms...')
            setTimeout(attemptPlay, 100)
          }
        }

        // Give it a tiny delay to ensure countdown state has fully updated
        setTimeout(attemptPlay, 50)
      } else {
        console.error('Cannot play audio - missing audioRef or audioFile!', {
          hasAudioRef: !!audioRef.current,
          audioFile
        })
      }
      return
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [countdown, audioFile])

  useEffect(() => {
    if (!audioFile || !audioRef.current) return

    // Only create audio context and source if they don't exist
    if (!audioContextRef.current) {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)()
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 2048 // Increased for better frequency resolution
      analyser.smoothingTimeConstant = 0.7 // Smooth out the data

      const source = audioContext.createMediaElementSource(audioRef.current)
      source.connect(analyser)
      analyser.connect(audioContext.destination)

      audioContextRef.current = audioContext
      analyserRef.current = analyser
      sourceRef.current = source

      // Resume audio context if it's suspended (required by browsers)
      if (audioContext.state === 'suspended') {
        audioContext.resume()
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      // Don't close audio context on cleanup, reuse it
    }
  }, [audioFile])

  useEffect(() => {
    const canvas = canvasRef.current
    const analyser = analyserRef.current
    if (!canvas || !analyser) return

    const ctx = canvas.getContext('2d')
    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const radius = (Math.min(centerX, centerY) - 30) * 0.7056  // 0.588 * 1.2 = 0.7056 (20% increase)

    let animationTime = 0

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw)
      animationTime += 0.015

      analyser.getByteFrequencyData(dataArray)

      ctx.fillStyle = 'rgb(10, 10, 15)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Get current combo colors
      const colors = getComboColors(comboRef.current)

      // Calculate different frequency ranges
      const bassRange = Math.floor(bufferLength * 0.15)
      const midRange = Math.floor(bufferLength * 0.4)
      const highRange = Math.floor(bufferLength * 0.7)

      const bassAvg = dataArray.slice(0, bassRange).reduce((a, b) => a + b, 0) / bassRange / 255
      const midAvg = dataArray.slice(bassRange, midRange).reduce((a, b) => a + b, 0) / (midRange - bassRange) / 255
      const highAvg = dataArray.slice(midRange, highRange).reduce((a, b) => a + b, 0) / (highRange - midRange) / 255

      // Base parameters
      const baseRadius = radius * 0.60
      const maxWaveHeight = radius * 0.40

      // Number of points for the wave (much fewer than bars)
      const wavePoints = 60

      // Helper function to draw a smooth wave ring
      const drawWaveRing = (layer, frequencyStart, frequencyEnd, radiusMultiplier, waveMultiplier, rotationSpeed, strokeWidth, colorKey) => {
        ctx.save()
        ctx.translate(centerX, centerY)
        ctx.rotate(animationTime * rotationSpeed)
        ctx.translate(-centerX, -centerY)

        ctx.beginPath()

        for (let i = 0; i <= wavePoints; i++) {
          const angle = (i / wavePoints) * Math.PI * 2
          const freqIndex = frequencyStart + Math.floor((i / wavePoints) * (frequencyEnd - frequencyStart))
          const value = dataArray[freqIndex] || 0
          const normalizedValue = value / 255

          // Smooth wave motion
          const waveOffset = Math.sin(i * 0.3 + animationTime * (2 + layer)) * 0.1
          const waveHeight = (normalizedValue + waveOffset) * maxWaveHeight * waveMultiplier

          const r = baseRadius * radiusMultiplier + Math.max(0, waveHeight)
          const x = centerX + Math.cos(angle) * r
          const y = centerY + Math.sin(angle) * r

          if (i === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }

        ctx.closePath()

        // Create gradient stroke
        const avgValue = dataArray.slice(frequencyStart, frequencyEnd).reduce((a, b) => a + b, 0) / (frequencyEnd - frequencyStart) / 255
        const alpha = 0.4 + avgValue * 0.6
        ctx.strokeStyle = `${colors[colorKey]}${alpha})`
        ctx.lineWidth = strokeWidth
        ctx.lineJoin = 'round'
        ctx.lineCap = 'round'

        // Add glow for high values
        if (avgValue > 0.5) {
          ctx.shadowBlur = 15 + avgValue * 20
          ctx.shadowColor = colors.glow
        }

        ctx.stroke()
        ctx.shadowBlur = 0

        ctx.restore()
      }

      // Draw three wave layers
      drawWaveRing(1, 0, bassRange, 0.85, 0.6, 0.1, 4, 'color1')  // Bass - inner
      drawWaveRing(2, bassRange, midRange, 1.0, 0.8, -0.15, 5, 'color2')  // Mid - middle
      drawWaveRing(3, midRange, highRange, 1.15, 1.0, 0.2, 3, 'color3')  // High - outer

      // Draw inner filled circle for contrast
      ctx.beginPath()
      ctx.arc(centerX, centerY, baseRadius * 0.75, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(10, 10, 15, 0.85)'
      ctx.fill()

      // Draw animated center circle with multi-frequency reactive pulsing
      const pulseEffect = 1 + (bassAvg * 0.25) + (midAvg * 0.15) + (highAvg * 0.1)
      const innerRadius = radius * 0.18 * pulseEffect

      ctx.beginPath()
      ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2)
      const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, innerRadius)
      centerGradient.addColorStop(0, `${colors.color3}1)`)
      centerGradient.addColorStop(0.5, `${colors.color2}0.9)`)
      centerGradient.addColorStop(0.8, `${colors.color1}0.6)`)
      centerGradient.addColorStop(1, `${colors.color1}0.2)`)
      ctx.fillStyle = centerGradient
      ctx.fill()

      // Add frequency-reactive glow effect to center
      ctx.shadowBlur = 25 + (bassAvg * 40) + (midAvg * 20) + (highAvg * 15)
      ctx.shadowColor = colors.glow
      ctx.fill()
      ctx.shadowBlur = 0
    }

    draw()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [audioFile])

  // Spawn AI-generated notes based on playback time
  useEffect(() => {
    if (!audioFile || !audioRef.current) return
    if (!window.aiGeneratedNotes || window.aiGeneratedNotes.length === 0) return

    let animationId
    let spawnedNoteIds = new Set()

    const spawnNotes = () => {
      animationId = requestAnimationFrame(spawnNotes)

      const audio = audioRef.current
      if (!audio || audio.paused) return

      const currentTime = audio.currentTime

      // Spawn notes that should appear now (accounting for fall time)
      const spawnTime = currentTime + FALL_TIME

      window.aiGeneratedNotes.forEach(note => {
        if (!spawnedNoteIds.has(note.id) && note.timestamp <= spawnTime && note.timestamp > currentTime) {
          spawnedNoteIds.add(note.id)
          const newNote = {
            id: nextNoteIdRef.current++,
            lane: note.lane,
            y: 0,
            hit: false
          }
          notesRef.current = [...notesRef.current, newNote]
          setNotes([...notesRef.current])
        }
      })
    }

    const startSpawning = () => {
      spawnedNoteIds.clear()
      spawnNotes()
    }

    const stopSpawning = () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }

    if (audioRef.current) {
      audioRef.current.addEventListener('play', startSpawning)
      audioRef.current.addEventListener('pause', stopSpawning)
      audioRef.current.addEventListener('seeked', () => {
        // Clear spawned notes when seeking
        spawnedNoteIds.clear()
        notesRef.current = []
        setNotes([])
      })
    }

    return () => {
      stopSpawning()
      if (audioRef.current) {
        audioRef.current.removeEventListener('play', startSpawning)
        audioRef.current.removeEventListener('pause', stopSpawning)
      }
    }
  }, [audioFile])

  // Generate notes based on beat detection
  useEffect(() => {
    if (!audioFile || !audioRef.current || !analyserRef.current) return

    let animationId
    let lastBeatTime = 0
    const minTimeBetweenBeats = 250 // Minimum ms between beats
    let previousSpectrum = null

    // History for each frequency band
    let bassHistory = []
    let midHistory = []
    let highHistory = []
    let vocalHistory = []
    const historySize = 15

    const detectBeats = () => {
      animationId = requestAnimationFrame(detectBeats)

      const audio = audioRef.current
      if (!audio || audio.paused) return

      const analyser = analyserRef.current
      const bufferLength = analyser.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)
      analyser.getByteFrequencyData(dataArray)

      // Define frequency bands for different musical elements
      // Bass: 20-200 Hz (indices 0-20)
      const bassData = dataArray.slice(0, 20)
      const bassAvg = bassData.reduce((a, b) => a + b, 0) / bassData.length

      // Low-Mid: 200-500 Hz (indices 20-50) - often snares, guitars
      const midData = dataArray.slice(20, 50)
      const midAvg = midData.reduce((a, b) => a + b, 0) / midData.length

      // Vocal range: 500-2000 Hz (indices 50-80) - human voice, melody
      const vocalData = dataArray.slice(50, 80)
      const vocalAvg = vocalData.reduce((a, b) => a + b, 0) / vocalData.length

      // High: 2000+ Hz (indices 80-110) - hi-hats, cymbals, brightness
      const highData = dataArray.slice(80, 110)
      const highAvg = highData.reduce((a, b) => a + b, 0) / highData.length

      // Track spectral flux (change in spectrum) for onset detection
      let spectralFlux = 0
      if (previousSpectrum) {
        for (let i = 0; i < bufferLength; i++) {
          const diff = dataArray[i] - previousSpectrum[i]
          if (diff > 0) spectralFlux += diff
        }
      }
      previousSpectrum = new Uint8Array(dataArray)

      // Update histories
      bassHistory.push(bassAvg)
      midHistory.push(midAvg)
      vocalHistory.push(vocalAvg)
      highHistory.push(highAvg)

      if (bassHistory.length > historySize) {
        bassHistory.shift()
        midHistory.shift()
        vocalHistory.shift()
        highHistory.shift()
      }

      // Calculate average for each band
      const avgBass = bassHistory.reduce((a, b) => a + b, 0) / bassHistory.length
      const avgMid = midHistory.reduce((a, b) => a + b, 0) / midHistory.length
      const avgVocal = vocalHistory.reduce((a, b) => a + b, 0) / vocalHistory.length
      const avgHigh = highHistory.reduce((a, b) => a + b, 0) / highHistory.length

      // Calculate energy in each band relative to its history
      const bassEnergy = bassAvg / (avgBass + 1)
      const midEnergy = midAvg / (avgMid + 1)
      const vocalEnergy = vocalAvg / (avgVocal + 1)
      const highEnergy = highAvg / (avgHigh + 1)

      // Find dominant frequency band (what's most prominent right now)
      const maxEnergy = Math.max(bassEnergy, midEnergy, vocalEnergy, highEnergy)

      const currentTime = Date.now()
      const timeSinceLastBeat = currentTime - lastBeatTime

      // Detect onset: significant spectral flux + dominant band exceeds threshold
      const fluxThreshold = 20
      const energyThreshold = 1.25 // 25% above average

      if (spectralFlux > fluxThreshold &&
          maxEnergy > energyThreshold &&
          timeSinceLastBeat > minTimeBetweenBeats) {

        lastBeatTime = currentTime

        // Assign lane based on which frequency band is most dominant
        let lane
        if (vocalEnergy === maxEnergy && vocalAvg > 60) {
          // Vocal/melody is dominant - middle lane
          lane = 1
        } else if (bassEnergy === maxEnergy) {
          // Bass is dominant - left lane
          lane = 0
        } else if (highEnergy === maxEnergy) {
          // High frequencies dominant - right lane
          lane = 2
        } else if (midEnergy === maxEnergy) {
          // Mid frequencies - distribute based on strength
          lane = midAvg > avgMid * 1.3 ? 1 : 0
        } else {
          // Fallback: use overall strongest band
          const allBands = [bassAvg, midAvg, vocalAvg, highAvg]
          const maxIdx = allBands.indexOf(Math.max(...allBands))
          lane = maxIdx === 3 ? 2 : maxIdx === 2 ? 1 : maxIdx
        }

        const newNote = {
          id: nextNoteIdRef.current++,
          lane,
          y: 0,
          hit: false
        }
        notesRef.current = [...notesRef.current, newNote]
        setNotes([...notesRef.current])
      }
    }

    const startDetection = () => {
      detectBeats()
    }

    const stopDetection = () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }

    if (audioRef.current) {
      audioRef.current.addEventListener('play', startDetection)
      audioRef.current.addEventListener('pause', stopDetection)
    }

    return () => {
      stopDetection()
      if (audioRef.current) {
        audioRef.current.removeEventListener('play', startDetection)
        audioRef.current.removeEventListener('pause', stopDetection)
      }
    }
  }, [audioFile])

  // Game rendering loop
  useEffect(() => {
    const canvas = gameCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    let lastTime = performance.now()

    const drawGame = (currentTime) => {
      gameAnimationRef.current = requestAnimationFrame(drawGame)

      // Calculate delta time in seconds
      const deltaTime = (currentTime - lastTime) / 1000
      lastTime = currentTime

      // Clear canvas to transparent instead of black background
      ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT)

      // Get health state for visual effects
      const healthState = getHealthState(healthRef.current)

      // Draw health indicator border around game area
      if (healthState.state === 'critical') {
        ctx.strokeStyle = healthState.borderColor
        ctx.lineWidth = 6
        ctx.shadowBlur = 15
        ctx.shadowColor = healthState.color
        ctx.strokeRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
        ctx.shadowBlur = 0
      } else if (healthState.state === 'warning') {
        ctx.strokeStyle = healthState.borderColor
        ctx.lineWidth = 4
        ctx.shadowBlur = 10
        ctx.shadowColor = healthState.color
        ctx.strokeRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
        ctx.shadowBlur = 0
      }

      // Draw lanes with perspective highway effect
      ctx.save()

      // Draw lane separators with gradient for 3D highway effect
      for (let i = 0; i <= 4; i++) {
        const x = i * LANE_WIDTH
        const gradient = ctx.createLinearGradient(x, 0, x, GAME_HEIGHT)
        gradient.addColorStop(0, 'rgba(168, 218, 220, 0.1)')
        gradient.addColorStop(0.5, 'rgba(168, 218, 220, 0.3)')
        gradient.addColorStop(1, 'rgba(168, 218, 220, 0.5)')
        ctx.strokeStyle = gradient
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, GAME_HEIGHT)
        ctx.stroke()
      }

      // Draw horizontal fret markers
      for (let i = 0; i < 10; i++) {
        const y = (i * GAME_HEIGHT) / 10
        ctx.strokeStyle = `rgba(168, 218, 220, ${0.05 + (y / GAME_HEIGHT) * 0.15})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(GAME_WIDTH, y)
        ctx.stroke()
      }

      ctx.restore()

      // Draw fretboard/hit zone at the bottom
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
      ctx.fillRect(0, HIT_LINE_Y - 50, GAME_WIDTH, 100)

      // Draw fret buttons (colored circles for each lane)
      const fretColors = [
        { normal: '#22C55E', glow: 'rgba(34, 197, 94, 0.8)' },  // Green
        { normal: '#EF4444', glow: 'rgba(239, 68, 68, 0.8)' },  // Red
        { normal: '#F59E0B', glow: 'rgba(245, 158, 11, 0.8)' }, // Yellow
        { normal: '#3B82F6', glow: 'rgba(59, 130, 246, 0.8)' }  // Blue
      ]

      for (let i = 0; i < 4; i++) {
        const x = i * LANE_WIDTH + LANE_WIDTH / 2
        const color = fretColors[i]

        // Outer ring
        ctx.strokeStyle = color.normal
        ctx.lineWidth = 4
        ctx.shadowBlur = 15
        ctx.shadowColor = color.glow
        ctx.beginPath()
        ctx.arc(x, HIT_LINE_Y, 35, 0, Math.PI * 2)
        ctx.stroke()
        ctx.shadowBlur = 0

        // Inner fill when pressed
        const keys = ['d', 'f', 'j', 'k']
        if (pressedKeys[keys[i]]) {
          ctx.fillStyle = color.normal
          ctx.shadowBlur = 20
          ctx.shadowColor = color.glow
          ctx.beginPath()
          ctx.arc(x, HIT_LINE_Y, 30, 0, Math.PI * 2)
          ctx.fill()
          ctx.shadowBlur = 0
        }
      }

      // Draw hit line glow
      ctx.strokeStyle = healthState.state === 'critical' ? healthState.color : 'rgba(168, 218, 220, 0.8)'
      ctx.lineWidth = 2
      ctx.shadowBlur = 15
      ctx.shadowColor = healthState.state === 'critical' ? healthState.borderColor : 'rgba(168, 218, 220, 0.9)'
      ctx.beginPath()
      ctx.moveTo(0, HIT_LINE_Y)
      ctx.lineTo(GAME_WIDTH, HIT_LINE_Y)
      ctx.stroke()
      ctx.shadowBlur = 0

      // Draw lane labels
      const labels = ['D', 'F', 'J', 'K']
      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 20px Arial'
      ctx.textAlign = 'center'
      ctx.shadowBlur = 5
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
      for (let i = 0; i < 4; i++) {
        const x = i * LANE_WIDTH + LANE_WIDTH / 2
        ctx.fillText(labels[i], x, GAME_HEIGHT - 20)
      }
      ctx.shadowBlur = 0

      // Update and draw notes
      const audio = audioRef.current
      const isPlaying = audio && !audio.paused

      if (isPlaying && deltaTime > 0) {
        notesRef.current.forEach(note => {
          if (!note.hit) {
            note.y += NOTE_SPEED * deltaTime // Apply delta time for consistent speed
          }
        })

        notesRef.current = notesRef.current.filter(note => {
          if (note.y > HIT_LINE_Y + HIT_THRESHOLD) {
            // Note was missed - decrease health and reset combo
            if (!note.hit && !gameOver) {
              comboRef.current = 0
              setCombo(0)
              setMultiplier(1)

              // Reset consecutive hits
              consecutiveHitsRef.current = 0
              setConsecutiveHits(0)

              // Decrease health by 10
              healthRef.current = Math.max(0, healthRef.current - 10)
              setHealth(healthRef.current)

              // Check for game over
              if (healthRef.current <= 0) {
                setGameOver(true)
                setGameState('gameover')
                if (audioRef.current) {
                  audioRef.current.pause()
                  setIsPlaying(false)
                }
              }
            }
            return false
          }
          return true
        })
      }

      notesRef.current.forEach(note => {
        if (!note.hit) {
          const x = note.lane * LANE_WIDTH + LANE_WIDTH / 2
          const color = fretColors[note.lane]

          // Draw circular note (Guitar Hero style)
          // Outer glow
          ctx.shadowBlur = 20
          ctx.shadowColor = color.glow
          ctx.fillStyle = color.normal
          ctx.beginPath()
          ctx.arc(x, note.y, 32, 0, Math.PI * 2)
          ctx.fill()
          ctx.shadowBlur = 0

          // Inner highlight
          const highlightGradient = ctx.createRadialGradient(x - 8, note.y - 8, 0, x, note.y, 32)
          highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)')
          highlightGradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.2)')
          highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
          ctx.fillStyle = highlightGradient
          ctx.beginPath()
          ctx.arc(x, note.y, 32, 0, Math.PI * 2)
          ctx.fill()

          // Border ring
          ctx.strokeStyle = '#FFFFFF'
          ctx.lineWidth = 3
          ctx.shadowBlur = 8
          ctx.shadowColor = 'rgba(255, 255, 255, 0.8)'
          ctx.beginPath()
          ctx.arc(x, note.y, 32, 0, Math.PI * 2)
          ctx.stroke()
          ctx.shadowBlur = 0

          // Tail/streak effect as note approaches hit zone
          const distanceToHit = HIT_LINE_Y - note.y
          if (distanceToHit < 150 && distanceToHit > 0) {
            const tailLength = Math.min(80, 150 - distanceToHit)
            const tailGradient = ctx.createLinearGradient(x, note.y - tailLength, x, note.y)
            tailGradient.addColorStop(0, `${color.normal}00`)
            tailGradient.addColorStop(1, color.normal)
            ctx.fillStyle = tailGradient
            ctx.fillRect(x - 8, note.y - tailLength, 16, tailLength)
          }
        }
      })

      // Update and draw hit effects
      if (isPlaying && deltaTime > 0) {
        hitEffectsRef.current.forEach(particle => {
          particle.x += particle.vx * deltaTime * 60 // Scale velocity for deltaTime
          particle.y += particle.vy * deltaTime * 60
          particle.vy += 0.2 * deltaTime * 60 // gravity scaled for deltaTime
          particle.life -= 0.02 * deltaTime * 60 // life decay scaled for deltaTime
        })

        // Remove dead particles
        hitEffectsRef.current = hitEffectsRef.current.filter(p => p.life > 0)
      }

      // Draw hit effect particles
      hitEffectsRef.current.forEach(particle => {
        const size = 6 * particle.life
        ctx.fillStyle = `rgba(168, 218, 220, ${particle.life})`
        ctx.shadowBlur = 15
        ctx.shadowColor = 'rgba(168, 218, 220, 0.8)'
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0

        // Inner glow
        ctx.fillStyle = `rgba(255, 193, 204, ${particle.life * 0.8})`
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, size * 0.5, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    drawGame()

    return () => {
      if (gameAnimationRef.current) {
        cancelAnimationFrame(gameAnimationRef.current)
      }
    }
  }, [audioFile, pressedKeys])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      if (['d', 'f', 'j', 'k'].includes(key)) {
        setPressedKeys(prev => ({ ...prev, [key]: true }))

        const laneMap = { d: 0, f: 1, j: 2, k: 3 }
        const lane = laneMap[key]

        const hitNote = notesRef.current.find(note =>
          note.lane === lane &&
          !note.hit &&
          Math.abs(note.y - HIT_LINE_Y) < HIT_THRESHOLD
        )

        if (hitNote) {
          hitNote.hit = true
          // Increment combo
          comboRef.current += 1
          setCombo(comboRef.current)

          // Calculate and set multiplier
          const newMultiplier = getMultiplier(comboRef.current)
          setMultiplier(newMultiplier)

          // Increment consecutive hits
          consecutiveHitsRef.current += 1
          setConsecutiveHits(consecutiveHitsRef.current)

          // Recover health on consecutive hits (every 3 hits)
          if (consecutiveHitsRef.current % 3 === 0 && !gameOver) {
            healthRef.current = Math.min(100, healthRef.current + 2)
            setHealth(healthRef.current)
          }

          // Add score with multiplier
          setScore(prev => prev + Math.floor(100 * newMultiplier))
          notesRef.current = notesRef.current.filter(n => n.id !== hitNote.id)

          // Create hit effect
          createHitEffect(lane)
        }
      }
    }

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase()
      if (['d', 'f', 'j', 'k'].includes(key)) {
        setPressedKeys(prev => ({ ...prev, [key]: false }))
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  // Touch controls for mobile
  useEffect(() => {
    const canvas = gameCanvasRef.current
    if (!canvas) return

    const handleTouchStart = (e) => {
      e.preventDefault()
      const rect = canvas.getBoundingClientRect()
      const touches = e.touches

      for (let i = 0; i < touches.length; i++) {
        const touch = touches[i]
        const x = touch.clientX - rect.left
        const scaleX = canvas.width / rect.width
        const canvasX = x * scaleX

        // Determine which lane was tapped
        const lane = Math.floor(canvasX / LANE_WIDTH)
        if (lane >= 0 && lane < 4) {
          const keyMap = ['d', 'f', 'j', 'k']
          const key = keyMap[lane]

          setPressedKeys(prev => ({ ...prev, [key]: true }))

          // Check for note hit
          const hitNote = notesRef.current.find(note =>
            note.lane === lane &&
            !note.hit &&
            Math.abs(note.y - HIT_LINE_Y) < HIT_THRESHOLD
          )

          if (hitNote) {
            hitNote.hit = true
            // Increment combo
            comboRef.current += 1
            setCombo(comboRef.current)

            // Calculate and set multiplier
            const newMultiplier = getMultiplier(comboRef.current)
            setMultiplier(newMultiplier)

            // Increment consecutive hits
            consecutiveHitsRef.current += 1
            setConsecutiveHits(consecutiveHitsRef.current)

            // Recover health on consecutive hits (every 3 hits)
            if (consecutiveHitsRef.current % 3 === 0 && !gameOver) {
              healthRef.current = Math.min(100, healthRef.current + 2)
              setHealth(healthRef.current)
            }

            // Add score with multiplier
            setScore(prev => prev + Math.floor(100 * newMultiplier))
            notesRef.current = notesRef.current.filter(n => n.id !== hitNote.id)

            // Create hit effect
            createHitEffect(lane)
          }
        }
      }
    }

    const handleTouchEnd = (e) => {
      e.preventDefault()
      // Release all keys on touch end
      setPressedKeys({ d: false, f: false, j: false, k: false })
    }

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false })
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false })

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart)
      canvas.removeEventListener('touchend', handleTouchEnd)
    }
  }, [])

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }

    // Reset all game state
    setIsPlaying(false)
    setScore(0)
    notesRef.current = []
    setNotes([])
    setCombo(0)
    setMultiplier(1)
    comboRef.current = 0
    setHealth(100)
    healthRef.current = 100
    setGameOver(false)
    setConsecutiveHits(0)
    consecutiveHitsRef.current = 0
    setHitEffects([])
    hitEffectsRef.current = []
    setHitTexts([])
    setCountdown(null)

    // Reset audio and file state
    setAudioFile(null)
    setFileName('')
    setYoutubeUrl('')

    // Clear animation frames
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
    if (gameAnimationRef.current) {
      cancelAnimationFrame(gameAnimationRef.current)
      gameAnimationRef.current = null
    }

    // Reset refs
    nextNoteIdRef.current = 0
    nextEffectIdRef.current = 0

    // Navigate back to games page to select another song
    window.history.pushState({}, '', '/games')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <div className="rhythm-game-container">
      <h1 className="rhythm-game__title">Rhythm Game</h1>

      {isLoadingYoutube ? (
        <div className="rhythm-game__loading-state">
          <div className="rhythm-game__loading-spinner"></div>
          <p className="rhythm-game__loading-text">{loadingProgress || 'Loading song...'}</p>
        </div>
      ) : !songLoadedRef.current && !audioFile ? (
        <div className="rhythm-game__empty-state">
          <p className="rhythm-game__empty-text">Select a song from the Playlists to start playing!</p>
        </div>
      ) : (
        <div className="rhythm-game__game-area">
          <div className="rhythm-game__hud">
            <div className="rhythm-game__stat">
              <span className="rhythm-game__stat-label">Score:</span>
              <span className="rhythm-game__stat-value">{score}</span>
            </div>
            <div className="rhythm-game__stat">
              <span className="rhythm-game__stat-label">Combo:</span>
              <span className="rhythm-game__stat-value">{combo}x (×{multiplier.toFixed(1)})</span>
            </div>
            <div className="rhythm-game__stat">
              <span className="rhythm-game__stat-label">Health:</span>
              <span className="rhythm-game__stat-value">{health}%</span>
            </div>
          </div>

          <div className="rhythm-game__canvas-wrapper">
            <canvas
              ref={canvasRef}
              width={GAME_WIDTH}
              height={GAME_HEIGHT}
              className="equalizer-canvas-backdrop"
            />

              <canvas
                ref={gameCanvasRef}
                width={GAME_WIDTH}
                height={GAME_HEIGHT}
                className="rhythm-game__canvas"
              />

              {hitTexts.map(hitText => (
                <div
                  key={hitText.id}
                  className="hit-text-overlay"
                  style={{
                    left: `${(hitText.lane * LANE_WIDTH + LANE_WIDTH / 2) / GAME_WIDTH * 100}%`,
                    opacity: hitText.opacity
                  }}
                >
                  HIT!
                </div>
              ))}

            {countdown !== null && (
              <div className="rhythm-game__countdown">
                {countdown === 0 ? 'GO!' : countdown}
              </div>
            )}

            {gameState === 'gameover' && (
              <div className="rhythm-game__gameover">
                <h2>Game Over!</h2>
                <p className="rhythm-game__final-score">Final Score: {score}</p>
                <p className="rhythm-game__final-combo">Max Combo: {combo}x</p>
                <p className="rhythm-game__final-health">Final Health: {health}%</p>
                {score === highScore && score > 0 && (
                  <p className="rhythm-game__new-record">🎉 New High Score! 🎉</p>
                )}
                <button onClick={handleStop} className="rhythm-game__retry-btn">
                  Play Again
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {audioFile && (
        <audio
          ref={audioRef}
          src={audioFile}
          preload="auto"
          crossOrigin="anonymous"
        />
      )}
    </div>
  )
}

export default RhythmGame
