# Animation Enhancements

## Overview
Added smooth, polished animations throughout the CardanoPay application to enhance UI/UX and create a more engaging user experience.

## Animations Added

### 1. Dialog Animations
**Location**: `frontend/components/ui/dialog.tsx`

- **Backdrop fade-in**: Smooth 300ms fade animation for the dark overlay
- **Dialog scale-in**: Content scales from 95% to 100% with cubic-bezier easing
- **Background blur**: Main content blurs smoothly when dialog opens (8px blur with 200ms transition)

### 2. Button Animations
**Location**: `frontend/components/ui/button.tsx`

- **Hover scale**: Buttons scale to 105% on hover
- **Active scale**: Buttons scale down to 95% when clicked
- **Ripple effect**: Click creates a ripple animation (added to global CSS)
- **Smooth transitions**: All button states transition over 200ms

### 3. Wallet Connector Animations
**Location**: `frontend/components/wallet/WalletConnector.tsx`

- **Staggered list animation**: Each wallet option slides up with 100ms delay between items
- **Hover effects**: Wallet cards scale to 102% on hover
- **Active state**: Cards scale to 98% when clicked
- **Icon transitions**: Arrow icons translate on hover

### 4. Hero Section Animations
**Location**: `frontend/app/page.tsx`

- **Badge fade-in**: Top badge fades in over 600ms
- **Heading slide-up**: Main heading slides up with 800ms duration (200ms delay)
- **Subtitle slide-up**: Subtitle slides up with 800ms duration (400ms delay)
- **CTA buttons slide-up**: Buttons slide up with 800ms duration (600ms delay)

### 5. Global Animations
**Location**: `frontend/app/globals.css`

#### Keyframe Animations:
- `fadeIn`: Opacity 0 to 1
- `scaleIn`: Scale from 95% with fade
- `slideUp`: Translate from 20px below with fade
- `slideDown`: Translate from 20px above with fade

#### Utility Classes:
- `.animate-fade-in`: 300ms fade animation
- `.animate-scale-in`: 300ms scale animation with spring easing
- `.animate-slide-up`: 400ms slide up animation
- `.animate-slide-down`: 400ms slide down animation
- `.card-hover`: Card lift and shadow on hover

#### Button Ripple Effect:
- Pseudo-element creates expanding circle on click
- White overlay with 30% opacity
- Expands to 300px diameter

### 6. Card Hover Effects
**Location**: Global CSS utility

- **Lift effect**: Cards translate up 4px on hover
- **Scale**: Cards scale to 102% on hover
- **Shadow**: Purple glow shadow appears on hover
- **Smooth transition**: All effects use 300ms cubic-bezier easing

## Animation Timing

### Easing Functions Used:
- `ease-out`: For most entrance animations
- `cubic-bezier(0.16, 1, 0.3, 1)`: Spring-like easing for dialog
- `cubic-bezier(0.4, 0, 0.2, 1)`: Standard easing for transitions

### Duration Guidelines:
- **Quick interactions**: 150-200ms (buttons, hovers)
- **Medium animations**: 300-400ms (dialogs, cards)
- **Entrance animations**: 600-800ms (hero section elements)
- **Stagger delay**: 100ms between list items

## User Experience Benefits

1. **Visual Feedback**: Users get immediate feedback on interactions
2. **Smooth Transitions**: No jarring or sudden changes
3. **Professional Feel**: Polished animations create premium experience
4. **Focus Management**: Dialog animations help direct attention
5. **Engagement**: Subtle animations keep interface feeling alive
6. **Accessibility**: Respects `prefers-reduced-motion` media query

## Performance Considerations

- All animations use CSS transforms (GPU-accelerated)
- No layout thrashing or reflows
- Animations are hardware-accelerated where possible
- Reduced motion support included in global CSS

## Future Enhancements

Potential additions:
- Scroll-triggered animations for sections
- Loading state animations
- Success/error state transitions
- Page transition animations
- Micro-interactions for form inputs
