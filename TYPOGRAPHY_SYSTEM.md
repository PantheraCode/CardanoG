# CardanoPay Typography System

## Font Stack

### Primary Fonts

#### Inter (Body Text)
- **Usage**: Body text, paragraphs, UI elements, buttons, labels
- **Source**: Google Fonts (Next.js font optimization)
- **Features**: 
  - Variable font with optical sizing
  - Excellent readability at all sizes
  - Used by: GitHub, Vercel, Stripe, Linear, Notion
- **CSS Variable**: `--font-inter`
- **Tailwind Class**: `font-sans` (default)

#### Space Grotesk (Display/Headings)
- **Usage**: Headings (h1-h6), brand name, feature titles
- **Source**: Google Fonts (Next.js font optimization)
- **Features**:
  - Geometric sans-serif with character
  - Strong visual presence
  - Perfect for tech/blockchain aesthetic
  - Used by: Coinbase, various crypto projects
- **CSS Variable**: `--font-space-grotesk`
- **Tailwind Class**: `font-display`

## Typography Scale

### Headings (Space Grotesk)

```tsx
// Hero Title (H1)
<h1 className="font-display text-6xl md:text-7xl lg:text-8xl font-bold tracking-tighter">

// Section Title (H2)
<h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight">

// Subsection Title (H3)
<h3 className="font-display text-3xl font-bold tracking-tight">

// Card Title (H4)
<h4 className="font-display text-2xl font-semibold tracking-tight">

// Small Heading (H5)
<h5 className="font-display text-xl font-semibold tracking-tight">
```

### Body Text (Inter)

```tsx
// Large Body
<p className="text-xl text-gray-400 leading-relaxed">

// Regular Body
<p className="text-base text-gray-400 leading-relaxed">

// Small Body
<p className="text-sm text-gray-400">

// Extra Small
<p className="text-xs text-gray-500">
```

### Special Text

```tsx
// Subtitle/Tagline
<p className="font-display text-2xl md:text-3xl font-semibold tracking-tight">

// Button Text
<button className="text-lg font-semibold">

// Label
<label className="text-sm font-medium">
```

## Letter Spacing

### Tight Tracking
- **When**: Large headings, display text
- **Value**: `tracking-tighter` (-0.04em) or `tracking-tight` (-0.02em)
- **Why**: Improves readability at large sizes, creates modern look

### Normal Tracking
- **When**: Body text, small headings
- **Value**: Default (0)
- **Why**: Optimal for reading

## Font Weights

### Space Grotesk (Display)
- **Bold**: 700 (headings, emphasis)
- **Semibold**: 600 (subheadings, card titles)

### Inter (Body)
- **Semibold**: 600 (buttons, labels)
- **Medium**: 500 (emphasized body text)
- **Regular**: 400 (default body text)

## Implementation

### Layout Configuration

```tsx
// app/layout.tsx
import { Inter, Space_Grotesk } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

<body className={`${inter.variable} ${spaceGrotesk.variable}`}>
```

### Global Styles

```css
/* app/globals.css */
:root {
  --font-sans: var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-display: var(--font-space-grotesk), var(--font-inter), sans-serif;
}

body {
  font-family: var(--font-sans);
  font-feature-settings: 'cv11', 'ss01';
  font-variation-settings: 'opsz' auto;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: -0.02em;
}
```

### Tailwind Configuration

```ts
// tailwind.config.ts
extend: {
  fontFamily: {
    sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
    display: ['var(--font-space-grotesk)', 'var(--font-inter)', 'sans-serif'],
  },
  letterSpacing: {
    tighter: '-0.04em',
    tight: '-0.02em',
  },
}
```

## Usage Examples

### Hero Section
```tsx
<h1 className="font-display text-6xl md:text-7xl lg:text-8xl font-bold tracking-tighter">
  <span className="bg-gradient-to-r from-violet-400 to-violet-600 bg-clip-text text-transparent">
    CardanoPay
  </span>
</h1>
<p className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-violet-200">
  Enterprise Payroll & Remittance
</p>
<p className="text-lg md:text-xl text-gray-400 leading-relaxed">
  Decentralized payroll and treasury management
</p>
```

