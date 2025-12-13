# CSS Class Naming Convention

## Overview

All CSS class names in this project should be prefixed with the component/file name to prevent style conflicts and ensure proper encapsulation.

## Naming Pattern

```
{fileName}__{elementName}
```

- **fileName**: The name of the component file (lowercase, without extension)
- **elementName**: Descriptive name for the element using kebab-case

## Examples

### ✅ Good Examples

**File: `Games.jsx` / `Games.scss`**
```jsx
<div className="games__container">
  <div className="games__card">
    <h3 className="games__card-title">Title</h3>
    <button className="games__card-play-btn">Play</button>
  </div>
</div>
```

**File: `DinoGame.jsx` / `DinoGame.scss`**
```jsx
<div className="dino-game__container">
  <div className="dino-game__player">
    <div className="dino-game__player-sprite"></div>
  </div>
</div>
```

**File: `RhythmGame.jsx` / `RhythmGame.scss`**
```jsx
<div className="rhythm-game__container">
  <div className="rhythm-game__note-lane">
    <div className="rhythm-game__note"></div>
  </div>
</div>
```

### ❌ Bad Examples

```jsx
// Too generic - could conflict with other components
<div className="container">
  <div className="card">
    <button className="btn">Click</button>
  </div>
</div>
```

## Benefits

1. **No Style Conflicts**: Unique prefixes prevent styles from one component affecting another
2. **Better Organization**: Easy to identify which component a style belongs to
3. **Easier Debugging**: Class names in DevTools clearly show their origin
4. **Maintainability**: Refactoring one component won't accidentally break others
5. **Scalability**: Safe to use similar element names across different components

## File-Specific Prefixes

| File Name | Prefix | Example Classes |
|-----------|--------|----------------|
| Games.jsx | `games__` | `games__container`, `games__card` |
| DinoGame.jsx | `dino-game__` | `dino-game__container`, `dino-game__player` |
| RhythmGame.jsx | `rhythm-game__` | `rhythm-game__container`, `rhythm-game__note` |
| Home.jsx | `home__` | `home__container`, `home__hero` |
| Playlists.jsx | `playlists__` | `playlists__container`, `playlists__item` |
| Header.jsx | `header__` | `header__container`, `header__nav` |
| Footer.jsx | `footer__` | `footer__container`, `footer__links` |

## Nested Elements

For nested elements, chain the element names with hyphens:

```jsx
<div className="games__card">
  <div className="games__card-header">
    <h3 className="games__card-header-title">Title</h3>
  </div>
  <div className="games__card-body">
    <p className="games__card-body-text">Description</p>
  </div>
</div>
```

## State Modifiers (Optional)

For element states, you can use BEM-style modifiers with `--`:

```jsx
<button className="games__card-play-btn games__card-play-btn--disabled">
  Play
</button>
```

```scss
.games__card-play-btn {
  // Base styles

  &--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
```

## Migration Checklist

When refactoring existing components:

- [ ] Identify the component file name
- [ ] Create the prefix (e.g., `games__` for Games.jsx)
- [ ] Update all className attributes in the JSX
- [ ] Update all corresponding selectors in the SCSS file
- [ ] Test the component to ensure styles still apply correctly
- [ ] Check for any missed classes in DevTools

## Completed Migrations

- ✅ Games.jsx / Games.scss - Prefixed with `games__`

## Pending Migrations

- [ ] DinoGame.jsx / DinoGame.scss - Needs `dino-game__` prefix
- [ ] RhythmGame.jsx / RhythmGame.scss - Needs `rhythm-game__` prefix
- [ ] Home.jsx / Home.scss - Needs `home__` prefix
- [ ] Playlists.jsx / Playlists.scss - Needs `playlists__` prefix
- [ ] Other components as needed
