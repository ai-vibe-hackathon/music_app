import { useState, useRef, useEffect } from 'react'
import './RhythmGame.scss'

// Backend URL - uses environment variable in Docker, falls back to localhost
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'

function RhythmGame() {
  const [audioFile, setAudioFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [score, setScore] = useState(0)
  const [notes, setNotes] = useState([])
  const [pressedKeys, setPressedKeys] = useState({ d: false, f: false, j: false, k: false })
  const [isPlaying, setIsPlaying] = useState(false)
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [isLoadingYoutube, setIsLoadingYoutube] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState('')
  const [showSongSelection, setShowSongSelection] = useState(true)
  const [combo, setCombo] = useState(0)
  const [multiplier, setMultiplier] = useState(1)
  const [hitEffects, setHitEffects] = useState([])
  const [hitTexts, setHitTexts] = useState([])
  const [countdown, setCountdown] = useState(null)
  const [health, setHealth] = useState(100)
  const [gameOver, setGameOver] = useState(false)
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

  // Check for pre-selected song from localStorage on mount
  useEffect(() => {
    const selectedSong = localStorage.getItem('selectedSong')
    if (selectedSong) {
      try {
        const song = JSON.parse(selectedSong)
        // Clear the selected song from localStorage after reading
        localStorage.removeItem('selectedSong')

        // Auto-load the song
        if (song.youtube_url) {
          setYoutubeUrl(song.youtube_url)
          handleYoutubeLoad(song.youtube_url, `${song.name} - ${song.artist_name}`)
        }
      } catch (error) {
        console.error('Failed to load selected song:', error)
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

  const handleYoutubeLoad = async (urlOverride = null, nameOverride = null) => {
    const url = urlOverride || youtubeUrl
    if (!url.trim()) return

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
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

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
      const notesController = new AbortController()
      const notesTimeoutId = setTimeout(() => notesController.abort(), 120000) // 2 minute timeout for analysis

      const notesResponse = await fetch(`${BACKEND_URL}/generate-notes?url=${encodeURIComponent(url)}&difficulty=medium`, {
        signal: notesController.signal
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

      // Hide song selection after a brief moment to show countdown
      setTimeout(() => {
        setShowSongSelection(false)
      }, 100)

    } catch (error) {
      console.error('YouTube load failed:', error);
      if (error.name === 'AbortError') {
        alert('Request timed out. The video might be too long or the server is busy.')
      } else {
        alert('Failed to load YouTube audio. Make sure the backend server is running.')
      }
      setLoadingProgress('')
      setIsLoadingYoutube(false)
    }
  }

  const startCountdown = () => {
    setCountdown(3)
  }

  // Countdown effect
  useEffect(() => {
    if (countdown === null) return

    if (countdown === 0) {
      // Start playing
      if (audioRef.current && audioFile) {
        console.log('Countdown finished, attempting to play audio...')
        // Wait for audio to be ready before playing
        const attemptPlay = () => {
          if (audioRef.current) {
            // Check if audio has loaded enough to play
            if (audioRef.current.readyState >= 2) { // HAVE_CURRENT_DATA or higher
              console.log('Audio ready, calling play()')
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
                        .catch(e => console.error('Retry failed:', e))
                    }
                  }, 200)
                })
            } else {
              // Audio not ready yet, wait a bit and try again
              console.log('Audio not ready (readyState:', audioRef.current.readyState, '), waiting...')
              setTimeout(attemptPlay, 100)
            }
          }
        }

        attemptPlay()
        if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
          console.log('Resuming audio context...')
          audioContextRef.current.resume()
        }
      }
      setCountdown(null)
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
      {showSongSelection ? (
        <div className="full-page-song-selection">
          <h1 className="game-title">Rhythm Game</h1>
          <SongSelection
            onSongSelect={(song) => {
              setYoutubeUrl(song.youtubeUrl)
              handleYoutubeLoad(song.youtubeUrl, `${song.title} - ${song.artist}`)
            }}
            isLoading={isLoadingYoutube}
            loadingProgress={loadingProgress}
          />
        </div>
      ) : (
        <>
          <div className="game-top-bar">
            <button
              onClick={() => {
                // Stop audio
                if (audioRef.current) {
                  audioRef.current.pause()
                  audioRef.current.currentTime = 0
                  setIsPlaying(false)
                }
                // Reset game state
                setScore(0)
                setCombo(0)
                setMultiplier(1)
                setHealth(100)
                setGameOver(false)
                setCountdown(null)
                setConsecutiveHits(0)
                healthRef.current = 100
                comboRef.current = 0
                consecutiveHitsRef.current = 0
                notesRef.current = []
                hitEffectsRef.current = []
                // Go back to song selection
                setShowSongSelection(true)
                setAudioFile(null)
                setFileName('')
              }}
              className="back-to-selection-btn"
            >
              ← Back to Song Selection
            </button>
            <div className="selected-song-info-compact">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18V5l12-2v13"></path>
                <circle cx="6" cy="18" r="3"></circle>
                <circle cx="18" cy="16" r="3"></circle>
              </svg>
              <span className="selected-song-name-compact">{fileName}</span>
            </div>
          </div>

          {/* Hidden audio element */}
          {audioFile && (
            <audio
              ref={audioRef}
              src={audioFile}
              preload="auto"
              crossOrigin="anonymous"
            />
          )}

          <div className="game-and-leaderboard-wrapper">
            <div className="game-section">
            <canvas
              ref={canvasRef}
              width="337.5"
              height="600"
              className="equalizer-canvas-backdrop"
            />

            <div className="game-overlay">
              <div className="rhythm-game-header">
                <h2 className="score">Score: {score}</h2>
                <div className="health-container">
                  <div className="health-label">Health:</div>
                  <div className="health-bar-outer">
                    <div
                      className="health-bar-inner"
                      style={{
                        width: `${health}%`,
                        backgroundColor: health <= 20 ? '#FFC1CC' : health <= 50 ? '#B39CD0' : '#A8DADC',
                        boxShadow: health <= 20
                          ? '0 0 10px rgba(255, 193, 204, 0.8)'
                          : health <= 50
                            ? '0 0 10px rgba(179, 156, 208, 0.8)'
                            : '0 0 10px rgba(168, 218, 220, 0.8)',
                        transition: 'width 0.3s ease, background-color 0.3s ease'
                      }}
                    />
                  </div>
                  <div className="health-value">{health}%</div>
                </div>
              </div>

              {countdown !== null && (
                <div className="countdown-overlay">
                  <div className="countdown-number">
                    {countdown === 0 ? 'GO!' : countdown}
                  </div>
                </div>
              )}

              {combo > 0 && (
                <div className="combo-overlay">
                  <span className="combo-text">
                    {combo} Combo! × {multiplier.toFixed(1)}
                  </span>
                </div>
              )}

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

              {/* Health warning indicator */}
              {!gameOver && health <= 50 && (
                <div className="health-warning-overlay">
                  <span className="health-warning-text" style={{
                    color: health <= 20 ? '#FFC1CC' : '#B39CD0',
                    textShadow: health <= 20
                      ? '0 0 10px rgba(255, 193, 204, 0.8)'
                      : '0 0 10px rgba(179, 156, 208, 0.8)'
                  }}>
                    {getHealthState(health).message}
                  </span>
                </div>
              )}

              {/* Game Over overlay */}
              {gameOver && (
                <div className="game-over-overlay">
                  <div className="game-over-content">
                    <h2 className="game-over-title">Game Over!</h2>
                    <p className="game-over-score">Final Score: {score}</p>
                    <p className="game-over-combo">Best Combo: {combo}</p>
                    <button onClick={handleStop} className="restart-btn">
                      Play Again
                    </button>
                  </div>
                </div>
              )}

              <canvas
                ref={gameCanvasRef}
                width={GAME_WIDTH}
                height={GAME_HEIGHT}
                className="game-canvas"
              />
            </div>
          </div>
        </div>
        </>
      )}
    </div>
  )
}

export default RhythmGame
