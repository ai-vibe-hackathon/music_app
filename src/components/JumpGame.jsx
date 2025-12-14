import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import SongSelection from './SongSelection'
import './JumpGame.scss'

const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002'

function JumpGame({ onBack }) {
  const { user } = useAuth()
  const canvasRef = useRef(null)
  const audioRef = useRef(null)
  const gameLoopRef = useRef(null)

  const [gameState, setGameState] = useState('setup') // setup, countdown, playing, gameover
  const [countdown, setCountdown] = useState(null)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [accuracy, setAccuracy] = useState(100)
  const [highScore, setHighScore] = useState(0)
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [audioFile, setAudioFile] = useState(null)
  const [isLoadingSong, setIsLoadingSong] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState('')
  const [showSongSelection, setShowSongSelection] = useState(true)

  // Game state ref for access in event listeners
  const gameStateRef = useRef({
    circles: [],
    activeCircles: [],
    score: 0,
    combo: 0,
    maxCombo: 0,
    hits: { perfect: 0, great: 0, good: 0, miss: 0 },
    startTime: 0,
    currentTime: 0
  })

  // Canvas dimensions
  const CANVAS_WIDTH = 600
  const CANVAS_HEIGHT = 600
  const CIRCLE_RADIUS = 40
  const APPROACH_CIRCLE_START_RADIUS = 100
  const HIT_WINDOW_PERFECT = 50 // ms
  const HIT_WINDOW_GREAT = 100 // ms
  const HIT_WINDOW_GOOD = 150 // ms
  const APPROACH_TIME = 800 // ms before hit time when circle appears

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
          handleSongSelect({
            youtubeUrl: song.youtube_url,
            name: song.name,
            artist: song.artist_name
          })
        }
      } catch (error) {
        console.error('Failed to load selected song:', error)
      }
    }
  }, [])

  useEffect(() => {
    // Load high score
    const saved = localStorage.getItem('osu_rhythm_high_score')
    if (saved) setHighScore(parseInt(saved))
  }, [])

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score)
      localStorage.setItem('osu_rhythm_high_score', score.toString())
    }
  }, [score, highScore])

  // Handle mouse clicks
  useEffect(() => {
    const handleClick = (e) => {
      if (gameState !== 'playing') return

      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      handleCircleClick(x, y)
    }

    const canvas = canvasRef.current
    if (canvas) {
      canvas.addEventListener('click', handleClick)
      return () => canvas.removeEventListener('click', handleClick)
    }
  }, [gameState])

  const handleCircleClick = (clickX, clickY) => {
    const state = gameStateRef.current
    const currentTime = performance.now() - state.startTime

    // Find the first active circle that was clicked
    let hitCircle = null
    let hitIndex = -1

    for (let i = 0; i < state.activeCircles.length; i++) {
      const circle = state.activeCircles[i]
      const dx = clickX - circle.x
      const dy = clickY - circle.y
      const distance = Math.sqrt(dx * dx + dy * dy)

      if (distance <= CIRCLE_RADIUS + 10) {
        hitCircle = circle
        hitIndex = i
        break
      }
    }

    if (hitCircle) {
      const timingDiff = Math.abs(currentTime - hitCircle.hitTime)
      let hitType = null
      let points = 0

      if (timingDiff <= HIT_WINDOW_PERFECT) {
        hitType = 'perfect'
        points = 300
        state.hits.perfect++
      } else if (timingDiff <= HIT_WINDOW_GREAT) {
        hitType = 'great'
        points = 100
        state.hits.great++
      } else if (timingDiff <= HIT_WINDOW_GOOD) {
        hitType = 'good'
        points = 50
        state.hits.good++
      }

      if (hitType) {
        // Hit successful
        state.combo++
        state.score += points * (1 + state.combo * 0.1)
        state.maxCombo = Math.max(state.maxCombo, state.combo)

        // Mark circle as hit
        hitCircle.hit = true
        hitCircle.hitType = hitType
        hitCircle.hitTime = currentTime

        // Remove from active circles after a short delay for animation
        setTimeout(() => {
          const idx = state.activeCircles.indexOf(hitCircle)
          if (idx > -1) {
            state.activeCircles.splice(idx, 1)
          }
        }, 200)

        updateDisplayState()
      }
    } else {
      // Missed click - reset combo
      if (state.combo > 0) {
        state.combo = 0
        updateDisplayState()
      }
    }
  }

  const handleSongSelect = async (song) => {
    setIsLoadingSong(true)
    setLoadingProgress('Loading song...')
    setYoutubeUrl(song.youtubeUrl)

    try {
      setLoadingProgress('Generating hit circles...')
      const notesResponse = await fetch(
        `${BACKEND_URL}/generate-notes?url=${encodeURIComponent(song.youtubeUrl)}&difficulty=medium`
      )

      if (!notesResponse.ok) {
        throw new Error('Failed to fetch notes')
      }

      const notesData = await notesResponse.json()

      // Convert notes to hit circles with random positions
      const generatedCircles = notesData.notes.map(note => ({
        x: 100 + Math.random() * (CANVAS_WIDTH - 200),
        y: 100 + Math.random() * (CANVAS_HEIGHT - 200),
        hitTime: note.timestamp * 1000, // Convert to ms
        appearTime: note.timestamp * 1000 - APPROACH_TIME,
        hit: false,
        hitType: null,
        number: notesData.notes.indexOf(note) + 1
      }))

      gameStateRef.current.circles = generatedCircles

      // Set audio file
      setLoadingProgress('Loading audio...')
      const audioUrl = `${BACKEND_URL}/audio?url=${encodeURIComponent(song.youtubeUrl)}`
      setAudioFile(audioUrl)

      setShowSongSelection(false)
      setLoadingProgress('')
      startCountdown()
    } catch (error) {
      console.error('Error fetching song:', error)
      alert('Failed to load song. Please try again.')
      setLoadingProgress('')
    } finally {
      setIsLoadingSong(false)
    }
  }

  const startCountdown = () => {
    setGameState('countdown')
    setCountdown(3)
  }

  useEffect(() => {
    if (countdown === null) return

    if (countdown === 0) {
      startGame()
      setCountdown(null)
      return
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [countdown])

  const startGame = () => {
    setGameState('playing')
    setScore(0)
    setCombo(0)
    setMaxCombo(0)
    setAccuracy(100)

    gameStateRef.current.score = 0
    gameStateRef.current.combo = 0
    gameStateRef.current.maxCombo = 0
    gameStateRef.current.hits = { perfect: 0, great: 0, good: 0, miss: 0 }
    gameStateRef.current.activeCircles = []
    gameStateRef.current.startTime = performance.now()

    // Start audio
    if (audioRef.current && audioFile) {
      audioRef.current.play().catch(e => console.error('Audio play failed:', e))
    }

    // Start game loop
    gameLoopRef.current = requestAnimationFrame(gameLoop)
  }

  const gameLoop = (timestamp) => {
    const state = gameStateRef.current
    const currentTime = timestamp - state.startTime
    state.currentTime = currentTime

    // Add new circles that should appear now
    state.circles.forEach(circle => {
      if (!circle.addedToActive && currentTime >= circle.appearTime) {
        state.activeCircles.push(circle)
        circle.addedToActive = true
      }
    })

    // Check for missed circles
    state.activeCircles = state.activeCircles.filter(circle => {
      if (!circle.hit && currentTime > circle.hitTime + HIT_WINDOW_GOOD) {
        // Missed!
        state.hits.miss++
        state.combo = 0
        updateDisplayState()
        return false
      }
      return true
    })

    // Check if song ended
    if (audioRef.current && audioRef.current.ended) {
      endGame()
      return
    }

    render()
    gameLoopRef.current = requestAnimationFrame(gameLoop)
  }

  const updateDisplayState = () => {
    setScore(Math.floor(gameStateRef.current.score))
    setCombo(gameStateRef.current.combo)
    setMaxCombo(gameStateRef.current.maxCombo)

    const state = gameStateRef.current
    const totalHits = state.hits.perfect + state.hits.great + state.hits.good + state.hits.miss
    if (totalHits > 0) {
      const weightedHits = state.hits.perfect * 100 + state.hits.great * 66 + state.hits.good * 33
      const acc = weightedHits / (totalHits * 100)
      setAccuracy(Math.floor(acc * 100))
    }
  }

  const render = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const state = gameStateRef.current
    const currentTime = state.currentTime

    // Clear canvas with dark background
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    // Draw grid pattern
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.1)'
    ctx.lineWidth = 1
    for (let i = 0; i < CANVAS_WIDTH; i += 50) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, CANVAS_HEIGHT)
      ctx.stroke()
    }
    for (let i = 0; i < CANVAS_HEIGHT; i += 50) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(CANVAS_WIDTH, i)
      ctx.stroke()
    }

    // Draw all active circles
    state.activeCircles.forEach(circle => {
      if (circle.hit) {
        // Draw hit feedback
        drawHitFeedback(ctx, circle, currentTime)
      } else {
        // Draw approach circle
        const timeUntilHit = circle.hitTime - currentTime
        const progress = 1 - (timeUntilHit / APPROACH_TIME)
        const approachRadius = APPROACH_CIRCLE_START_RADIUS - (APPROACH_CIRCLE_START_RADIUS - CIRCLE_RADIUS) * progress

        // Approach circle (shrinking)
        ctx.strokeStyle = '#FF69B4'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.arc(circle.x, circle.y, approachRadius, 0, Math.PI * 2)
        ctx.stroke()

        // Hit circle
        ctx.fillStyle = 'rgba(139, 92, 246, 0.8)'
        ctx.beginPath()
        ctx.arc(circle.x, circle.y, CIRCLE_RADIUS, 0, Math.PI * 2)
        ctx.fill()

        // Circle border
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(circle.x, circle.y, CIRCLE_RADIUS, 0, Math.PI * 2)
        ctx.stroke()

        // Circle number
        ctx.fillStyle = '#fff'
        ctx.font = 'bold 24px Arial'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(circle.number, circle.x, circle.y)

        // Timing indicator (color changes as approach circle gets closer)
        if (timeUntilHit < 200) {
          const alpha = Math.min(1, (200 - timeUntilHit) / 200)
          ctx.fillStyle = `rgba(255, 255, 0, ${alpha * 0.3})`
          ctx.beginPath()
          ctx.arc(circle.x, circle.y, CIRCLE_RADIUS, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    })
  }

  const drawHitFeedback = (ctx, circle, currentTime) => {
    const timeSinceHit = currentTime - circle.hitTime
    const alpha = Math.max(0, 1 - timeSinceHit / 200)

    // Expanding circle effect
    const expandRadius = CIRCLE_RADIUS + (timeSinceHit / 200) * 20

    // Color based on hit type
    let color = '#fff'
    if (circle.hitType === 'perfect') color = '#FFD700'
    else if (circle.hitType === 'great') color = '#00FF00'
    else if (circle.hitType === 'good') color = '#FFA500'

    ctx.strokeStyle = color
    ctx.globalAlpha = alpha
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(circle.x, circle.y, expandRadius, 0, Math.PI * 2)
    ctx.stroke()

    // Hit text
    ctx.fillStyle = color
    ctx.font = 'bold 20px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(circle.hitType.toUpperCase(), circle.x, circle.y)

    ctx.globalAlpha = 1
  }

  const endGame = () => {
    setGameState('gameover')

    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current)
    }

    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }

    updateDisplayState()
  }

  const resetGame = () => {
    // Navigate back to games page to select another song
    window.history.pushState({}, '', '/games')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  return (
    <div className="jump-game__container">
      <button className="jump-game__back-btn" onClick={onBack}>
        ← Back to Games
      </button>

      <h1 className="jump-game__title">Rhythm Circle</h1>

      {showSongSelection && (
        <SongSelection
          onSongSelect={handleSongSelect}
          isLoading={isLoadingSong}
          loadingProgress={loadingProgress}
        />
      )}

      {!showSongSelection && gameState === 'setup' && (
        <div className="jump-game__setup">
          <div className="jump-game__instructions">
            <h3>How to Play:</h3>
            <p>• Click on circles as they appear</p>
            <p>• Time your clicks when the approach circle matches the hit circle</p>
            <p>• Perfect timing = 300 points, Great = 100 points, Good = 50 points</p>
            <p>• Build combos for bonus points!</p>
            <p>• Miss = combo reset</p>
          </div>

          <div className="jump-game__high-score">
            High Score: {highScore}
          </div>
        </div>
      )}

      {(gameState === 'countdown' || gameState === 'playing' || gameState === 'gameover') && (
        <div className="jump-game__game-area">
          <div className="jump-game__hud">
            <div className="jump-game__stat">
              <span className="jump-game__stat-label">Score:</span>
              <span className="jump-game__stat-value">{score}</span>
            </div>
            <div className="jump-game__stat">
              <span className="jump-game__stat-label">Combo:</span>
              <span className="jump-game__stat-value">{combo}x</span>
            </div>
            <div className="jump-game__stat">
              <span className="jump-game__stat-label">Accuracy:</span>
              <span className="jump-game__stat-value">{accuracy}%</span>
            </div>
          </div>

          <div className="jump-game__canvas-wrapper">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="jump-game__canvas"
            />

            {countdown !== null && (
              <div className="jump-game__countdown">
                {countdown === 0 ? 'GO!' : countdown}
              </div>
            )}

            {gameState === 'gameover' && (
              <div className="jump-game__gameover">
                <h2>Song Complete!</h2>
                <p className="jump-game__final-score">Final Score: {score}</p>
                <p className="jump-game__final-combo">Max Combo: {maxCombo}x</p>
                <p className="jump-game__accuracy">Accuracy: {accuracy}%</p>
                <div className="jump-game__hit-stats">
                  <div>Perfect: {gameStateRef.current.hits.perfect}</div>
                  <div>Great: {gameStateRef.current.hits.great}</div>
                  <div>Good: {gameStateRef.current.hits.good}</div>
                  <div>Miss: {gameStateRef.current.hits.miss}</div>
                </div>
                {score === highScore && score > 0 && (
                  <p className="jump-game__new-record">🎉 New High Score! 🎉</p>
                )}
                <button onClick={resetGame} className="jump-game__retry-btn">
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
          preload="auto"
        />
      )}
    </div>
  )
}

export default JumpGame
