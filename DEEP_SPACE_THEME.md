# CardanoPay Deep Space Theme

## Color Palette

### Primary Colors
- **Black**: `#000000` - Base background
- **Deep Purple**: `#581c87` (purple-900) - Dark accents
- **Night Purple**: `#7e22ce` (purple-700) - Medium accents
- **Space Purple**: `#9333ea` (purple-600) - Primary interactive
- **Bright Purple**: `#a855f7` (purple-500) - Highlights
- **Light Purple**: `#c084fc` (purple-400) - Text accents

### Background Gradients
- **Deep Space**: `linear-gradient(to bottom, #000000, #0a0118, #000000)`
- **Purple Mist**: `from-black via-purple-950/20 to-black`
- **Radial Glow**: `radial-gradient(circle, #7c3aed 0%, #1e1b4b 40%, #000000 70%)`

### Glassmorphism
- **Glass**: `rgba(88, 28, 135, 0.08)` with purple-500 border
- **Glass Strong**: `rgba(88, 28, 135, 0.15)` with purple-500 border

### Glow Effects
- **Primary Glow**: `0 0 20px rgba(168, 85, 247, 0.5), 0 0 40px rgba(88, 28, 135, 0.3)`
- **Strong Glow**: `0 0 30px rgba(168, 85, 247, 0.8), 0 0 60px rgba(88, 28, 135, 0.5)`

## Design Elements

### 1. Stars Background
- 200 twinkling purple stars
- Varying sizes (0.5px - 2px)
- Opacity: 0.2-1.0 with twinkling animation
- Color: Purple-500 (#a855f7)
- Creates deep space atmosphere

### 2. Hex Pattern
- Hexagonal grid overlay
- Color: Purple-500 (#a855f7)
- Opacity: 0.04
- Subtle tech/blockchain aesthetic

### 3. Particle Field
- 50 floating purple particles
- Multiple purple shades (purple-400, purple-500, purple-600)
- Slow upward drift animation
- Subtle glow effect
- Creates cosmic atmosphere

### 4. Cursor Orb
- 250px diameter blurred orb
- Follows cursor with lag
- Gradient: purple-500 to purple-900
- Blur: 70px
- Interactive space effect

### 5. Circuit Traces
- Tech-inspired circuit patterns
- Multiple purple shades
- Opacity: 0.12
- Reinforces blockchain theme

## Component Colors

### Buttons
- **Primary**: `bg-purple-600 hover:bg-purple-700`
- **Outline**: `border-purple-500/50 hover:border-purple-500`
- **Glow**: Purple glow on hover

### Cards
- **Background**: Glass effect with purple tint
- **Border**: `border-purple-500/20`
- **Hover**: Stronger glass + glow effect

### Text
- **Headings**: White or purple gradient
- **Body**: Gray-400
- **Labels**: Purple-300
- **Muted**: Gray-500

### Icons
- **Primary**: Purple-400
- **Background**: Purple-600/20
- **Hover**: Scale transform

### Inputs
- **Border**: `border-purple-500/30`
- **Focus**: `focus:border-purple-500`
- **Background**: Glass effect

## Gradient Text

```tsx
// Hero Title
<span className="bg-gradient-to-r from-purple-400 via-purple-500 to-purple-600 bg-clip-text text-transparent">
  CardanoPay
</span>

// Section Titles
<span className="bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">
  Powerful Features
</span>
```

## Background Layers

### Hero Section
1. Base: Black
2. Gradient: `bg-gradient-to-b from-black via-purple-950/20 to-black`
3. Radial gradient overlay (opacity 50%)
4. Stars background
5. Hex pattern
6. Particle field
7. Cursor orb

### Content Sections
1. Base: Black
2. Gradient: `bg-gradient-to-b from-black via-purple-950/10 to-black`
3. Stars background (optional)
4. Hex pattern or circuit traces

## Animation Effects

### Glow Pulse
```css
@keyframes glow-pulse {
  0%, 100% {
    box-shadow: 0 0 20px rgba(168, 85, 247, 0.5), 0 0 40px rgba(88, 28, 135, 0.3);
  }
  50% {
    box-shadow: 0 0 30px rgba(168, 85, 247, 0.8), 0 0 60px rgba(88, 28, 135, 0.5);
  }
}
```

### Star Twinkle
- Sine wave opacity animation
- Phase offset for each star
- Speed: 0.01-0.03 per frame

### Particle Float
- Slow upward movement
- Random speeds
- Respawn at bottom when reaching top

## Usage Guidelines

### When to Use Purple
- Primary actions (buttons, CTAs)
- Interactive elements (links, hover states)
- Highlights and accents
- Icon colors
- Gradient text for emphasis
- Glow effects

### When to Use Gray
- Body text (gray-400)
- Secondary text (gray-500)
- Disabled states (gray-600)
- Borders (gray-700)

### When to Use White
- Primary headings
- Important data/numbers
- High-contrast text

## Accessibility

### Contrast Ratios
- White on black: 21:1 (AAA)
- Purple-400 on black: 8.1:1 (AAA)
- Purple-300 on black: 6.2:1 (AA)
- Gray-400 on black: 7.5:1 (AAA)

### Motion
- All animations respect `prefers-reduced-motion`
- Subtle, slow animations by default
- No jarring or rapid movements

## Implementation Checklist

✅ Updated CSS variables with purple palette
✅ Created stars background component
✅ Updated particle colors to purple shades
✅ Enhanced cursor orb with purple gradient
✅ Updated circuit traces with purple
✅ Modified glassmorphism to purple tint
✅ Updated glow effects to purple
✅ Changed all violet references to purple
✅ Added deep space gradients
✅ Updated home page with purple theme
✅ Updated dashboard with purple theme
⏳ Update payments page with purple theme
⏳ Update header with purple theme
⏳ Update remaining components

## Color Reference Quick Guide

```css
/* Backgrounds */
--bg-black: #000000
--bg-space: #0a0118
--bg-purple-dark: #1e1b4b

/* Purple Scale */
--purple-900: #581c87  /* Deep purple */
--purple-800: #6b21a8  /* Dark purple */
--purple-700: #7e22ce  /* Night purple */
--purple-600: #9333ea  /* Space purple */
--purple-500: #a855f7  /* Bright purple */
--purple-400: #c084fc  /* Light purple */
--purple-300: #d8b4fe  /* Pale purple */

/* Grays */
--gray-900: #111827
--gray-800: #1f2937
--gray-700: #374151
--gray-600: #4b5563
--gray-500: #6b7280
--gray-400: #9ca3af
--gray-300: #d1d5db
```

## Inspiration

The deep space theme draws inspiration from:
- Cosmic nebulae and star fields
- Blockchain network visualizations
- Cyberpunk aesthetics
- Modern fintech applications
- Space exploration interfaces

## Result

A cohesive, immersive deep space experience that:
- Feels premium and modern
- Reinforces blockchain/crypto identity
- Maintains excellent readability
- Creates emotional connection
- Stands out from competitors
- Performs well across devices
