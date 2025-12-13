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
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const keysPressed = useRef({ left: false, right: false })

  const [gameState, setGameState] = useState('setup') // setup, countdown, playing, gameover
  const [countdown, setCountdown] = useState(null)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [audioFile, setAudioFile] = useState(null)
  const [blocks, setBlocks] = useState([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoadingSong, setIsLoadingSong] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState('')
  const [showSongSelection, setShowSongSelection] = useState(true)

  // Game state ref for access in event listeners
  const gameStateRef = useRef({
    player: {
      x: 150, // Center horizontally
      y: 500, // Start near bottom
      width: 40,
      height: 40,
      currentLane: 0, // 0 = left, 1 = right
      isJumping: false,
      jumpProgress: 0
    },
    blocks: [],
    score: 0,
    combo: 0,
    nextBlockIndex: 0,
    gameSpeed: 2,
    lastFrameTime: 0
  })

  // Canvas dimensions (portrait)
  const CANVAS_WIDTH = 400
  const CANVAS_HEIGHT = 700
  const LANE_WIDTH = CANVAS_WIDTH / 2
  const BLOCK_HEIGHT = 60
  const BLOCK_WIDTH = LANE_WIDTH - 40

  useEffect(() => {
    // Load high score
    const saved = localStorage.getItem('jump_game_high_score')
    if (saved) setHighScore(parseInt(saved))
  }, [])

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score)
      localStorage.setItem('jump_game_high_score', score.toString())
    }
  }, [score, highScore])

  // Handle keyboard input for horizontal movement
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== 'playing') return

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressed.current.left = true
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressed.current.right = true
      }
    }

    const handleKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressed.current.left = false
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressed.current.right = false
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [gameState])

  const handleJump = (targetLane) => {
    const state = gameStateRef.current

    if (state.player.isJumping) return

    // Check if there's a block to jump to
    const nextBlock = state.blocks[state.nextBlockIndex]

    if (!nextBlock) return

    // Check if the block is close enough and in the right lane
    const blockDistance = nextBlock.y - state.player.y

    if (blockDistance > -100 && blockDistance < 100) {
      if (nextBlock.lane === targetLane) {
        // Correct jump!
        state.player.isJumping = true
        state.player.jumpProgress = 0
        state.player.currentLane = targetLane

        state.score += 100
        state.combo += 1
        state.nextBlockIndex += 1

        setScore(state.score)
        setCombo(state.combo)

        // Increase speed slightly
        state.gameSpeed = Math.min(4, state.gameSpeed + 0.02)
      } else {
        // Wrong lane - game over!
        endGame()
      }
    }
  }

  const handleSongSelect = async (song) => {
    setIsLoadingSong(true)
    setLoadingProgress('Loading song...')
    setYoutubeUrl(song.youtubeUrl)

    try {
      setLoadingProgress('Generating rhythm blocks...')
      // Fetch notes from backend - using medium difficulty by default
      const notesResponse = await fetch(
        `${BACKEND_URL}/generate-notes?url=${encodeURIComponent(song.youtubeUrl)}&difficulty=medium`
      )

      if (!notesResponse.ok) {
        throw new Error('Failed to fetch notes')
      }

      const notesData = await notesResponse.json()

      // Convert notes to blocks (only use lane 0 and 1 for 2-lane game)
      const generatedBlocks = notesData.notes
        .map(note => ({
          lane: note.lane % 2, // Map to 2 lanes
          y: -note.timestamp * 100, // Convert timestamp to y position
          timestamp: note.timestamp,
          hit: false
        }))
        .sort((a, b) => b.y - a.y) // Sort by y position (earliest first)

      gameStateRef.current.blocks = generatedBlocks
      setBlocks(generatedBlocks)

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

  // Countdown effect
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

    gameStateRef.current.score = 0
    gameStateRef.current.combo = 0
    gameStateRef.current.nextBlockIndex = 0
    gameStateRef.current.player.y = 500
    gameStateRef.current.gameSpeed = 2

    // Start audio
    if (audioRef.current && audioFile) {
      audioRef.current.play().catch(e => console.error('Audio play failed:', e))
      setIsPlaying(true)
    }

    // Start game loop
    gameLoopRef.current = requestAnimationFrame(gameLoop)
  }

  const gameLoop = (timestamp) => {
    const state = gameStateRef.current
    const deltaTime = timestamp - state.lastFrameTime
    state.lastFrameTime = timestamp

    // Handle horizontal movement with keyboard
    const moveSpeed = 4
    if (keysPressed.current.left) {
      state.player.x = Math.max(20, state.player.x - moveSpeed)
    }
    if (keysPressed.current.right) {
      state.player.x = Math.min(CANVAS_WIDTH - 20, state.player.x + moveSpeed)
    }

    // Update player jump animation
    if (state.player.isJumping) {
      state.player.jumpProgress += deltaTime * 0.005

      if (state.player.jumpProgress >= 1) {
        state.player.isJumping = false
        state.player.jumpProgress = 0

        // Move player to the block
        const block = state.blocks[state.nextBlockIndex - 1]
        if (block) {
          state.player.y = block.y
        }
      }
    }

    // Move blocks upward
    state.blocks.forEach(block => {
      block.y += state.gameSpeed
    })

    // Check if we've passed too many blocks without hitting them
    const currentBlock = state.blocks[state.nextBlockIndex]
    if (currentBlock && currentBlock.y > state.player.y + 150) {
      // Missed a block - game over
      endGame()
      return
    }

    // Check if song ended
    if (audioRef.current && audioRef.current.ended) {
      endGame()
      return
    }

    render()
    gameLoopRef.current = requestAnimationFrame(gameLoop)
  }

  const render = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const state = gameStateRef.current

    // Clear canvas
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    // Draw lanes
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.2)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(CANVAS_WIDTH / 2, 0)
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT)
    ctx.stroke()

    // Draw blocks
    state.blocks.forEach((block, index) => {
      const x = block.lane * LANE_WIDTH + 20
      const y = block.y

      // Only draw visible blocks
      if (y > -BLOCK_HEIGHT && y < CANVAS_HEIGHT) {
        const isNext = index === state.nextBlockIndex

        ctx.fillStyle = isNext
          ? 'rgba(16, 185, 129, 0.8)'
          : 'rgba(110, 231, 183, 0.4)'

        ctx.fillRect(x, y, BLOCK_WIDTH, BLOCK_HEIGHT)

        // Draw block border
        ctx.strokeStyle = isNext
          ? 'rgba(16, 185, 129, 1)'
          : 'rgba(110, 231, 183, 0.6)'
        ctx.lineWidth = 2
        ctx.strokeRect(x, y, BLOCK_WIDTH, BLOCK_HEIGHT)

        // Draw arrow indicator for next block
        if (isNext) {
          ctx.fillStyle = '#fff'
          ctx.font = 'bold 24px Arial'
          ctx.textAlign = 'center'
          ctx.fillText(block.lane === 0 ? '←' : '→', x + BLOCK_WIDTH / 2, y + BLOCK_HEIGHT / 2 + 8)
        }
      }
    })

    // Draw player
    const playerX = state.player.currentLane * LANE_WIDTH + LANE_WIDTH / 2
    let playerY = state.player.y

    // Apply jump animation
    if (state.player.isJumping) {
      const progress = state.player.jumpProgress
      const jumpHeight = 100 * Math.sin(progress * Math.PI)
      playerY -= jumpHeight
    }

    // Player body (emoji style)
    ctx.fillStyle = '#8B5CF6'
    ctx.beginPath()
    ctx.arc(playerX, playerY, 20, 0, Math.PI * 2)
    ctx.fill()

    // Player face
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 20px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('😊', playerX, playerY + 7)
  }

  const endGame = () => {
    setGameState('gameover')
    setIsPlaying(false)

    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current)
    }

    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }

    // Save score/stats here if needed
  }

  const resetGame = () => {
    setGameState('setup')
    setScore(0)
    setCombo(0)
    setYoutubeUrl('')
    setAudioFile(null)
    setShowSongSelection(true)
    gameStateRef.current.blocks = []
    gameStateRef.current.nextBlockIndex = 0
  }

  return (
    <div className="jump-game__container">
      <button className="jump-game__back-btn" onClick={onBack}>
        ← Back to Games
      </button>

      <h1 className="jump-game__title">Jump Rhythm</h1>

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
            <p>• Press LEFT ARROW or A to jump left</p>
            <p>• Press RIGHT ARROW or D to jump right</p>
            <p>• Jump onto blocks in rhythm with the music</p>
            <p>• Wrong key press = Game Over!</p>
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
              <span className="jump-game__stat-label">High:</span>
              <span className="jump-game__stat-value">{highScore}</span>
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
                <h2>Game Over!</h2>
                <p className="jump-game__final-score">Final Score: {score}</p>
                <p className="jump-game__final-combo">Max Combo: {combo}x</p>
                {score === highScore && score > 0 && (
                  <p className="jump-game__new-record">🎉 New High Score! 🎉</p>
                )}
                <button onClick={resetGame} className="jump-game__retry-btn">
                  Play Again
                </button>
              </div>
            )}
          </div>

          <div className="jump-game__controls">
            <button
              className="jump-game__control-btn jump-game__control-btn--left"
              onClick={() => handleJump(0)}
              disabled={gameState !== 'playing'}
            >
              ← LEFT
            </button>
            <button
              className="jump-game__control-btn jump-game__control-btn--right"
              onClick={() => handleJump(1)}
              disabled={gameState !== 'playing'}
            >
              RIGHT →
            </button>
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
