# Wallet Loader Animation Guide

## Visual Breakdown

### Layer Structure (Bottom to Top)

```
┌─────────────────────────────────────────────────┐
│  Layer 5: Text Content (Top)                    │
│  - Gradient title "Connecting Wallet"           │
│  - Animated loading dots                        │
│  - Progress bar                                  │
│  - Status text                                   │
├─────────────────────────────────────────────────┤
│  Layer 4: Wallet Icon (Center)                  │
│  - Pulsing container with glow                   │
│  - Bouncing wallet icon                          │
│  - Ping effect (expanding ring)                  │
├─────────────────────────────────────────────────┤
│  Layer 3: Rotating Rings                        │
│  - Outer ring (3s clockwise)                     │
│  - Middle ring (4s counter-clockwise)            │
│  - Inner container (static)                      │
├─────────────────────────────────────────────────┤
│  Layer 2: Floating Orbs                         │
│  - Top-left orb (6s float)                       │
│  - Bottom-right orb (8s delayed float)           │
├─────────────────────────────────────────────────┤
│  Layer 1: Background (Bottom)                   │
│  - Animated gradient (8s shift)                  │
│  - Deep black base                               │
└─────────────────────────────────────────────────┘
```

## Animation Timeline

### 0-1 Second (Initial Load)
```
Background: Gradient starts shifting
Orbs: Begin floating motion
Rings: Start rotating
Icon: Pulse begins
Text: Fades in
Progress: Starts sliding
```

### 1-2 Seconds (Full Animation)
```
Background: Gradient continues
Orbs: Floating smoothly
Rings: Rotating at different speeds
Icon: Bouncing subtly
Dots: Bouncing in sequence
Progress: Continuous slide
```

### 2+ Seconds (Loop)
```
All animations continue seamlessly
Progress bar loops infinitely
User sees smooth, professional loading
```

## Component Hierarchy

```tsx
<div className="fixed inset-0">                    // Full screen overlay
  <div className="absolute inset-0">               // Background layer
    <div className="animate-gradient" />           // Animated gradient
    <div className="animate-float" />              // Orb 1
    <div className="animate-float-delayed" />      // Orb 2
  </div>
  
  <div className="relative z-10">                  // Content layer
    <div className="relative">                     // Icon container
      <div className="animate-spin-slow" />        // Outer ring
      <div className="animate-spin-reverse" />     // Middle ring
      <div className="animate-pulse-slow">         // Icon container
        <div className="animate-ping" />           // Ping effect
        <Icons.Wallet className="animate-bounce-subtle" />
      </div>
    </div>
    
    <div className="animate-fade-in">             // Text container
      <h2>Connecting Wallet</h2>
      <div>
        <p>Please wait</p>
        <span className="animate-bounce" />        // Dot 1
        <span className="animate-bounce" />        // Dot 2
        <span className="animate-bounce" />        // Dot 3
      </div>
      <div className="animate-progress" />         // Progress bar
      <p>Establishing secure connection...</p>
    </div>
  </div>
</div>
```

## Color Palette

### Background
- Base: `#000000` (Pure black)
- Gradient Start: `rgba(88, 28, 135, 0.2)` (Purple 900 @ 20%)
- Gradient End: `rgba(88, 28, 135, 0.2)` (Purple 900 @ 20%)

### Orbs
- Orb 1: `rgba(147, 51, 234, 0.1)` (Purple 600 @ 10%)
- Orb 2: `rgba(168, 85, 247, 0.1)` (Purple 500 @ 10%)
- Blur: `blur(48px)` (3xl)

### Rings
- Outer: `rgba(168, 85, 247, 0.3)` (Purple 500 @ 30%)
- Middle: `rgba(192, 132, 252, 0.2)` (Purple 400 @ 20%)
- Border Width: `4px`

