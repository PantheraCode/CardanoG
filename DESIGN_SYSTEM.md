# CardanoPay Design System Updates

## Color Palette

### Primary Colors
- **Violet Primary**: `#8b5cf6` (violet-500)
- **Violet Dark**: `#6d28d9` (violet-700)
- **Violet Light**: `#a78bfa` (violet-400)
- **Black Base**: `#000000`
- **Dark Gray**: `#0f172a` (slate-900)
- **Medium Gray**: `#1e293b` (slate-800)

### Accent Colors
- **Neon Violet**: `#c084fc` (violet-400) - for glows
- **Deep Violet**: `#5b21b6` (violet-800) - for depth
- **Violet Transparent**: `rgba(139, 92, 246, 0.1)` - for overlays

## Design Elements to Implement

### 1. Glassmorphism
- **Where**: Payment cards, modals, dashboard panels, transaction cards
- **Properties**:
  - `backdrop-filter: blur(12px)`
  - `background: rgba(139, 92, 246, 0.05)`
  - `border: 1px solid rgba(139, 92, 246, 0.2)`
  - `box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3)`

### 2. Hex Pattern Background
- **Where**: Page backgrounds, hero sections
- **Implementation**: SVG pattern or CSS background
- **Style**: Subtle violet hex grid with low opacity (0.03-0.05)
- **Size**: 40-60px hexagons

### 3. Radial Gradients
- **Where**: Hero sections, feature highlights, page headers
- **Gradient**: `radial-gradient(circle at center, #8b5cf6 0%, #000000 70%)`
- **Variants**:
  - Top-left: `radial-gradient(circle at top left, #8b5cf6 0%, transparent 50%)`
  - Center: `radial-gradient(ellipse at center, #6d28d9 0%, #000000 100%)`

### 4. Neon Edge Glow
- **Where**: Buttons, cards on hover, active states, borders
- **Properties**:
  - `box-shadow: 0 0 20px rgba(139, 92, 246, 0.5)`
  - `border: 1px solid #8b5cf6`
- **Hover State**: Increase glow intensity
  - `box-shadow: 0 0 30px rgba(139, 92, 246, 0.8)`

### 5. Particle Fields
- **Where**: Background of hero section, dashboard background
- **Implementation**: Canvas animation or CSS particles
- **Style**: Small violet dots (2-4px) floating slowly
- **Density**: 30-50 particles
- **Animation**: Slow vertical drift (20-30s duration)

### 6. Subtle Animated Rings
- **Where**: CTA buttons, transaction status indicators, loading states
- **Animation**: Pulsing rings expanding outward
- **Properties**:
  - `animation: pulse 2s ease-in-out infinite`
  - Start: `scale(1)` `opacity(0.8)`
  - End: `scale(1.5)` `opacity(0)`
- **Color**: Violet with transparency

### 7. Circuit Traces
- **Where**: Background texture on sections, behind cards
- **Style**: Thin violet lines (1px) forming circuit-like patterns
- **Opacity**: 0.1-0.15
- **Implementation**: SVG overlay or CSS pseudo-elements

### 8. Gradient Overlay
- **Where**: Section transitions, image overlays, content separators
- **Gradients**:
  - Vertical: `linear-gradient(to bottom, #000000, #1e293b, #000000)`
  - Diagonal: `linear-gradient(135deg, #8b5cf6 0%, #000000 100%)`
  - Fade: `linear-gradient(to bottom, transparent, rgba(0, 0, 0, 0.8))`

### 9. Cursor-Responsive Orbs
- **Where**: Hero section, interactive areas
- **Behavior**: Follow cursor with lag (easing)
- **Style**: Blurred violet circles (100-200px diameter)
- **Opacity**: 0.2-0.3
- **Filter**: `blur(60px)`

### 10. Soft Glass Gradients
- **Where**: Data cards, stat displays, info panels
- **Properties**:
  - `background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(109, 40, 217, 0.05))`
  - `backdrop-filter: blur(8px)`
  - `border: 1px solid rgba(255, 255, 255, 0.1)`

### 11. Flow Lines
- **Where**: Payment flow diagrams, process steps, connection indicators
- **Style**: Curved SVG paths with violet stroke
- **Animation**: Dashed line animation or gradient flow
- **Width**: 2-3px

### 12. Vignette Shading
- **Where**: Full page backgrounds, hero sections
- **Implementation**: Radial gradient overlay
- **Style**: `radial-gradient(circle, transparent 0%, rgba(0, 0, 0, 0.6) 100%)`

## Component-Specific Applications

### Hero Section
- Radial gradient background (violet to black)
- Hex pattern overlay (subtle)
- Particle field animation
- Cursor-responsive orb
- Vignette shading

### Payment Cards
- Glassmorphism effect
- Neon edge glow on hover
- Soft glass gradient background
- Subtle animated ring on active transaction

### Dashboard Panels
- Glassmorphism panels
- Circuit trace background
- Gradient overlay for headers
- Neon glow on interactive elements

### Buttons (Primary)
- Violet background with gradient
- Neon edge glow
- Animated ring on click
- Hover: Increased glow intensity

### Buttons (Secondary)
- Transparent with violet border
- Glassmorphism effect
- Neon glow on hover

### Transaction Status Indicators
- Subtle animated rings (pulsing)
- Neon glow for active states
- Color-coded: violet (pending), green (success), red (failed)

### Modals
- Glassmorphism container
- Gradient overlay backdrop
- Neon edge glow
- Vignette on backdrop

### Navigation Header
- Glassmorphism background
- Gradient overlay
- Neon glow on active links

## Animation Specifications

### Pulse Animation
```css
@keyframes pulse {
  0% { transform: scale(1); opacity: 0.8; }
  100% { transform: scale(1.5); opacity: 0; }
}
```

### Glow Animation
```css
@keyframes glow {
  0%, 100% { box-shadow: 0 0 20px rgba(139, 92, 246, 0.5); }
  50% { box-shadow: 0 0 30px rgba(139, 92, 246, 0.8); }
}
```

### Float Animation (Particles)
```css
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}
```

### Flow Animation (Lines)
```css
@keyframes flow {
  0% { stroke-dashoffset: 1000; }
  100% { stroke-dashoffset: 0; }
}
```

## Implementation Priority

### Phase 1 (Immediate Impact)
1. Glassmorphism on all cards and panels
2. Radial gradients in hero sections
3. Neon edge glow on interactive elements
4. Hex pattern background

### Phase 2 (Enhanced Experience)
5. Particle fields animation
6. Subtle animated rings on CTAs
7. Gradient overlays for sections
8. Vignette shading

### Phase 3 (Polish)
9. Cursor-responsive orbs
10. Circuit trace backgrounds
11. Flow lines for process diagrams
12. Advanced hover states

## Accessibility Considerations

- Maintain WCAG AA contrast ratios (4.5:1 for text)
- Provide reduced motion alternatives
- Ensure neon glows don't interfere with readability
- Test glassmorphism with screen readers
- Keep animations subtle (respect `prefers-reduced-motion`)

## Dark Mode Optimization

All elements are designed for dark mode by default:
- Black base (#000000) as primary background
- Violet accents maintain visibility
- Glassmorphism works naturally with dark themes
- Neon glows provide contrast without harshness

## Performance Notes

- Use CSS transforms for animations (GPU accelerated)
- Limit particle count to 30-50 for performance
- Use `will-change` property sparingly
- Optimize SVG patterns for reuse
- Consider lazy loading canvas animations
- Use `backdrop-filter` with fallbacks for older browsers
