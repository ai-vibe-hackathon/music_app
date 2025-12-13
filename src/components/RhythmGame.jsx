import { useState, useRef, useEffect } from 'react'
import './RhythmGame.scss'
import SongSelection from './SongSelection'
import { useCoins } from '../contexts/CoinsContext'

// Backend URL - uses environment variable in Docker, falls back to localhost
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'

function RhythmGame() {
  const { addCoins } = useCoins()
  const [audioFile, setAudioFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [score, setScore] = useState(0)
  const [notes, setNotes] = useState([])
  const [pressedKeys, setPressedKeys] = useState({ q: false, w: false, e: false })
  const [isPlaying, setIsPlaying] = useState(false)
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [isLoadingYoutube, setIsLoadingYoutube] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState('')
  const [showSongSelection, setShowSongSelection] = useState(true)
  const [combo, setCombo] = useState(0)
  const [multiplier, setMultiplier] = useState(1)
  const [hitEffects, setHitEffects] = useState([])
  const [hitText, setHitText] = useState(null)
  const [countdown, setCountdown] = useState(null)
  const [health, setHealth] = useState(100)
  const [gameOver, setGameOver] = useState(false)
  const [consecutiveHits, setConsecutiveHits] = useState(0)
  const [leaderboard, setLeaderboard] = useState([])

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

  // Generate simulated leaderboard
  const generateLeaderboard = (currentScore) => {
    const names = [
      'RhythmMaster', 'BeatKing', 'MelodyQueen', 'NoteNinja', 'ComboChamp',
      'ScoreHero', 'MusicPro', 'GrooveGod', 'SoundSage', 'TempoTitan'
    ]

    // Generate 5 random scores around the player's score
    const baseScores = [
      Math.floor(currentScore * 1.3 + Math.random() * 5000),
      Math.floor(currentScore * 1.15 + Math.random() * 3000),
      Math.floor(currentScore * 0.95 + Math.random() * 2000),
      Math.floor(currentScore * 0.8 + Math.random() * 1000),
      Math.floor(currentScore * 0.6 + Math.random() * 500)
    ]

    const leaderboardData = baseScores.map((score, index) => ({
      rank: index + 1,
      name: names[Math.floor(Math.random() * names.length)],
      score: score,
      isPlayer: false
    }))

    // Add player to leaderboard
    leaderboardData.push({
      rank: 0,
      name: 'You',
      score: currentScore,
      isPlayer: true
    })

    // Sort by score and assign ranks
    leaderboardData.sort((a, b) => b.score - a.score)
    leaderboardData.forEach((entry, index) => {
      entry.rank = index + 1
    })

    // Return top 5
    return leaderboardData.slice(0, 5)
  }

  const GAME_HEIGHT = 700
  const GAME_WIDTH = 393.75  // 700 * 9/16 for 9:16 aspect ratio
  const LANE_WIDTH = GAME_WIDTH / 3
  const HIT_LINE_Y = GAME_HEIGHT - 60
  const NOTE_HEIGHT = 15
  const FALL_TIME = 3 // seconds it takes for note to fall from top to hit line
  const NOTE_SPEED = HIT_LINE_Y / FALL_TIME // pixels per second (not per frame)
  const HIT_THRESHOLD = 25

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

    // Show hit text
    setHitText({ lane, opacity: 1 })
    setTimeout(() => setHitText(null), 300)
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
      setDuration(info.duration || 30) // Set duration from info or default to 30s for mock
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
      setShowSongSelection(false)
      setCombo(0)
      setMultiplier(1)
      comboRef.current = 0
      setLoadingProgress('')
      setIsLoadingYoutube(false)

      // Wait a bit for the audio element to be created and source to start loading
      setTimeout(() => {
        startCountdown()
      }, 500)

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
        // Wait for audio to be ready before playing
        const attemptPlay = () => {
          if (audioRef.current) {
            // Check if audio has loaded enough to play
            if (audioRef.current.readyState >= 2) { // HAVE_CURRENT_DATA or higher
              audioRef.current.play().catch(error => {
                console.error('Failed to play audio:', error)
                // Retry one more time after a short delay
                setTimeout(() => {
                  if (audioRef.current && audioRef.current.readyState >= 2) {
                    audioRef.current.play().catch(e => console.error('Retry failed:', e))
                  }
                }, 200)
              })
            } else {
              // Audio not ready yet, wait a bit and try again
              console.log('Audio not ready, waiting...')
              setTimeout(attemptPlay, 100)
            }
          }
        }

        attemptPlay()
        setIsPlaying(true)
        if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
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
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => {
      // Only update duration if it's a valid number
      if (!isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration)
      }
    }

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
    }
  }, [audioFile])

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
      animationTime += 0.02

      analyser.getByteFrequencyData(dataArray)

      ctx.fillStyle = 'rgb(10, 10, 15)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const barCount = 120 // Increased number of bars for better coverage
      const step = Math.floor(bufferLength / barCount)

      // Get current combo colors
      const colors = getComboColors(comboRef.current)

      // Calculate average intensity for bass and overall energy
      const bassRange = Math.floor(bufferLength * 0.1)
      const bassAvg = dataArray.slice(0, bassRange).reduce((a, b) => a + b, 0) / bassRange / 255

      // Draw circular bar equalizer around the circumference
      const baseRadius = radius * 0.65 // Inner circle radius
      const maxBarHeight = radius * 0.35 // Maximum bar length

      // Draw each bar - use <= to include the final bar for full 360 coverage
      for (let i = 0; i <= barCount; i++) {
        const dataIndex = (i * step) % bufferLength
        const value = dataArray[dataIndex] || 0

        // Calculate bar height based on audio data
        const normalizedValue = value / 255
        const barHeight = normalizedValue * maxBarHeight

        // Calculate angle for this bar - start from 12 o'clock position and distribute evenly around full circle
        const angle = (i / barCount) * Math.PI * 2 * radius

        // Calculate bar width to fill the circumference with larger gaps
        const barWidth = (Math.PI * 2 * baseRadius) / barCount
        const innerX = centerX + Math.cos(angle) * baseRadius
        const innerY = centerY + Math.sin(angle) * baseRadius
        const outerX = centerX + Math.cos(angle) * (baseRadius + barHeight)
        const outerY = centerY + Math.sin(angle) * (baseRadius + barHeight)

        // Draw bar as a line with rounded caps
        ctx.beginPath()
        ctx.moveTo(innerX, innerY)
        ctx.lineTo(outerX, outerY)

        // Color gradient based on intensity
        const barAlpha = 0.6 + normalizedValue * 0.4
        ctx.strokeStyle = `${colors.color2}${barAlpha})`
        ctx.lineWidth = barWidth
        ctx.lineCap = 'round'
        ctx.stroke()

        // Add glow effect for high values
        if (normalizedValue > 0.5) {
          ctx.shadowBlur = 10
          ctx.shadowColor = colors.glow
          ctx.stroke()
          ctx.shadowBlur = 0
        }
      }

      // Draw base circle outline
      ctx.beginPath()
      ctx.arc(centerX, centerY, baseRadius, 0, Math.PI * 2)
      ctx.strokeStyle = `${colors.color3}0.3)`
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw inner filled circle for contrast
      ctx.beginPath()
      ctx.arc(centerX, centerY, baseRadius * 0.7, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(10, 10, 15, 0.9)'
      ctx.fill()

      // Draw animated center circle with rhythm-reactive pulsing effect
      const avgValue = dataArray.reduce((a, b) => a + b, 0) / bufferLength
      const pulseEffect = (avgValue / 255) * 0.3 + (bassAvg * 0.2) + 1
      const innerRadius = radius * 0.2 * pulseEffect

      ctx.beginPath()
      ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2)
      const centerGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, innerRadius)
      centerGradient.addColorStop(0, `${colors.color3}1)`)
      centerGradient.addColorStop(0.6, `${colors.color1}0.8)`)
      centerGradient.addColorStop(1, `${colors.color1}0.3)`)
      ctx.fillStyle = centerGradient
      ctx.fill()

      // Add rhythm-reactive glow effect to center
      ctx.shadowBlur = 20 + avgValue / 255 * 30 + bassAvg * 20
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

      // Draw lanes
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.25)'
        ctx.lineWidth = 1
        ctx.strokeRect(i * LANE_WIDTH, 0, LANE_WIDTH, GAME_HEIGHT)
      }

      // Draw hit line with health-based color
      ctx.strokeStyle = healthState.state === 'critical' ? healthState.color : '#A8DADC'
      ctx.lineWidth = 3
      ctx.shadowBlur = 10
      ctx.shadowColor = healthState.state === 'critical' ? healthState.borderColor : 'rgba(168, 218, 220, 0.6)'
      ctx.beginPath()
      ctx.moveTo(0, HIT_LINE_Y)
      ctx.lineTo(GAME_WIDTH, HIT_LINE_Y)
      ctx.stroke()
      ctx.shadowBlur = 0

      // Draw lane labels
      const labels = ['Q', 'W', 'E']
      ctx.fillStyle = '#E4E4E4'
      ctx.font = 'bold 16px Arial'
      ctx.textAlign = 'center'
      for (let i = 0; i < 3; i++) {
        const x = i * LANE_WIDTH + LANE_WIDTH / 2
        ctx.fillText(labels[i], x, GAME_HEIGHT - 20)

        if (pressedKeys[labels[i].toLowerCase()]) {
          ctx.fillStyle = 'rgba(168, 218, 220, 0.25)'
          ctx.fillRect(i * LANE_WIDTH, HIT_LINE_Y - 40, LANE_WIDTH, 80)
          ctx.fillStyle = '#E4E4E4'
        }
      }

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
          if (note.y > GAME_HEIGHT) {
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
          const x = note.lane * LANE_WIDTH + LANE_WIDTH / 2 - 40

          // Soft pink/lavender note gradient
          const gradient = ctx.createLinearGradient(x, note.y, x + 80, note.y + NOTE_HEIGHT)
          gradient.addColorStop(0, '#FFC1CC')
          gradient.addColorStop(1, '#B39CD0')
          ctx.fillStyle = gradient
          ctx.fillRect(x, note.y, 80, NOTE_HEIGHT)

          // Glowing border
          ctx.strokeStyle = '#FFC1CC'
          ctx.lineWidth = 2
          ctx.shadowBlur = 8
          ctx.shadowColor = 'rgba(255, 193, 204, 0.6)'
          ctx.strokeRect(x, note.y, 80, NOTE_HEIGHT)
          ctx.shadowBlur = 0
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
      if (['q', 'w', 'e'].includes(key)) {
        setPressedKeys(prev => ({ ...prev, [key]: true }))

        const laneMap = { q: 0, w: 1, e: 2 }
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

          // Increase health on consecutive hits (every 5 hits)
          if (consecutiveHitsRef.current % 5 === 0 && !gameOver) {
            healthRef.current = Math.min(100, healthRef.current + 5)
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
      if (['q', 'w', 'e'].includes(key)) {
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
        if (lane >= 0 && lane < 3) {
          const keyMap = ['q', 'w', 'e']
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

            // Increase health on consecutive hits (every 5 hits)
            if (consecutiveHitsRef.current % 5 === 0 && !gameOver) {
              healthRef.current = Math.min(100, healthRef.current + 5)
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
      setPressedKeys({ q: false, w: false, e: false })
    }

    canvas.addEventListener('touchstart', handleTouchStart, { passive: false })
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false })

    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart)
      canvas.removeEventListener('touchend', handleTouchEnd)
    }
  }, [])

  // Update leaderboard when score changes
  useEffect(() => {
    if (score > 0) {
      setLeaderboard(generateLeaderboard(score))
    }
  }, [score])

  const handleStop = () => {
    if (audioRef.current) {
      // Award coins based on score before resetting
      if (score > 0) {
        const coinsEarned = Math.floor(score / 100) // 1 coin per 100 points
        addCoins(coinsEarned)
      }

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
    setCurrentTime(0)
    setDuration(0)
    setHitEffects([])
    hitEffectsRef.current = []
    setHitText(null)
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

    // Show song selection screen again
    setShowSongSelection(true)
  }

  const handleScrub = (event) => {
    const newTime = parseFloat(event.target.value)
    if (audioRef.current) {
      audioRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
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

          <div className="game-section">
            <canvas
              ref={canvasRef}
              width="337.5"
              height="600"
              className="equalizer-canvas-backdrop"
            />

            {/* Leaderboard */}
            {leaderboard.length > 0 && (
              <div className="leaderboard">
                <h3 className="leaderboard-title">Top 5</h3>
                <div className="leaderboard-entries">
                  {leaderboard.map((entry, index) => (
                    <div
                      key={index}
                      className={`leaderboard-entry ${entry.isPlayer ? 'player-entry' : ''}`}
                    >
                      <span className="entry-rank">#{entry.rank}</span>
                      <span className="entry-name">{entry.name}</span>
                      <span className="entry-score">{entry.score.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="game-overlay">
              <div className="game-header">
                <h2 className="score">Score: {score}</h2>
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

              {hitText && (
                <div
                  className="hit-text-overlay"
                  style={{
                    left: `${(hitText.lane * LANE_WIDTH + LANE_WIDTH / 2) / GAME_WIDTH * 100}%`,
                    opacity: hitText.opacity
                  }}
                >
                  HIT!
                </div>
              )}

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

          <div className="player-section">
          {audioFile && (
            <audio
              ref={audioRef}
              src={audioFile}
              crossOrigin="anonymous"
              preload="auto"
              onError={(e) => {
                console.error('Audio error event:', e)
                console.error('Audio error details:', {
                  src: audioRef.current?.src,
                  error: audioRef.current?.error,
                  networkState: audioRef.current?.networkState,
                  readyState: audioRef.current?.readyState
                })
                if (audioRef.current?.error) {
                  console.error('Media error code:', audioRef.current.error.code)
                  console.error('Media error message:', audioRef.current.error.message)
                }
              }}
              onCanPlay={() => {
                console.log('Audio can play - readyState:', audioRef.current?.readyState)
              }}
              onLoadStart={() => {
                console.log('Audio load started:', audioFile)
              }}
              onLoadedData={() => {
                console.log('Audio data loaded')
              }}
            />
          )}

          <div className="scrubber-container">
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleScrub}
              className="scrubber"
            />
            <div className="time-display">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>

        </>
      )}
    </div>
  )
}

export default RhythmGame
