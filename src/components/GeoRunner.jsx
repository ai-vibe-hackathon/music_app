import { useState, useRef, useEffect, useCallback } from 'react'
import './GeoRunner.scss'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'

function GeoRunner() {
  const [gameState, setGameState] = useState('setup') // setup, countdown, playing, gameover
  const [gameStarted, setGameStarted] = useState(false)
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [audioFile, setAudioFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [isLoadingYoutube, setIsLoadingYoutube] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [countdown, setCountdown] = useState(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const audioRef = useRef(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const dataArrayRef = useRef(null)
  const previousSpectrumRef = useRef(null)
  const abortControllerRef = useRef(null)
  const beatHistoryRef = useRef({
    bass: [],
    mid: [],
    high: [],
    lastBeatTime: 0
  })
  const spawnedBeatsRef = useRef(new Set())
  const hasLoadedFromLocalStorageRef = useRef(false)
  const gameStateRef = useRef({
    player: {
      x: 100,
      y: 300,
      width: 35,
      height: 35,
      velocityY: 0,
      isJumping: false,
      rotation: 0
    },
    obstacles: [],
    score: 0,
    gameSpeed: 6,
    gravity: 0.8,
    jumpPower: -15,
    groundY: 300
  })

  const CANVAS_WIDTH = 800
  const CANVAS_HEIGHT = 400
  const GROUND_Y = 340
  const CEILING_Y = 40

  // Check for pre-selected song from localStorage on mount
  useEffect(() => {
    console.log('🎮 GeoRunner component mounted, checking localStorage...')
    console.log('🔒 hasLoadedFromLocalStorageRef.current:', hasLoadedFromLocalStorageRef.current)

    // Only load once, even if component remounts (React Strict Mode)
    if (hasLoadedFromLocalStorageRef.current) {
      console.log('⏭️ Already loaded from localStorage, skipping')
      return
    }

    const selectedSong = localStorage.getItem('selectedSong')
    console.log('📦 localStorage.selectedSong:', selectedSong)

    if (selectedSong) {
      try {
        const song = JSON.parse(selectedSong)
        console.log('🎵 Parsed song data:', song)

        // Mark as loaded IMMEDIATELY to prevent duplicate loads
        hasLoadedFromLocalStorageRef.current = true

        // Clear localStorage after marking as loaded
        localStorage.removeItem('selectedSong')

        // Auto-load the song - store in state for handleYoutubeLoad to process
        if (song.youtube_url) {
          console.log('🎬 Setting YouTube URL for auto-load:', song.youtube_url)
          setYoutubeUrl(song.youtube_url)
          setFileName(`${song.name} - ${song.artist_name}`)

          // Trigger load by setting a flag that will be processed after handleYoutubeLoad is defined
          setTimeout(() => {
            console.log('⚡ Triggering auto-load via setTimeout')
            const loadButton = document.querySelector('.youtube-load-button')
            if (loadButton) {
              loadButton.click()
            } else {
              // Fallback: manually trigger the load
              const url = song.youtube_url
              const name = `${song.name} - ${song.artist_name}`
              console.log('⚡ Manually calling fetch for:', url)

              // Inline version of handleYoutubeLoad for auto-load
              ;(async () => {
                setIsLoadingYoutube(true)
                setLoadingProgress('Fetching video info...')

                try {
                  const BACKEND_URL = 'http://localhost:3002'
                  const infoResponse = await fetch(`${BACKEND_URL}/info?url=${encodeURIComponent(url)}`)
                  if (!infoResponse.ok) {
                    throw new Error('Failed to fetch video info')
                  }

                  const info = await infoResponse.json()
                  setLoadingProgress(`Analyzing: ${info.title}...`)

                  const notesResponse = await fetch(`${BACKEND_URL}/generate-notes?url=${encodeURIComponent(url)}&difficulty=medium`)
                  let generatedBeats = []
                  if (notesResponse.ok) {
                    const notesData = await notesResponse.json()
                    if (notesData.success) {
                      const timestamps = [...new Set(notesData.notes.map(n => n.timestamp))].sort((a, b) => a - b)
                      generatedBeats = timestamps
                      setLoadingProgress(`Loading audio: ${info.title}...`)
                    }
                  }

                  const audioUrl = `${BACKEND_URL}/audio?url=${encodeURIComponent(url)}`
                  setAudioFile(audioUrl)
                  setFileName(name)
                  setYoutubeUrl('')
                  setLoadingProgress('')
                  setIsLoadingYoutube(false)

                  if (generatedBeats.length > 0) {
                    window.aiGeneratedBeats = generatedBeats
                  } else {
                    window.aiGeneratedBeats = null
                  }

                  setGameState('countdown')
                  setCountdown(3)
                } catch (error) {
                  console.error('Auto-load failed:', error)
                  setLoadingProgress('')
                  setIsLoadingYoutube(false)
                }
              })()
            }
          }, 500)
        } else {
          console.warn('⚠️ No youtube_url in song data')
        }
      } catch (error) {
        console.error('❌ Failed to load selected song:', error)
      }
    } else {
      console.log('ℹ️ No selectedSong in localStorage')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Cleanup: abort any pending requests on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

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
    }
  }

  const handleSampleSelect = (track) => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }

    setAudioFile(track.url)
    setFileName(`${track.title} - ${track.artist}`)
  }

  const startCountdown = useCallback(() => {
    setGameState('countdown')
    setCountdown(3)
  }, [])

  const handleYoutubeLoad = useCallback(async (urlOverride = null, nameOverride = null) => {
    const url = urlOverride || youtubeUrl
    console.log('🔄 handleYoutubeLoad called with URL:', url, 'nameOverride:', nameOverride)

    if (!url.trim()) {
      console.warn('⚠️ Empty URL, aborting')
      return
    }

    // Abort any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    // Create new abort controller for this request
    abortControllerRef.current = new AbortController()
    const controller = abortControllerRef.current

    setIsLoadingYoutube(true)
    setLoadingProgress('Fetching video info...')
    console.log('📡 Fetching video info from backend...')

    try {
      if (!url.includes('youtube.com') && !url.includes('youtu.be')) {
        alert('Please enter a valid YouTube URL')
        setIsLoadingYoutube(false)
        setLoadingProgress('')
        return
      }

      const timeoutId = setTimeout(() => {
        if (abortControllerRef.current === controller) {
          controller.abort()
        }
      }, 30000)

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

      const notesTimeoutId = setTimeout(() => {
        if (abortControllerRef.current === controller) {
          controller.abort()
        }
      }, 120000)

      const notesResponse = await fetch(`${BACKEND_URL}/generate-notes?url=${encodeURIComponent(url)}&difficulty=medium`, {
        signal: controller.signal
      })
      clearTimeout(notesTimeoutId)

      let generatedBeats = []
      if (notesResponse.ok) {
        const notesData = await notesResponse.json()
        if (notesData.success) {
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
      setLoadingProgress('')
      setIsLoadingYoutube(false)

      if (generatedBeats.length > 0) {
        window.aiGeneratedBeats = generatedBeats
      } else {
        window.aiGeneratedBeats = null
      }

      startCountdown()

    } catch (error) {
      console.error('YouTube load failed:', error)

      // Only show error if this controller is still the active one
      if (abortControllerRef.current === controller) {
        if (error.name === 'AbortError') {
          alert('Request timed out. The video might be too long or the server is busy.')
        } else {
          alert('Failed to load YouTube audio. Make sure the backend server is running.')
        }
        setLoadingProgress('')
        setIsLoadingYoutube(false)
      }
    }
  }, [youtubeUrl, startCountdown])

  useEffect(() => {
    if (countdown === null) return

    if (countdown === 0) {
      setGameState('playing')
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
      setGameStarted(false)
    }
  }

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      setIsPlaying(false)
      setGameStarted(false)
      setGameOver(false)
      setScore(0)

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
    const savedHighScore = localStorage.getItem('rhythmRunnerHighScore')
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore))
    }
  }, [])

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
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const gameState = gameStateRef.current

    let frameCount = 0

    const resetGame = () => {
      gameState.player.y = GROUND_Y
      gameState.player.velocityY = 0
      gameState.player.isJumping = false
      gameState.player.rotation = 0
      gameState.obstacles = []
      gameState.score = 0
      gameState.gameSpeed = 6
      setScore(0)
      setGameOver(false)
      spawnedBeatsRef.current.clear()

      if (audioRef.current) {
        audioRef.current.currentTime = 0
        audioRef.current.play()
        setIsPlaying(true)
      }
    }

    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault()
        if (!gameStarted) {
          setGameStarted(true)
          resetGame()
        } else if (gameOver) {
          setGameStarted(true)
          resetGame()
        } else {
          gameState.player.isJumping = true
        }
      }
    }

    const handleKeyUp = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault()
        gameState.player.isJumping = false
      }
    }

    let isMouseDown = false

    const handleMouseDown = (e) => {
      e.preventDefault()
      isMouseDown = true
      if (!gameStarted) {
        setGameStarted(true)
        resetGame()
      } else if (gameOver) {
        setGameStarted(true)
        resetGame()
      } else {
        gameState.player.isJumping = true
      }
    }

    const handleMouseUp = (e) => {
      e.preventDefault()
      isMouseDown = false
      gameState.player.isJumping = false
    }

    const spawnObstacle = (type = 'spike') => {
      const obstacleType = type || (Math.random() < 0.5 ? 'spike' : 'block')

      if (obstacleType === 'spike') {
        gameState.obstacles.push({
          x: CANVAS_WIDTH,
          y: GROUND_Y,
          width: 30,
          height: 30,
          type: 'spike'
        })
      } else {
        const height = 40 + Math.floor(Math.random() * 60)
        gameState.obstacles.push({
          x: CANVAS_WIDTH,
          y: GROUND_Y - height,
          width: 40,
          height: height,
          type: 'block'
        })
      }
    }

    const checkCollision = (player, obstacle) => {
      const padding = 3

      return (
        player.x + padding < obstacle.x + obstacle.width - padding &&
        player.x + player.width - padding > obstacle.x + padding &&
        player.y + padding < obstacle.y + obstacle.height - padding &&
        player.y + player.height - padding > obstacle.y + padding
      )
    }

    const detectBeat = () => {
      if (!analyserRef.current || !dataArrayRef.current) return false

      analyserRef.current.getByteFrequencyData(dataArrayRef.current)
      const dataArray = dataArrayRef.current
      const bufferLength = dataArray.length

      const bassData = dataArray.slice(0, 20)
      const midData = dataArray.slice(20, 50)
      const highData = dataArray.slice(80, 110)

      const bassAvg = bassData.reduce((sum, val) => sum + val, 0) / bassData.length
      const midAvg = midData.reduce((sum, val) => sum + val, 0) / midData.length
      const highAvg = highData.reduce((sum, val) => sum + val, 0) / highData.length

      let spectralFlux = 0
      if (previousSpectrumRef.current) {
        for (let i = 0; i < bufferLength; i++) {
          const diff = dataArray[i] - previousSpectrumRef.current[i]
          if (diff > 0) spectralFlux += diff
        }
      }
      previousSpectrumRef.current = new Uint8Array(dataArray)

      const beatHistory = beatHistoryRef.current
      beatHistory.bass.push(bassAvg)
      beatHistory.mid.push(midAvg)
      beatHistory.high.push(highAvg)

      if (beatHistory.bass.length > 40) {
        beatHistory.bass.shift()
        beatHistory.mid.shift()
        beatHistory.high.shift()
      }

      const avgBass = beatHistory.bass.reduce((sum, val) => sum + val, 0) / beatHistory.bass.length
      const avgMid = beatHistory.mid.reduce((sum, val) => sum + val, 0) / beatHistory.mid.length
      const avgHigh = beatHistory.high.reduce((sum, val) => sum + val, 0) / beatHistory.high.length

      const bassEnergy = bassAvg / (avgBass + 1)
      const midEnergy = midAvg / (avgMid + 1)
      const highEnergy = highAvg / (avgHigh + 1)

      const beatThreshold = 1.2
      const timeSinceLastBeat = Date.now() - beatHistory.lastBeatTime
      const minTimeBetweenBeats = 150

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

      // Dark background
      ctx.fillStyle = '#0a0a0f'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Grid pattern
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

      // Ground and ceiling with neon glow
      ctx.fillStyle = '#00FFFF'
      ctx.shadowBlur = 20
      ctx.shadowColor = '#00FFFF'
      ctx.fillRect(0, GROUND_Y + 35, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y - 35)

      ctx.fillStyle = '#FF00FF'
      ctx.shadowColor = '#FF00FF'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CEILING_Y)
      ctx.shadowBlur = 0

      if (!gameStarted) {
        ctx.fillStyle = '#00FFFF'
        ctx.shadowBlur = 20
        ctx.shadowColor = '#00FFFF'
        ctx.font = 'bold 24px Orbitron, monospace'
        ctx.textAlign = 'center'
        ctx.fillText('Press SPACE or CLICK to Start', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20)
        ctx.fillStyle = '#FF00FF'
        ctx.shadowColor = '#FF00FF'
        ctx.shadowBlur = 15
        ctx.font = '18px Orbitron, monospace'
        ctx.fillText('Hold to fly, release to fall', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 15)
        ctx.shadowBlur = 0
      }

      if (gameStarted && !gameOver) {
        // Spawn obstacles
        if (window.aiGeneratedBeats && window.aiGeneratedBeats.length > 0 && audioRef.current) {
          const currentTime = audioRef.current.currentTime
          const SPAWN_AHEAD_TIME = 2.5

          window.aiGeneratedBeats.forEach((beatTime, index) => {
            if (!spawnedBeatsRef.current.has(index) && beatTime - currentTime <= SPAWN_AHEAD_TIME && beatTime > currentTime) {
              spawnedBeatsRef.current.add(index)
              const numObstacles = Math.random() < 0.3 ? 2 : 1
              for (let i = 0; i < numObstacles; i++) {
                spawnObstacle(Math.random() < 0.6 ? 'spike' : 'block')
              }
            }
          })
        } else {
          if (detectBeat()) {
            const numObstacles = Math.random() < 0.2 ? 2 : 1
            for (let i = 0; i < numObstacles; i++) {
              spawnObstacle()
            }
          }
        }

        // Apply gravity and jump
        if (gameState.player.isJumping) {
          gameState.player.velocityY = gameState.jumpPower
        } else {
          gameState.player.velocityY += gameState.gravity
        }

        gameState.player.y += gameState.player.velocityY

        // Rotation effect
        if (gameState.player.isJumping) {
          gameState.player.rotation = Math.min(gameState.player.rotation + 5, 45)
        } else {
          gameState.player.rotation = Math.max(gameState.player.rotation - 5, -45)
        }

        // Ground and ceiling collision
        if (gameState.player.y >= GROUND_Y) {
          gameState.player.y = GROUND_Y
          gameState.player.velocityY = 0
        }
        if (gameState.player.y <= CEILING_Y) {
          setGameOver(true)
          setGameState('gameover')
          if (audioRef.current) {
            audioRef.current.pause()
            setIsPlaying(false)
          }
          if (gameState.score > highScore) {
            setHighScore(gameState.score)
            localStorage.setItem('rhythmRunnerHighScore', gameState.score.toString())
          }
        }

        // Update obstacles
        gameState.obstacles.forEach((obstacle, index) => {
          obstacle.x -= gameState.gameSpeed

          if (obstacle.x + obstacle.width < 0) {
            gameState.obstacles.splice(index, 1)
          }

          if (checkCollision(gameState.player, obstacle)) {
            setGameOver(true)
            setGameState('gameover')
            if (audioRef.current) {
              audioRef.current.pause()
              setIsPlaying(false)
            }
            if (gameState.score > highScore) {
              setHighScore(gameState.score)
              localStorage.setItem('rhythmRunnerHighScore', gameState.score.toString())
            }
          }
        })

        // Update score
        gameState.score = Math.floor(frameCount / 10)
        setScore(gameState.score)

        // Increase difficulty
        if (frameCount % 500 === 0) {
          gameState.gameSpeed += 0.5
        }
      }

      // Draw player cube with rotation
      ctx.save()
      ctx.translate(gameState.player.x + gameState.player.width / 2, gameState.player.y + gameState.player.height / 2)
      ctx.rotate((gameState.player.rotation * Math.PI) / 180)

      // Cube body
      ctx.fillStyle = '#00FFFF'
      ctx.shadowBlur = 25
      ctx.shadowColor = '#00FFFF'
      ctx.fillRect(-gameState.player.width / 2, -gameState.player.height / 2, gameState.player.width, gameState.player.height)

      // Inner cube detail
      ctx.fillStyle = '#0a0a0f'
      ctx.shadowBlur = 0
      ctx.fillRect(-gameState.player.width / 4, -gameState.player.height / 4, gameState.player.width / 2, gameState.player.height / 2)

      ctx.restore()

      // Draw obstacles
      gameState.obstacles.forEach(obstacle => {
        if (obstacle.type === 'spike') {
          // Draw triangle spike
          ctx.fillStyle = '#FF00FF'
          ctx.shadowBlur = 20
          ctx.shadowColor = '#FF00FF'
          ctx.beginPath()
          ctx.moveTo(obstacle.x + obstacle.width / 2, obstacle.y)
          ctx.lineTo(obstacle.x, obstacle.y + obstacle.height)
          ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height)
          ctx.closePath()
          ctx.fill()
        } else {
          // Draw block
          ctx.fillStyle = '#FF00FF'
          ctx.shadowBlur = 20
          ctx.shadowColor = '#FF00FF'
          ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
        }
      })
      ctx.shadowBlur = 0

      // Draw score
      ctx.fillStyle = '#00FFFF'
      ctx.shadowBlur = 15
      ctx.shadowColor = '#00FFFF'
      ctx.font = 'bold 24px Orbitron, monospace'
      ctx.textAlign = 'right'
      ctx.fillText(`HI ${highScore.toString().padStart(5, '0')} ${score.toString().padStart(5, '0')}`, CANVAS_WIDTH - 20, 30)
      ctx.shadowBlur = 0

      // Game over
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
    window.addEventListener('keyup', handleKeyUp)
    canvas.addEventListener('mousedown', handleMouseDown)
    canvas.addEventListener('mouseup', handleMouseUp)
    canvas.addEventListener('mouseleave', handleMouseUp)
    gameLoop()

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      canvas.removeEventListener('mousedown', handleMouseDown)
      canvas.removeEventListener('mouseup', handleMouseUp)
      canvas.removeEventListener('mouseleave', handleMouseUp)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [gameStarted, gameOver, highScore])

  return (
    <div className="geo-runner-container">
      <button
        className="geo-runner__back-btn"
        onClick={() => {
          // Stop audio
          if (audioRef.current) {
            audioRef.current.pause()
            audioRef.current.currentTime = 0
            setIsPlaying(false)
          }
          // Navigate back to games page
          window.history.pushState({}, '', '/games')
          window.dispatchEvent(new PopStateEvent('popstate'))
        }}
      >
        ← Back to Games
      </button>

      <h1 className="geo-runner-header">Rhythm Runner</h1>

      {gameState === 'setup' && (
        <div className="geo-runner__setup">
          <div className="geo-runner-instructions">
            <h3>How to Play:</h3>
            <p>• Hold SPACE or CLICK to fly upward</p>
            <p>• Release to fall downward</p>
            <p>• Avoid hitting the ceiling or obstacles</p>
            <p>• Obstacles spawn to the beat of the music</p>
            <p>• Survive as long as possible!</p>
          </div>

          <div className="geo-runner__high-score">
            High Score: {highScore}
          </div>
        </div>
      )}

      {(gameState === 'countdown' || gameState === 'playing' || gameState === 'gameover') && (
        <div className="geo-runner__game-area">
          <div className="geo-runner__hud">
            <div className="geo-runner__stat">
              <span className="geo-runner__stat-label">Score:</span>
              <span className="geo-runner__stat-value">{score}</span>
            </div>
          </div>

          <div className="geo-runner__canvas-wrapper">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="georunner-canvas"
            />

            {countdown !== null && (
              <div className="geo-runner__countdown">
                {countdown === 0 ? 'GO!' : countdown}
              </div>
            )}

            {gameState === 'gameover' && (
              <div className="geo-runner__gameover">
                <h2>Game Over!</h2>
                <p className="geo-runner__final-score">Final Score: {score}</p>
                {score === highScore && score > 0 && (
                  <p className="geo-runner__new-record">🎉 New High Score! 🎉</p>
                )}
                <button
                  onClick={() => {
                    // Navigate back to games page to select another song
                    window.history.pushState({}, '', '/games')
                    window.dispatchEvent(new PopStateEvent('popstate'))
                  }}
                  className="geo-runner__retry-btn"
                >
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
          crossOrigin="anonymous"
          loop
          onError={(e) => {
            console.error('Audio playback error:', e.target.error)
            alert(`Audio loading failed. Error: ${e.target.error?.message || 'Unknown error'}. Please try a different song.`)
            setAudioFile(null)
            setFileName('')
          }}
        />
      )}
    </div>
  )
}

export default GeoRunner
