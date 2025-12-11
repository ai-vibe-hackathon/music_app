import { useState, useRef, useEffect } from 'react'

function App() {
  const [audioFile, setAudioFile] = useState(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [score, setScore] = useState(0)
  const [notes, setNotes] = useState([])
  const [pressedKeys, setPressedKeys] = useState({ q: false, w: false, o: false, p: false })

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

  const GAME_HEIGHT = 400
  const GAME_WIDTH = 800
  const LANE_WIDTH = GAME_WIDTH / 4
  const HIT_LINE_Y = GAME_HEIGHT - 80
  const NOTE_HEIGHT = 20
  const NOTE_SPEED = 2
  const HIT_THRESHOLD = 30

  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    if (file && file.type.startsWith('audio/')) {
      const url = URL.createObjectURL(file)
      setAudioFile(url)
      setScore(0)
      setNotes([])
      notesRef.current = []
    }
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => setDuration(audio.duration)

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
    }
  }, [audioFile])

  useEffect(() => {
    if (!audioFile || !audioRef.current) return

    const audioContext = new (window.AudioContext || window.webkitAudioContext)()
    const analyser = audioContext.createAnalyser()
    analyser.fftSize = 256

    const source = audioContext.createMediaElementSource(audioRef.current)
    source.connect(analyser)
    analyser.connect(audioContext.destination)

    audioContextRef.current = audioContext
    analyserRef.current = analyser
    sourceRef.current = source

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      if (audioContext.state !== 'closed') {
        audioContext.close()
      }
    }
  }, [audioFile])

  useEffect(() => {
    const canvas = canvasRef.current
    const analyser = analyserRef.current
    if (!canvas || !analyser) return

    const ctx = canvas.getContext('2d')
    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw)

      analyser.getByteFrequencyData(dataArray)

      ctx.fillStyle = 'rgb(20, 20, 20)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const barWidth = (canvas.width / bufferLength) * 2.5
      let barHeight
      let x = 0

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height

        const red = (barHeight / canvas.height) * 255
        const green = 100
        const blue = 255 - red

        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight)

        x += barWidth + 1
      }
    }

    draw()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [audioFile])

  // Generate notes based on beat
  useEffect(() => {
    if (!audioFile || !audioRef.current) return

    let noteInterval

    const generateNote = () => {
      const lane = Math.floor(Math.random() * 4)
      const newNote = {
        id: nextNoteIdRef.current++,
        lane,
        y: 0,
        hit: false
      }
      notesRef.current = [...notesRef.current, newNote]
      setNotes([...notesRef.current])
    }

    const startGenerating = () => {
      noteInterval = setInterval(generateNote, 800)
    }

    if (audioRef.current) {
      audioRef.current.addEventListener('play', startGenerating)
      audioRef.current.addEventListener('pause', () => {
        if (noteInterval) clearInterval(noteInterval)
      })
    }

    return () => {
      if (noteInterval) clearInterval(noteInterval)
    }
  }, [audioFile])

  // Game rendering loop
  useEffect(() => {
    const canvas = gameCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')

    const drawGame = () => {
      gameAnimationRef.current = requestAnimationFrame(drawGame)

      ctx.fillStyle = '#1a1a1a'
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)

      // Draw lanes
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = '#444'
        ctx.lineWidth = 2
        ctx.strokeRect(i * LANE_WIDTH, 0, LANE_WIDTH, GAME_HEIGHT)
      }

      // Draw hit line
      ctx.strokeStyle = '#00ff00'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(0, HIT_LINE_Y)
      ctx.lineTo(GAME_WIDTH, HIT_LINE_Y)
      ctx.stroke()

      // Draw lane labels
      const labels = ['Q', 'W', 'O', 'P']
      ctx.fillStyle = '#fff'
      ctx.font = 'bold 24px Arial'
      ctx.textAlign = 'center'
      for (let i = 0; i < 4; i++) {
        const x = i * LANE_WIDTH + LANE_WIDTH / 2
        ctx.fillText(labels[i], x, GAME_HEIGHT - 30)

        if (pressedKeys[labels[i].toLowerCase()]) {
          ctx.fillStyle = 'rgba(0, 255, 0, 0.3)'
          ctx.fillRect(i * LANE_WIDTH, HIT_LINE_Y - 40, LANE_WIDTH, 80)
          ctx.fillStyle = '#fff'
        }
      }

      // Update and draw notes
      const audio = audioRef.current
      const isPlaying = audio && !audio.paused

      if (isPlaying) {
        notesRef.current.forEach(note => {
          if (!note.hit) {
            note.y += NOTE_SPEED
          }
        })

        notesRef.current = notesRef.current.filter(note => {
          if (note.y > GAME_HEIGHT) {
            return false
          }
          return true
        })
      }

      notesRef.current.forEach(note => {
        if (!note.hit) {
          const x = note.lane * LANE_WIDTH + LANE_WIDTH / 2 - 40
          ctx.fillStyle = '#ff3366'
          ctx.fillRect(x, note.y, 80, NOTE_HEIGHT)
          ctx.strokeStyle = '#ff99aa'
          ctx.lineWidth = 2
          ctx.strokeRect(x, note.y, 80, NOTE_HEIGHT)
        }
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
      if (['q', 'w', 'o', 'p'].includes(key)) {
        setPressedKeys(prev => ({ ...prev, [key]: true }))

        const laneMap = { q: 0, w: 1, o: 2, p: 3 }
        const lane = laneMap[key]

        const hitNote = notesRef.current.find(note =>
          note.lane === lane &&
          !note.hit &&
          Math.abs(note.y - HIT_LINE_Y) < HIT_THRESHOLD
        )

        if (hitNote) {
          hitNote.hit = true
          setScore(prev => prev + 100)
          notesRef.current = notesRef.current.filter(n => n.id !== hitNote.id)
        }
      }
    }

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase()
      if (['q', 'w', 'o', 'p'].includes(key)) {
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

  const handlePlay = () => {
    if (audioRef.current) {
      audioRef.current.play()
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume()
      }
    }
  }

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause()
    }
  }

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      setScore(0)
      notesRef.current = []
      setNotes([])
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

  return (
    <div style={{ padding: '20px' }}>
      <h1>Audio Player</h1>

      <div style={{ marginTop: '20px' }}>
        <input
          type="file"
          accept="audio/*"
          onChange={handleFileUpload}
        />
      </div>

      {audioFile && (
        <div style={{ marginTop: '20px' }}>
          <audio ref={audioRef} src={audioFile} />

          <div style={{ marginBottom: '10px' }}>
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleScrub}
              style={{ width: '100%' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button onClick={handlePlay}>Play</button>
            <button onClick={handlePause}>Pause</button>
            <button onClick={handleStop}>Stop</button>
          </div>

          <canvas
            ref={canvasRef}
            width="800"
            height="200"
            style={{
              width: '100%',
              maxWidth: '800px',
              border: '1px solid #333',
              borderRadius: '4px',
              backgroundColor: '#141414',
              marginBottom: '20px'
            }}
          />

          <div style={{ marginBottom: '10px' }}>
            <h2 style={{ margin: '0 0 10px 0' }}>Score: {score}</h2>
            <p style={{ margin: '0', fontSize: '14px', color: '#888' }}>
              Press Q, W, O, P when notes reach the green line
            </p>
          </div>

          <canvas
            ref={gameCanvasRef}
            width={GAME_WIDTH}
            height={GAME_HEIGHT}
            style={{
              width: '100%',
              maxWidth: '800px',
              border: '2px solid #333',
              borderRadius: '4px',
              backgroundColor: '#1a1a1a'
            }}
          />
        </div>
      )}
    </div>
  )
}

export default App