### Icon Container
- Background: `rgba(147, 51, 234, 0.3)` to `rgba(168, 85, 247, 0.3)`
- Border: `rgba(168, 85, 247, 0.3)` (Purple 500 @ 30%)
- Ping: `rgba(147, 51, 234, 0.2)` (Purple 600 @ 20%)

### Icon
- Color: `rgb(192, 132, 252)` (Purple 400)
- Size: `48px × 48px`

### Text
- Title: Gradient from Purple 400 → Purple 500 → Purple 600
- Subtitle: `rgb(156, 163, 175)` (Gray 400)
- Status: `rgb(107, 114, 128)` (Gray 500)

### Progress Bar
- Track: `rgba(88, 28, 135, 0.5)` (Purple 950 @ 50%)
- Fill: Gradient from Purple 600 → Purple 400
- Height: `4px`

### Dots
- Color: `rgb(192, 132, 252)` (Purple 400)
- Size: `8px × 8px`

## Animation Speeds

### Fast (2-3s)
- Progress bar: 2s
- Icon pulse: 3s
- Icon bounce: 2s
- Outer ring: 3s

### Medium (4-6s)
- Middle ring: 4s
- Orb 1 float: 6s

### Slow (8s)
- Background gradient: 8s
- Orb 2 float: 8s

## Easing Functions

```css
/* Smooth & Natural */
ease-in-out: cubic-bezier(0.4, 0, 0.2, 1)

/* Bouncy */
bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55)

/* Linear (for rotation) */
linear: cubic-bezier(0, 0, 1, 1)
```

## Responsive Behavior

### Desktop (1024px+)
- Icon: 96px × 96px
- Rings: 128px, 112px
- Text: 36px title, 20px subtitle
- Orbs: 384px × 384px

### Tablet (768px - 1023px)
- Icon: 80px × 80px
- Rings: 112px, 96px
- Text: 32px title, 18px subtitle
- Orbs: 320px × 320px

### Mobile (< 768px)
- Icon: 64px × 64px
- Rings: 96px, 80px
- Text: 28px title, 16px subtitle
- Orbs: 256px × 256px

## Performance Metrics

### Target FPS
- 60 FPS on desktop
- 30-60 FPS on mobile
- Smooth on all devices

### GPU Acceleration
All animations use:
- `transform` (not `left/top`)
- `opacity` (not `visibility`)
- `will-change` hints where needed

### Memory Usage
- Minimal DOM nodes
- CSS animations (no JS)
- No memory leaks

## Accessibility

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  .animate-* {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
```

### Screen Reader
```html
<div role="status" aria-live="polite">
  <h2>Connecting Wallet</h2>
  <p>Please wait while we connect to your wallet</p>
  <p>Establishing secure connection...</p>
</div>
```

### Keyboard Navigation
- No interactive elements
- Full-screen overlay
- Prevents interaction during loading

## Browser Support

### Modern Browsers (Full Support)
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Fallback (Graceful Degradation)
- Older browsers: Static loader
- No animations: Still functional
- Core message: Always visible

## Testing Scenarios

### 1. Fast Connection (< 1s)
- Loader appears briefly
- Smooth transition to content
- No jarring flash

### 2. Normal Connection (1-2s)
- Full animation visible
- User sees progress
- Professional appearance

### 3. Slow Connection (2-5s)
- Animations loop smoothly
- No stuttering
- User remains engaged

### 4. Failed Connection (5s+)
- Loader disappears
- Error message appears
- Clear next steps

## Implementation Notes

### Why Full Screen?
- Prevents interaction during loading
- Focuses user attention
- Professional appearance
- Consistent with native apps

### Why Centered?
- Natural eye position
- Balanced composition
- Works on all screen sizes
- Follows design principles

### Why Multiple Animations?
- Keeps user engaged
- Shows active process
- Professional polish
- Reduces perceived wait time

### Why Purple Theme?
- Matches brand colors
- Cardano association
- Premium feel
- Good contrast on black
