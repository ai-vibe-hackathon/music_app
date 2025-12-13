import { useState, useRef } from 'react'
import './Carousel.scss'

function Carousel({ title, items, type = 'song', onItemClick, size = 'normal' }) {
  const [scrollPosition, setScrollPosition] = useState(0)
  const carouselRef = useRef(null)

  const scroll = (direction) => {
    const container = carouselRef.current
    if (!container) return

    const scrollAmount = 300
    const newPosition = direction === 'left'
      ? Math.max(0, scrollPosition - scrollAmount)
      : Math.min(container.scrollWidth - container.clientWidth, scrollPosition + scrollAmount)

    container.scrollTo({
      left: newPosition,
      behavior: 'smooth'
    })
    setScrollPosition(newPosition)
  }

  const renderItem = (item) => {
    switch (type) {
      case 'playlist':
        return (
          <div
            key={item.id}
            className={`carousel-item playlist-item playlist-item-${size}`}
            onClick={() => onItemClick && onItemClick(item)}
          >
            <div className="playlist-cover">{item.cover}</div>
            <div className="playlist-info">
              <h3 className="playlist-name">{item.title}</h3>
              <p className="playlist-description">{item.description}</p>
              {item.favoritesCount !== undefined && (
                <span className="playlist-favorites">❤️ {item.favoritesCount.toLocaleString()}</span>
              )}
            </div>
          </div>
        )

      case 'song':
        return (
          <div
            key={item.id}
            className={`carousel-item carousel-song-item carousel-song-item-${size}`}
            onClick={() => onItemClick && onItemClick(item)}
          >
            <div className="carousel-song-cover-wrapper">
              {item.image ? (
                <img src={item.image} alt={item.title} className="carousel-song-cover" />
              ) : (
                <div className="carousel-song-cover-placeholder">
                  <span className="carousel-song-icon">🎵</span>
                </div>
              )}
            </div>
            <div className="carousel-song-info">
              <h3 className="carousel-song-name">{item.title}</h3>
              <p className="carousel-song-artist">{item.artist}</p>
            </div>
          </div>
        )

      case 'artist':
        return (
          <div
            key={item.id}
            className={`carousel-item carousel-artist-item carousel-artist-item-${size}`}
            onClick={() => onItemClick && onItemClick(item)}
          >
            <div className="carousel-artist-avatar">
              {item.image ? (
                <img src={item.image} alt={item.name} className="carousel-artist-image" />
              ) : (
                <span className="carousel-artist-icon">{item.icon}</span>
              )}
            </div>
            <div className="carousel-artist-info">
              <h3 className="carousel-artist-name">{item.name}</h3>
              <p className="carousel-artist-label">Artist</p>
            </div>
          </div>
        )

      case 'genre':
        return (
          <div
            key={item.id}
            className={`carousel-item genre-item genre-item-${size}`}
            onClick={() => onItemClick && onItemClick(item)}
          >
            <div className="genre-icon">{item.icon}</div>
            <div className="genre-info">
              <h3 className="genre-name">{item.name}</h3>
              <p className="genre-description">{item.description}</p>
              <span className="genre-count">{item.playlistCount} playlists</span>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const showLeftButton = scrollPosition > 0
  const showRightButton = carouselRef.current &&
    scrollPosition < carouselRef.current.scrollWidth - carouselRef.current.clientWidth - 10

  return (
    <div className={`carousel-container carousel-container-${size}`}>
      <h2 className="carousel-title">{title}</h2>
      <div className="carousel-wrapper">
        <button
          className={`carousel-nav carousel-nav-left ${!showLeftButton ? 'carousel-nav-hidden' : ''}`}
          onClick={() => scroll('left')}
          disabled={!showLeftButton}
        >
          ‹
        </button>
        <div
          ref={carouselRef}
          className="carousel-track"
          onScroll={(e) => setScrollPosition(e.target.scrollLeft)}
        >
          {items.map(item => renderItem(item))}
        </div>
        <button
          className={`carousel-nav carousel-nav-right ${!showRightButton ? 'carousel-nav-hidden' : ''}`}
          onClick={() => scroll('right')}
          disabled={!showRightButton}
        >
          ›
        </button>
      </div>
    </div>
  )
}

export default Carousel
