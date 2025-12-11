import { useState, useRef, useEffect } from 'react'
import './DinoGame.css'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3002'

function DinoGame() {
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
  const gameStateRef = useRef({
    dino: {
      x: 50,
      y: 200,
      width: 40,
      height: 50,
      velocityY: 0,
      isJumping: false
    },
    obstacles: [],
    score: 0,
    gameSpeed: 5,
    gravity: 0.6,
    jumpStrength: -12
  })

  const CANVAS_WIDTH = 800
  const CANVAS_HEIGHT = 300
  const GROUND_Y = 250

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

  const handleYoutubeLoad = async () => {
    if (!youtubeUrl.trim()) return

    setIsLoadingYoutube(true)
    setLoadingProgress('Fetching video info...')

    try {
      if (!youtubeUrl.includes('youtube.com') && !youtubeUrl.includes('youtu.be')) {
        alert('Please enter a valid YouTube URL')
        setIsLoadingYoutube(false)
        setLoadingProgress('')
        return
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000)

      const infoResponse = await fetch(`${BACKEND_URL}/info?url=${encodeURIComponent(youtubeUrl)}`, {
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
      setLoadingProgress(`Loading: ${info.title}...`)

      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }

      const audioUrl = `${BACKEND_URL}/audio?url=${encodeURIComponent(youtubeUrl)}`
      setAudioFile(audioUrl)
      setFileName(`${info.title} - ${info.author}`)
      setYoutubeUrl('')
      setShowSongSelection(false)
      setLoadingProgress('')

    } catch (error) {
      console.error('YouTube load failed:', error)
      if (error.name === 'AbortError') {
        alert('Request timed out. The video might be too long or the server is busy.')
      } else {
        alert('Failed to load YouTube audio. Make sure the backend server is running.')
      }
      setLoadingProgress('')
    }
    setIsLoadingYoutube(false)
  }

  const handlePlay = () => {
    if (audioRef.current) {
      audioRef.current.play()
      setIsPlaying(true)
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume()
      }
    }
  }

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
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
      gameState.dino.y = 200
      gameState.dino.velocityY = 0
      gameState.dino.isJumping = false
      gameState.obstacles = []
      gameState.score = 0
      gameState.gameSpeed = 5
      setScore(0)
      setGameOver(false)
    }

    const jump = () => {
      if (!gameState.dino.isJumping && gameStarted && !gameOver) {
        gameState.dino.velocityY = gameState.jumpStrength
        gameState.dino.isJumping = true
      }
    }

    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault()
        if (!gameStarted) {
          setGameStarted(true)
          resetGame()
        } else if (gameOver) {
          setGameStarted(true)
          resetGame()
        } else {
          jump()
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
      } else {
        jump()
      }
    }

    const spawnObstacle = () => {
      const types = ['cactus', 'bird']
      const type = types[Math.floor(Math.random() * types.length)]

      gameState.obstacles.push({
        x: CANVAS_WIDTH,
        y: type === 'bird' ? GROUND_Y - 80 : GROUND_Y - 30,
        width: type === 'bird' ? 35 : 20,
        height: type === 'bird' ? 25 : 30,
        type
      })
    }

    const checkCollision = (dino, obstacle) => {
      return (
        dino.x < obstacle.x + obstacle.width - 5 &&
        dino.x + dino.width - 5 > obstacle.x &&
        dino.y < obstacle.y + obstacle.height - 5 &&
        dino.y + dino.height - 5 > obstacle.y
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
      const beatThreshold = 1.3
      const timeSinceLastBeat = Date.now() - beatHistory.lastBeatTime
      const minTimeBetweenBeats = 250 // ms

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

      // Clear canvas
      ctx.fillStyle = '#f7f7f7'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Draw ground
      ctx.strokeStyle = '#535353'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, GROUND_Y)
      ctx.lineTo(CANVAS_WIDTH, GROUND_Y)
      ctx.stroke()

      if (!gameStarted) {
        // Show start message
        ctx.fillStyle = '#535353'
        ctx.font = '20px monospace'
        ctx.textAlign = 'center'
        ctx.fillText('Press SPACE or Click to Start', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)
      }

      if (gameStarted && !gameOver) {
        // Update dino physics
        gameState.dino.velocityY += gameState.gravity
        gameState.dino.y += gameState.dino.velocityY

        // Ground collision
        if (gameState.dino.y >= 200) {
          gameState.dino.y = 200
          gameState.dino.velocityY = 0
          gameState.dino.isJumping = false
        }

        // Spawn obstacles based on beat detection
        if (detectBeat()) {
          spawnObstacle()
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
          gameState.gameSpeed += 0.5
        }
      }

      // Draw dino
      ctx.fillStyle = '#535353'

      // Dino body
      ctx.fillRect(gameState.dino.x, gameState.dino.y, gameState.dino.width, gameState.dino.height)

      // Dino eye
      ctx.fillStyle = '#fff'
      ctx.fillRect(gameState.dino.x + 30, gameState.dino.y + 10, 5, 5)

      // Dino legs (simple animation)
      if (!gameState.dino.isJumping) {
        const legOffset = frameCount % 20 < 10 ? 0 : 5
        ctx.fillStyle = '#535353'
        ctx.fillRect(gameState.dino.x + 10, gameState.dino.y + gameState.dino.height, 8, 10 + legOffset)
        ctx.fillRect(gameState.dino.x + 25, gameState.dino.y + gameState.dino.height, 8, 10 - legOffset)
      }

      // Draw obstacles
      gameState.obstacles.forEach(obstacle => {
        ctx.fillStyle = '#535353'
        if (obstacle.type === 'cactus') {
          // Draw cactus
          ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
          ctx.fillRect(obstacle.x + 5, obstacle.y - 10, 5, 15)
        } else {
          // Draw bird
          ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
          // Wings
          const wingY = frameCount % 20 < 10 ? obstacle.y - 5 : obstacle.y + 5
          ctx.fillRect(obstacle.x + 5, wingY, 10, 3)
          ctx.fillRect(obstacle.x + 20, wingY, 10, 3)
        }
      })

      // Draw score
      ctx.fillStyle = '#535353'
      ctx.font = '20px monospace'
      ctx.textAlign = 'right'
      ctx.fillText(`HI ${highScore.toString().padStart(5, '0')} ${score.toString().padStart(5, '0')}`, CANVAS_WIDTH - 20, 30)

      // Game over message
      if (gameOver) {
        ctx.fillStyle = '#535353'
        ctx.font = '30px monospace'
        ctx.textAlign = 'center'
        ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)
        ctx.font = '16px monospace'
        ctx.fillText('Press SPACE or Click to Restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30)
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

  return (
    <div className="dino-game-container">
      <h1 className="dino-game-title">Dino Runner</h1>

      {showSongSelection ? (
        <div className="song-selection">
          <h2 className="selection-title">Choose Your Background Music</h2>

          <div className="youtube-section">
            <h3 className="section-title">From YouTube</h3>
            <div className="youtube-input-group">
              <input
                type="text"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="Paste YouTube URL here..."
                className="youtube-input"
                disabled={isLoadingYoutube}
              />
              <button
                onClick={handleYoutubeLoad}
                disabled={isLoadingYoutube || !youtubeUrl.trim()}
                className="load-btn"
              >
                {isLoadingYoutube ? 'Loading...' : 'Load'}
              </button>
            </div>
            {loadingProgress && (
              <p className="loading-text">{loadingProgress}</p>
            )}
          </div>

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="upload-section">
            <h3 className="section-title">Upload Your Own</h3>
            <label className="upload-btn">
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              Choose Audio File
            </label>
          </div>

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="samples-section">
            <h3 className="section-title">Sample Tracks</h3>
            <div className="samples-grid">
              {SAMPLE_TRACKS.map((track) => (
                <button
                  key={track.id}
                  onClick={() => handleSampleSelect(track)}
                  className="sample-card"
                >
                  <div className="sample-icon">🎵</div>
                  <div className="sample-info">
                    <div className="sample-title">{track.title}</div>
                    <div className="sample-artist">{track.artist}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="selected-song">
            <div className="song-info">
              <span className="now-playing">Now Playing:</span>
              <span className="song-name">{fileName}</span>
            </div>
            <button
              onClick={() => setShowSongSelection(true)}
              className="change-song-btn"
            >
              ← Change Song
            </button>
          </div>

          {audioFile && (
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

              <div className="controls">
                <button
                  onClick={handlePlay}
                  className={`control-btn ${isPlaying ? 'active' : ''}`}
                  disabled={isPlaying}
                >
                  ▶ Play
                </button>
                <button
                  onClick={handlePause}
                  className={`control-btn ${!isPlaying && currentTime > 0 ? 'active' : ''}`}
                  disabled={!isPlaying}
                >
                  ⏸ Pause
                </button>
                <button onClick={handleStop} className="control-btn">⏹ Stop</button>
              </div>
            </div>
          )}

          <div className="dino-game-wrapper">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="dino-canvas"
            />
          </div>
          <div className="dino-instructions">
            <p>Press <strong>SPACE</strong> or <strong>Click</strong> to jump</p>
          </div>
        </>
      )}

      {audioFile && (
        <audio
          ref={audioRef}
          src={audioFile}
          loop
          onError={(e) => {
            console.error('Audio playback error:', e)
            alert('Failed to play audio file')
          }}
        />
      )}
    </div>
  )
}

export default DinoGame
