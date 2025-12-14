import './AdCard.scss'

// Mock ad data
const mockAds = [
  {
    id: 'ad1',
    title: 'Premium Headphones',
    description: 'Experience music like never before',
    icon: '🎧',
    cta: 'Shop Now',
    color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    id: 'ad2',
    title: 'Music Streaming Pro',
    description: 'Unlock unlimited skips & offline mode',
    icon: '⭐',
    cta: 'Upgrade',
    color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    id: 'ad3',
    title: 'Concert Tickets',
    description: 'See your favorite artists live',
    icon: '🎤',
    cta: 'Browse Events',
    color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    id: 'ad4',
    title: 'Music Lessons',
    description: 'Learn from professional musicians',
    icon: '🎸',
    cta: 'Start Learning',
    color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  },
  {
    id: 'ad5',
    title: 'Studio Equipment',
    description: 'Build your home recording studio',
    icon: '🎙️',
    cta: 'Explore Gear',
    color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
  },
  {
    id: 'ad6',
    title: 'Sound Quality Booster',
    description: 'Enhanced audio experience',
    icon: '🔊',
    cta: 'Try Free',
    color: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)'
  }
]

function AdCard({ adIndex }) {
  // Rotate through ads based on index
  const ad = mockAds[adIndex % mockAds.length]

  return (
    <div className="ad-card-container">
      <div className="ad-label">Sponsored</div>
      <div
        className="ad-card"
        style={{ background: ad.color }}
        onClick={() => {
          console.log(`Ad clicked: ${ad.title}`)
        }}
      >
        <div className="ad-icon">{ad.icon}</div>
        <div className="ad-content">
          <h3 className="ad-title">{ad.title}</h3>
          <p className="ad-description">{ad.description}</p>
          <button className="ad-cta-btn">{ad.cta}</button>
        </div>
        <div className="ad-shimmer"></div>
      </div>
    </div>
  )
}

export default AdCard
