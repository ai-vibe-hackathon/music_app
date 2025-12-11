import './Games.css'

function Games({ onGameSelect }) {
  const games = [
    {
      id: 'rhythm-game',
      title: 'Rhythm Rush',
      description: 'A Guitar Hero inspired rhythm game. Hit the notes in sync with the music!',
      thumbnail: '🎸',
      color: 'linear-gradient(135deg, #ec4899 0%, #a855f7 100%)'
    },
    {
      id: 'dino-game',
      title: 'Dino Runner',
      description: 'Jump over obstacles in this endless runner! How far can you go?',
      thumbnail: '🦖',
      color: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)'
    }
  ]

  return (
    <div className="games-container">
      <h1 className="games-title">Available Games</h1>
      <div className="games-grid">
        {games.map((game) => (
          <div
            key={game.id}
            className="game-card"
            onClick={() => onGameSelect(game.id)}
            style={{ background: game.color }}
          >
            <div className="game-thumbnail">{game.thumbnail}</div>
            <h3 className="game-title">{game.title}</h3>
            <p className="game-description">{game.description}</p>
            <button className="play-btn">Play Now →</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Games
