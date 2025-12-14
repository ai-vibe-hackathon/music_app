# Badge & Title Display Feature Implementation

## ✅ Completed

### 1. Database Schema
- **File**: `/server/migrations/010_create_user_displayed_rewards.sql`
- **Table**: `user_displayed_rewards`
  - `user_id` (UUID) - foreign key to users
  - `displayed_badge_id` (VARCHAR) - selected badge ID
  - `displayed_title_id` (VARCHAR) - selected title ID
  - Unique constraint per user
  - Automatic timestamps

### 2. Backend API
- **File**: `/server/routes/displayedRewards.js`
- **Endpoints**:
  - `GET /api/displayed-rewards/:userId` - Get user's displayed rewards
  - `POST /api/displayed-rewards/:userId` - Update displayed rewards
- **Added to server.js**: Route integrated

## 🚧 Remaining Tasks

### 3. Profile Rewards Tab UI
**File**: `/src/pages/Profile.jsx` (Rewards Tab Section)

**Features to Add**:
- Add "Set as Display" button/checkbox to each badge and title card
- Show visual indicator for currently selected badge/title
- Call API on selection change
- Fetch displayed rewards on component mount

**UI Design**:
```jsx
// For each badge card
<div className="reward-card">
  <div className="reward-icon">{badge.icon}</div>
  <h3>{badge.name}</h3>
  <p>{badge.description}</p>

  {/* NEW: Display toggle */}
  <button
    className={`set-display-btn ${displayedBadge === badge.id ? 'active' : ''}`}
    onClick={() => handleSetDisplayedBadge(badge.id)}
  >
    {displayedBadge === badge.id ? '✓ Displayed' : 'Set as Display'}
  </button>
</div>
```

### 4. Social - Friends Cards
**File**: `/src/pages/Social.jsx` (Friends Tab)

**Features to Add**:
- Fetch each friend's displayed badge/title from API
- Display badge icon + title text alongside username
- Show in friend card component

**UI Design**:
```jsx
<div className="friend-card">
  <div className="friend-avatar">{friend.avatar}</div>
  <div className="friend-info">
    <div className="friend-name-row">
      <span className="username">{friend.username}</span>
      {friend.displayedBadge && (
        <span className="displayed-badge" title={badges[friend.displayedBadge].name}>
          {badges[friend.displayedBadge].icon}
        </span>
      )}
    </div>
    {friend.displayedTitle && (
      <span className="displayed-title">{titles[friend.displayedTitle].name}</span>
    )}
    <span className="friend-level">Level {friend.level}</span>
  </div>
</div>
```

### 5. Social - Feed Activity
**File**: `/src/pages/Social.jsx` (Feed Tab)

**Features to Add**:
- Add badge/title to user activities in feed
- Display alongside username in activity header

**UI Design**:
```jsx
<div className="activity-header">
  <img src={activity.avatar} className="activity-avatar" />
  <div className="activity-user-info">
    <div className="activity-name-row">
      <span className="activity-username">{activity.username}</span>
      {activity.displayedBadge && (
        <span className="activity-badge">{badges[activity.displayedBadge].icon}</span>
      )}
    </div>
    {activity.displayedTitle && (
      <span className="activity-title">{titles[activity.displayedTitle].name}</span>
    )}
  </div>
</div>
```

## Styling

### Badge/Title Display Components

```scss
// Displayed badge icon in compact spaces
.displayed-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  font-size: 0.9rem;
  background: linear-gradient(135deg,
    rgba(168, 218, 220, 0.2) 0%,
    rgba(179, 156, 208, 0.2) 100%
  );
  border: 2px solid rgba(168, 218, 220, 0.3);
  border-radius: 8px;
  margin-left: 6px;
  cursor: help;
}

// Displayed title text
.displayed-title {
  display: inline-block;
  font-size: 0.85rem;
  font-weight: 600;
  color: rgba(168, 218, 220, 0.9);
  background: linear-gradient(135deg,
    rgba(168, 218, 220, 0.15) 0%,
    rgba(179, 156, 208, 0.15) 100%
  );
  padding: 2px 8px;
  border-radius: 6px;
  border: 1px solid rgba(168, 218, 220, 0.25);
  margin-left: 6px;
}

// Set as display button in rewards tab
.set-display-btn {
  margin-top: 12px;
  padding: 8px 16px;
  background: rgba(168, 218, 220, 0.1);
  border: 2px solid rgba(168, 218, 220, 0.3);
  border-radius: 8px;
  color: rgba(168, 218, 220, 1);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(168, 218, 220, 0.2);
    border-color: rgba(168, 218, 220, 0.5);
  }

  &.active {
    background: linear-gradient(135deg,
      rgba(168, 218, 220, 0.9) 0%,
      rgba(179, 156, 208, 0.9) 100%
    );
    color: rgba(10, 10, 15, 1);
    border-color: transparent;
  }
}
```

## Data Flow

1. **User selects badge/title in Profile → Rewards tab**
   ```
   handleSetDisplayedBadge(badgeId) →
   POST /api/displayed-rewards/:userId →
   Update database →
   Update local state
   ```

2. **Social page loads friend data**
   ```
   For each friend:
   GET /api/displayed-rewards/:friendId →
   Merge with friend data →
   Display in UI
   ```

3. **Feed activity renders**
   ```
   For each activity:
   GET /api/displayed-rewards/:userId (if user activity) →
   Display badge/title with username
   ```

## Badge & Title Definitions

These are currently hardcoded in Profile.jsx but could be moved to a shared constant file:

### Badges
```javascript
const BADGES = {
  first_game: { name: 'First Steps', icon: '🎮', rarity: 'common' },
  veteran: { name: 'Veteran Player', icon: '🎯', rarity: 'common' },
  dedicated: { name: 'Dedicated', icon: '💪', rarity: 'uncommon' },
  centurion: { name: 'Centurion', icon: '🏆', rarity: 'rare' },
  sharpshooter: { name: 'Sharpshooter', icon: '🎯', rarity: 'rare' },
  perfectionist: { name: 'Perfectionist', icon: '⭐', rarity: 'rare' },
  rhythm_master: { name: 'Rhythm Master', icon: '🎵', rarity: 'epic' },
  dino_champion: { name: 'Dino Champion', icon: '🦖', rarity: 'epic' }
}
```

### Titles
```javascript
const TITLES = {
  maestro: { name: 'Maestro', condition: '50+ perfect games' },
  perfectionist: { name: 'Perfectionist', condition: '95%+ accuracy average' },
  legend: { name: 'Legend', condition: 'Top 100 player' },
  rhythm_god: { name: 'Rhythm God', condition: 'Max level rhythm game' }
}
```

## Next Steps

To complete this feature:
1. Update Profile.jsx rewards tab with selection UI
2. Update Social.jsx to fetch and display badges/titles
3. Add the styling above to respective SCSS files
4. Test the full flow from selection to display

