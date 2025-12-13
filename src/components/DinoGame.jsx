import { useState, useRef, useEffect } from 'react'
import './DinoGame.scss'
import SongSelection from './SongSelection'
import { useCoins } from '../contexts/CoinsContext'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'

function DinoGame() {
  const { addCoins } = useCoins()
  const [gameStarted, setGameStarted] = useState(false)
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [audioFile, setAudioFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [showSongSelection, setShowSongSelection] = useState(true)
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [isLoadingYoutube, setIsLoadingYoutube] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState('')
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [countdown, setCountdown] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])

  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const audioRef = useRef(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const dataArrayRef = useRef(null)
  const previousSpectrumRef = useRef(null)
  const beatHistoryRef = useRef({
    bass: [],
    mid: [],
    high: [],
    lastBeatTime: 0
  })
  const spawnedBeatsRef = useRef(new Set()) // Track which AI beats have spawned obstacles
  const gameStateRef = useRef({
    dino: {
      x: 50,
      lane: 1, // 0 = top lane, 1 = middle lane, 2 = bottom lane
      width: 40,
      height: 50
    },
    obstacles: [],
    score: 0,
    gameSpeed: 8
  })

  const CANVAS_WIDTH = 800
  const CANVAS_HEIGHT = 400
  const LANE_HEIGHT = 100
  const LANE_Y_POSITIONS = [50, 150, 250] // Y positions for top, middle, and bottom lanes

  const SAMPLE_TRACKS = [
    {
      id: 1,
      title: 'Sample Song 1',
      artist: 'SoundHelix',
      url: '/sample1.mp3'
    },
    {
      id: 2,
      title: 'Sample Song 2',
      artist: 'SoundHelix',
      url: '/sample2.mp3'
    },
    {
      id: 3,
      title: 'Sample Song 3',
      artist: 'SoundHelix',
      url: '/sample3.mp3'
    }
  ]

  // Generate simulated leaderboard
  const generateLeaderboard = (currentScore) => {
    const names = [
      'SpeedDemon', 'DinoMaster', 'LaneSwitch', 'RhythmRunner', 'BeatDodger',
      'FastFingers', 'MusicalDino', 'GrooveRunner', 'SwiftSwap', 'TempoTracker'
    ]

    // Generate 5 random scores around the player's score
    const baseScores = [
      Math.floor(currentScore * 1.4 + Math.random() * 3000),
      Math.floor(currentScore * 1.2 + Math.random() * 2000),
      Math.floor(currentScore * 0.9 + Math.random() * 1500),
      Math.floor(currentScore * 0.75 + Math.random() * 1000),
      Math.floor(currentScore * 0.5 + Math.random() * 500)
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

  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    if (file && file.type.startsWith('audio/')) {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }

      const url = URL.createObjectURL(file)
      setAudioFile(url)
      setFileName(file.name)
      setShowSongSelection(false)
    }
  }

  const handleSampleSelect = (track) => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }

    setAudioFile(track.url)
    setFileName(`${track.title} - ${track.artist}`)
    setShowSongSelection(false)
  }

  const handleYoutubeLoad = async (urlOverride = null, nameOverride = null) => {
    const url = urlOverride || youtubeUrl
    if (!url.trim()) return

    setIsLoadingYoutube(true)
    setLoadingProgress('Fetching video info...')

    try {
      if (!url.includes('youtube.com') && !url.includes('youtu.be')) {
        alert('Please enter a valid YouTube URL')
        setIsLoadingYoutube(false)
        setLoadingProgress('')
        return
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000)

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
      setDuration(info.duration)

      // Generate beat timestamps using Madmom for obstacle spawning
      const notesController = new AbortController()
      const notesTimeoutId = setTimeout(() => notesController.abort(), 120000)

      const notesResponse = await fetch(`${BACKEND_URL}/generate-notes?url=${encodeURIComponent(url)}&difficulty=medium`, {
        signal: notesController.signal
      })
      clearTimeout(notesTimeoutId)

      let generatedBeats = []
      if (notesResponse.ok) {
        const notesData = await notesResponse.json()
        if (notesData.success) {
          // Extract unique timestamps for obstacle spawning (don't care about lanes)
          const timestamps = [...new Set(notesData.notes.map(n => n.timestamp))].sort((a, b) => a - b)
          generatedBeats = timestamps
          console.log(`Loaded ${generatedBeats.length} AI-generated beat timestamps for obstacles`)
          setLoadingProgress(`Loading audio: ${info.title}...`)
        } else {
          console.warn('Beat generation failed, will use real-time detection')
        }
      } else {
        console.warn('Beat generation endpoint failed, will use real-time detection')
      }

      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }

      const audioUrl = `${BACKEND_URL}/audio?url=${encodeURIComponent(url)}`
      setAudioFile(audioUrl)
      setFileName(nameOverride || `${info.title} - ${info.author}`)
      setYoutubeUrl('')
      setShowSongSelection(false)
      setLoadingProgress('')
      setIsLoadingYoutube(false)

      // Store AI-generated beats for obstacle spawning
      if (generatedBeats.length > 0) {
        window.aiGeneratedBeats = generatedBeats
      } else {
        window.aiGeneratedBeats = null
      }

      // Start countdown and auto-play
      startCountdown()

    } catch (error) {
      console.error('YouTube load failed:', error)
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
      setGameStarted(true)
      if (audioRef.current) {
        audioRef.current.play()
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
  }, [countdown])

  const handlePlay = () => {
    if (audioRef.current) {
      audioRef.current.play()
      setIsPlaying(true)

      // Start the game automatically when audio plays
      if (!gameStarted && !gameOver) {
        setGameStarted(true)
      }

      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume()
      }
    }
  }

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
      // Optionally pause the game too
      setGameStarted(false)
    }
  }

  const handleStop = () => {
    if (audioRef.current) {
      // Award coins based on score before resetting
      if (score > 0) {
        const coinsEarned = Math.floor(score / 50) // 1 coin per 50 points
        addCoins(coinsEarned)
      }

      audioRef.current.pause()
      audioRef.current.currentTime = 0
      setIsPlaying(false)
      setGameStarted(false)
      setGameOver(false)
      setScore(0)

      // Reset spawned beats tracking
      spawnedBeatsRef.current.clear()
    }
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

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => {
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
    const savedHighScore = localStorage.getItem('dinoHighScore')
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore))
    }
  }, [])

  // Initialize audio context and analyzer when audio is ready
  useEffect(() => {
    if (!audioRef.current || !audioFile) return

    const initAudio = () => {
      if (!audioContextRef.current) {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)()
        const analyser = audioContext.createAnalyser()
        const source = audioContext.createMediaElementSource(audioRef.current)

        analyser.fftSize = 512
        source.connect(analyser)
        analyser.connect(audioContext.destination)

        audioContextRef.current = audioContext
        analyserRef.current = analyser
        dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount)
      }
    }

    audioRef.current.addEventListener('play', initAudio)

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('play', initAudio)
      }
    }
  }, [audioFile])

  useEffect(() => {
    // Don't initialize game if song selection is showing
    if (showSongSelection) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const gameState = gameStateRef.current

    let frameCount = 0

    const resetGame = () => {
      gameState.dino.lane = 1 // Start in middle lane
      gameState.obstacles = []
      gameState.score = 0
      gameState.gameSpeed = 8
      setScore(0)
      setGameOver(false)
      spawnedBeatsRef.current.clear() // Reset AI beat tracking

      // Reset audio to beginning and start playing
      if (audioRef.current) {
        audioRef.current.currentTime = 0
        audioRef.current.play()
        setIsPlaying(true)
      }
    }

    const switchLaneUp = () => {
      if (gameStarted && !gameOver && gameState.dino.lane > 0) {
        gameState.dino.lane -= 1
      }
    }

    const switchLaneDown = () => {
      if (gameStarted && !gameOver && gameState.dino.lane < 2) {
        gameState.dino.lane += 1
      }
    }

    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault()
        if (!gameStarted) {
          setGameStarted(true)
          resetGame()
        } else if (gameOver) {
          setGameStarted(true)
          resetGame()
        }
      } else if (e.code === 'ArrowUp') {
        e.preventDefault()
        if (!gameStarted) {
          setGameStarted(true)
          resetGame()
        } else if (gameOver) {
          setGameStarted(true)
          resetGame()
        } else {
          switchLaneUp()
        }
      } else if (e.code === 'ArrowDown') {
        e.preventDefault()
        if (!gameStarted) {
          setGameStarted(true)
          resetGame()
        } else if (gameOver) {
          setGameStarted(true)
          resetGame()
        } else {
          switchLaneDown()
        }
      }
    }

    const handleClick = () => {
      if (!gameStarted) {
        setGameStarted(true)
        resetGame()
      } else if (gameOver) {
        setGameStarted(true)
        resetGame()
      }
      // Remove lane switching on click to avoid conflicts with keyboard
    }

    const spawnObstacle = (lane = null) => {
      // If lane is not specified, randomly choose one from 0-2
      const obstacleLane = lane !== null ? lane : Math.floor(Math.random() * 3)
      gameState.obstacles.push({
        x: CANVAS_WIDTH,
        lane: obstacleLane,
        width: 30,
        height: 40,
        type: 'obstacle'
      })
    }

    const checkCollision = (dino, obstacle) => {
      // Only check collision if dino and obstacle are in the same lane
      if (dino.lane !== obstacle.lane) return false

      const dinoY = LANE_Y_POSITIONS[dino.lane]
      const obstacleY = LANE_Y_POSITIONS[obstacle.lane]

      return (
        dino.x < obstacle.x + obstacle.width - 5 &&
        dino.x + dino.width - 5 > obstacle.x &&
        dinoY < obstacleY + obstacle.height - 5 &&
        dinoY + dino.height - 5 > obstacleY
      )
    }

    const detectBeat = () => {
      if (!analyserRef.current || !dataArrayRef.current) return false

      analyserRef.current.getByteFrequencyData(dataArrayRef.current)
      const dataArray = dataArrayRef.current
      const bufferLength = dataArray.length

      // Define frequency bands
      const bassData = dataArray.slice(0, 20)
      const midData = dataArray.slice(20, 50)
      const highData = dataArray.slice(80, 110)

      // Calculate average energy for each band
      const bassAvg = bassData.reduce((sum, val) => sum + val, 0) / bassData.length
      const midAvg = midData.reduce((sum, val) => sum + val, 0) / midData.length
      const highAvg = highData.reduce((sum, val) => sum + val, 0) / highData.length

      // Track spectral flux (change in spectrum)
      let spectralFlux = 0
      if (previousSpectrumRef.current) {
        for (let i = 0; i < bufferLength; i++) {
          const diff = dataArray[i] - previousSpectrumRef.current[i]
          if (diff > 0) spectralFlux += diff
        }
      }
      previousSpectrumRef.current = new Uint8Array(dataArray)

      // Update beat history
      const beatHistory = beatHistoryRef.current
      beatHistory.bass.push(bassAvg)
      beatHistory.mid.push(midAvg)
      beatHistory.high.push(highAvg)

      // Keep only last 40 frames for history
      if (beatHistory.bass.length > 40) {
        beatHistory.bass.shift()
        beatHistory.mid.shift()
        beatHistory.high.shift()
      }

      // Calculate historical averages
      const avgBass = beatHistory.bass.reduce((sum, val) => sum + val, 0) / beatHistory.bass.length
      const avgMid = beatHistory.mid.reduce((sum, val) => sum + val, 0) / beatHistory.mid.length
      const avgHigh = beatHistory.high.reduce((sum, val) => sum + val, 0) / beatHistory.high.length

      // Calculate relative energy for each band
      const bassEnergy = bassAvg / (avgBass + 1)
      const midEnergy = midAvg / (avgMid + 1)
      const highEnergy = highAvg / (avgHigh + 1)

      // Detect beat if energy spike is significant
      const beatThreshold = 1.2 // Lowered from 1.3 to make beats more sensitive
      const timeSinceLastBeat = Date.now() - beatHistory.lastBeatTime
      const minTimeBetweenBeats = 150 // Reduced from 250ms to allow more frequent obstacles

      const isBeat = (
        (bassEnergy > beatThreshold || midEnergy > beatThreshold || highEnergy > beatThreshold) &&
        spectralFlux > 500 &&
        timeSinceLastBeat > minTimeBetweenBeats
      )

      if (isBeat) {
        beatHistory.lastBeatTime = Date.now()
        return true
      }

      return false
    }

    const gameLoop = () => {
      animationRef.current = requestAnimationFrame(gameLoop)
      frameCount++

      // Clear canvas with cyberpunk black background
      ctx.fillStyle = '#0a0a0f'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Draw cyberpunk grid pattern
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)'
      ctx.lineWidth = 1
      for (let x = 0; x < CANVAS_WIDTH; x += 40) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, CANVAS_HEIGHT)
        ctx.stroke()
      }
      for (let y = 0; y < CANVAS_HEIGHT; y += 40) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(CANVAS_WIDTH, y)
        ctx.stroke()
      }

      // Draw lanes with neon glow
      ctx.strokeStyle = '#00FFFF'
      ctx.lineWidth = 2
      ctx.shadowBlur = 15
      ctx.shadowColor = '#00FFFF'

      // Top lane border (top)
      ctx.beginPath()
      ctx.moveTo(0, 25)
      ctx.lineTo(CANVAS_WIDTH, 25)
      ctx.stroke()

      // Top lane border (bottom) / Middle lane border (top)
      ctx.beginPath()
      ctx.moveTo(0, 125)
      ctx.lineTo(CANVAS_WIDTH, 125)
      ctx.stroke()

      // Middle lane border (bottom) / Bottom lane border (top)
      ctx.beginPath()
      ctx.moveTo(0, 225)
      ctx.lineTo(CANVAS_WIDTH, 225)
      ctx.stroke()

      // Bottom lane border (bottom)
      ctx.beginPath()
      ctx.moveTo(0, 325)
      ctx.lineTo(CANVAS_WIDTH, 325)
      ctx.stroke()

      // Draw lane dividers (dashed lines with magenta)
      ctx.setLineDash([10, 10])
      ctx.strokeStyle = '#FF00FF'
      ctx.shadowColor = '#FF00FF'
      ctx.shadowBlur = 10
      ctx.lineWidth = 1

      // Top-Middle divider
      ctx.beginPath()
      ctx.moveTo(0, 125)
      ctx.lineTo(CANVAS_WIDTH, 125)
      ctx.stroke()

      // Middle-Bottom divider
      ctx.beginPath()
      ctx.moveTo(0, 225)
      ctx.lineTo(CANVAS_WIDTH, 225)
      ctx.stroke()

      ctx.setLineDash([])
      ctx.shadowBlur = 0

      if (!gameStarted) {
        // Show start message with cyberpunk styling
        ctx.fillStyle = '#00FFFF'
        ctx.shadowBlur = 20
        ctx.shadowColor = '#00FFFF'
        ctx.font = 'bold 24px Orbitron, monospace'
        ctx.textAlign = 'center'
        ctx.fillText('Press SPACE to Start', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20)
        ctx.fillStyle = '#FF00FF'
        ctx.shadowColor = '#FF00FF'
        ctx.shadowBlur = 15
        ctx.font = '18px Orbitron, monospace'
        ctx.fillText('Use UP/DOWN arrows to switch lanes', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 15)
        ctx.shadowBlur = 0
      }

      if (gameStarted && !gameOver) {
        // Spawn obstacles based on AI-generated beats or real-time beat detection
        if (window.aiGeneratedBeats && window.aiGeneratedBeats.length > 0 && audioRef.current) {
          // Use AI-generated beats for precise obstacle spawning
          const currentTime = audioRef.current.currentTime
          const SPAWN_AHEAD_TIME = 2.5 // Spawn obstacles 2.5 seconds before they should hit

          window.aiGeneratedBeats.forEach((beatTime, index) => {
            if (!spawnedBeatsRef.current.has(index) && beatTime - currentTime <= SPAWN_AHEAD_TIME && beatTime > currentTime) {
              spawnedBeatsRef.current.add(index)
              // Spawn 1-2 obstacles per beat for increased difficulty
              const numObstacles = Math.random() < 0.4 ? 2 : 1
              for (let i = 0; i < numObstacles; i++) {
                spawnObstacle(Math.floor(Math.random() * 3))
              }
            }
          })
        } else {
          // Fallback to real-time beat detection
          if (detectBeat()) {
            // Spawn 1-2 obstacles per beat
            const numObstacles = Math.random() < 0.3 ? 2 : 1
            for (let i = 0; i < numObstacles; i++) {
              spawnObstacle()
            }
          }
        }

        // Update obstacles
        gameState.obstacles.forEach((obstacle, index) => {
          obstacle.x -= gameState.gameSpeed

          // Remove off-screen obstacles
          if (obstacle.x + obstacle.width < 0) {
            gameState.obstacles.splice(index, 1)
          }

          // Check collision
          if (checkCollision(gameState.dino, obstacle)) {
            setGameOver(true)
            // Stop the audio when player dies
            if (audioRef.current) {
              audioRef.current.pause()
              setIsPlaying(false)
            }
            if (gameState.score > highScore) {
              setHighScore(gameState.score)
              localStorage.setItem('dinoHighScore', gameState.score.toString())
            }
          }
        })

        // Update score
        gameState.score = Math.floor(frameCount / 10)
        setScore(gameState.score)

        // Increase difficulty
        if (frameCount % 500 === 0) {
          gameState.gameSpeed += 0.8
        }
      }

      // Draw dino with neon glow
      const dinoY = LANE_Y_POSITIONS[gameState.dino.lane]

      // Dino body with cyan neon glow
      ctx.fillStyle = '#00FFFF'
      ctx.shadowBlur = 20
      ctx.shadowColor = '#00FFFF'
      ctx.fillRect(gameState.dino.x, dinoY, gameState.dino.width, gameState.dino.height)

      // Dino eye with bright neon green
      ctx.fillStyle = '#00FF9D'
      ctx.shadowBlur = 15
      ctx.shadowColor = '#00FF9D'
      ctx.fillRect(gameState.dino.x + 30, dinoY + 10, 5, 5)

      // Dino legs (simple animation) with cyan
      const legOffset = frameCount % 20 < 10 ? 0 : 5
      ctx.fillStyle = '#00FFFF'
      ctx.shadowBlur = 15
      ctx.shadowColor = '#00FFFF'
      ctx.fillRect(gameState.dino.x + 10, dinoY + gameState.dino.height, 8, 10 + legOffset)
      ctx.fillRect(gameState.dino.x + 25, dinoY + gameState.dino.height, 8, 10 - legOffset)

      ctx.shadowBlur = 0

      // Draw obstacles with magenta neon glow
      gameState.obstacles.forEach(obstacle => {
        const obstacleY = LANE_Y_POSITIONS[obstacle.lane]
        ctx.fillStyle = '#FF00FF'
        ctx.shadowBlur = 20
        ctx.shadowColor = '#FF00FF'
        ctx.fillRect(obstacle.x, obstacleY, obstacle.width, obstacle.height)
      })
      ctx.shadowBlur = 0

      // Draw lane indicators for upcoming beats with neon green
      if (window.aiGeneratedBeats && window.aiGeneratedBeats.length > 0 && audioRef.current && gameStarted && !gameOver) {
        const currentTime = audioRef.current.currentTime
        const INDICATOR_WINDOW = 3.0 // Show indicators for beats within 3 seconds

        window.aiGeneratedBeats.forEach((beatTime) => {
          const timeUntilBeat = beatTime - currentTime

          if (timeUntilBeat > 0 && timeUntilBeat <= INDICATOR_WINDOW) {
            // Calculate position based on time (right to left movement)
            const indicatorX = CANVAS_WIDTH - 50 + ((INDICATOR_WINDOW - timeUntilBeat) / INDICATOR_WINDOW) * (CANVAS_WIDTH - 100)

            // Calculate opacity based on proximity
            const proximity = 1 - (timeUntilBeat / INDICATOR_WINDOW)
            const opacity = 0.3 + (proximity * 0.7)

            // Draw indicator line with neon green
            ctx.strokeStyle = `rgba(0, 255, 157, ${opacity})`
            ctx.shadowBlur = 15
            ctx.shadowColor = '#00FF9D'
            ctx.lineWidth = 3
            ctx.setLineDash([5, 5])
            ctx.beginPath()
            ctx.moveTo(indicatorX, 50)
            ctx.lineTo(indicatorX, 250)
            ctx.stroke()
            ctx.setLineDash([])
            ctx.shadowBlur = 0

            // Draw "SWITCH!" text when very close (< 0.5 seconds)
            if (timeUntilBeat < 0.5) {
              ctx.fillStyle = `rgba(0, 255, 157, ${opacity})`
              ctx.shadowBlur = 20
              ctx.shadowColor = '#00FF9D'
              ctx.font = 'bold 18px Orbitron, monospace'
              ctx.textAlign = 'center'
              ctx.fillText('SWITCH!', indicatorX, 30)
              ctx.shadowBlur = 0
            }
          }
        })
      }

      // Draw score with cyan neon
      ctx.fillStyle = '#00FFFF'
      ctx.shadowBlur = 15
      ctx.shadowColor = '#00FFFF'
      ctx.font = 'bold 24px Orbitron, monospace'
      ctx.textAlign = 'right'
      ctx.fillText(`HI ${highScore.toString().padStart(5, '0')} ${score.toString().padStart(5, '0')}`, CANVAS_WIDTH - 20, 30)

      ctx.shadowBlur = 0

      // Game over message with cyberpunk styling
      if (gameOver) {
        ctx.fillStyle = '#FF00FF'
        ctx.shadowBlur = 30
        ctx.shadowColor = '#FF00FF'
        ctx.font = 'bold 36px Orbitron, monospace'
        ctx.textAlign = 'center'
        ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)
        ctx.fillStyle = '#00FFFF'
        ctx.shadowColor = '#00FFFF'
        ctx.shadowBlur = 20
        ctx.font = 'bold 18px Orbitron, monospace'
        ctx.fillText('Press SPACE or Click to Restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 40)
        ctx.shadowBlur = 0
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    canvas.addEventListener('click', handleClick)
    gameLoop()

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      canvas.removeEventListener('click', handleClick)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [gameStarted, gameOver, highScore, showSongSelection])

  // Update leaderboard when score changes
  useEffect(() => {
    if (score > 0 && gameStarted) {
      setLeaderboard(generateLeaderboard(score))
    }
  }, [score, gameStarted])

  return (
    <div className="dino-game-container">
      {showSongSelection ? (
        <div className="full-page-song-selection">
          <h1 className="game-title">Dino Runner</h1>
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
          <div className="game-header">
            <h1 className="dino-game-title">Dino Runner</h1>
            <button
              onClick={() => {
                // Stop audio
                if (audioRef.current) {
                  audioRef.current.pause()
                  audioRef.current.currentTime = 0
                  setIsPlaying(false)
                }
                // Reset game state
                setGameStarted(false)
                setGameOver(false)
                setScore(0)
                setCountdown(null)
                spawnedBeatsRef.current.clear()
                gameStateRef.current.dino.lane = 0
                gameStateRef.current.obstacles = []
                gameStateRef.current.score = 0
                gameStateRef.current.gameSpeed = 5
                // Go back to song selection
                setShowSongSelection(true)
                setAudioFile(null)
                setFileName('')
              }}
              className="back-to-selection-btn"
            >
              ← Back to Song Selection
            </button>
          </div>

          <div className="selected-song">
            <div className="song-info">
              <span className="now-playing">Now Playing:</span>
              <span className="song-name">{fileName}</span>
            </div>
          </div>
          <div className="player-section">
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

          <div className="dino-game-section">
            {/* Game Content Wrapper */}
            <div className="game-content-wrapper">
              <div className="dino-game-wrapper">
                <canvas
                  ref={canvasRef}
                  width={CANVAS_WIDTH}
                  height={CANVAS_HEIGHT}
                  className="dino-canvas"
                />
                {countdown !== null && (
                  <div className="countdown-overlay">
                    <div className="countdown-number">
                      {countdown === 0 ? 'GO!' : countdown}
                    </div>
                  </div>
                )}
                {gameOver && (
                  <div className="game-over-overlay">
                    <button
                      onClick={() => {
                        setGameStarted(true)
                        // Trigger reset through a custom event or direct call
                        if (audioRef.current) {
                          audioRef.current.currentTime = 0
                          audioRef.current.play()
                          setIsPlaying(true)
                        }
                        setGameOver(false)
                        setScore(0)
                    spawnedBeatsRef.current.clear()
                    gameStateRef.current.dino.lane = 0
                    gameStateRef.current.obstacles = []
                    gameStateRef.current.score = 0
                    gameStateRef.current.gameSpeed = 5
                  }}
                  className="reset-btn"
                >
                  🔄 Restart Game
                </button>
              </div>
            )}

              <div className="dino-instructions">
                <p>Press <strong>UP/DOWN</strong> arrows to {gameOver ? 'restart and ' : ''}switch lanes • Press <strong>SPACE</strong> to {gameOver ? 'restart' : 'start'}</p>
              </div>
            </div>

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
          </div>

          {audioFile && (
            <audio
              ref={audioRef}
              src={audioFile}
              crossOrigin="anonymous"
              loop
              onError={(e) => {
                console.error('Audio playback error:', e)
              }}
            />
          )}
        </div>
      </>
      )}
    </div>
  )
}

export default DinoGame