### Feature Card
```tsx
<Card>
  <h3 className="font-display text-2xl font-semibold text-white tracking-tight">
    Payments
  </h3>
  <p className="text-gray-400 leading-relaxed">
    Send individual payments in ADA or stablecoins
  </p>
</Card>
```

### Dashboard Stats
```tsx
<div className="text-sm font-medium text-violet-300">
  Wallet Balance
</div>
<div className="text-4xl font-bold text-white">
  {balance}
</div>
<div className="text-sm text-gray-400">
  ADA
</div>
```

### Button
```tsx
<Button className="text-lg font-semibold">
  Get Started
</Button>
```

## Typography Hierarchy

### Visual Weight
1. **Hero Title**: Largest, gradient, Space Grotesk, tracking-tighter
2. **Section Titles**: Large, gradient/white, Space Grotesk, tracking-tight
3. **Card Titles**: Medium, white, Space Grotesk, tracking-tight
4. **Body Text**: Regular, gray-400, Inter, leading-relaxed
5. **Labels/Meta**: Small, gray-500, Inter, font-medium

### Color Hierarchy
1. **Primary**: White (#ffffff) - main headings
2. **Accent**: Violet gradient - hero, important headings
3. **Secondary**: Gray-300 (#d1d5db) - subheadings
4. **Body**: Gray-400 (#9ca3af) - body text
5. **Muted**: Gray-500 (#6b7280) - labels, meta

## Accessibility

### Contrast Ratios
- White on black: 21:1 (AAA)
- Gray-400 on black: 7.5:1 (AAA)
- Gray-500 on black: 5.2:1 (AA)
- Violet-400 on black: 8.1:1 (AAA)

### Font Sizes
- Minimum body text: 16px (1rem)
- Minimum UI text: 14px (0.875rem)
- Line height: 1.5-1.75 for body text

### Readability
- Max line length: 65-75 characters
- Adequate line spacing: `leading-relaxed` (1.625)
- Clear hierarchy with size and weight

## Performance

### Next.js Font Optimization
- Fonts loaded via `next/font/google`
- Automatic font subsetting
- Self-hosted with zero layout shift
- Preloaded for optimal performance
- `display: swap` for faster initial render

### Font Loading Strategy
1. System fonts display immediately
2. Web fonts swap in when loaded
3. No FOUT (Flash of Unstyled Text)
4. No FOIT (Flash of Invisible Text)

## Why These Fonts?

### Inter
- **Industry Standard**: Used by top tech companies
- **Versatile**: Works at all sizes
- **Readable**: Optimized for screens
- **Modern**: Clean, professional appearance
- **Variable**: Single file, multiple weights

### Space Grotesk
- **Distinctive**: Unique character without being quirky
- **Tech-Forward**: Perfect for blockchain/crypto
- **Geometric**: Clean, modern aesthetic
- **Pairs Well**: Complements Inter perfectly
- **Brand Strength**: Creates memorable visual identity

## Comparison with Alternatives

### Why Not Other Popular Fonts?

**Poppins**: Too rounded, less professional
**Montserrat**: Overused, less distinctive
**Roboto**: Too generic, Google-branded
**SF Pro**: Apple-specific, licensing issues
**Helvetica**: Expensive, not optimized for web

## Best Practices

1. **Use font-display for all headings**
2. **Use font-sans (Inter) for body text**
3. **Apply tracking-tight or tracking-tighter to large text**
4. **Use leading-relaxed for body paragraphs**
5. **Maintain consistent weight hierarchy**
6. **Don't mix too many weights (stick to 3-4)**
7. **Test readability at all viewport sizes**
8. **Ensure sufficient contrast**

## Future Enhancements

- Add font-mono for code snippets (JetBrains Mono or Fira Code)
- Consider adding font-numeric for tabular data
- Implement responsive typography scale
- Add fluid typography with clamp()
