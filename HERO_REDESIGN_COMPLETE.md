# CardanoPay Hero Section — Enterprise Redesign Package

## 1. Brand Identity Guide

### Color Palette

**Primary Palette**
```
Cardano Blue (Primary):     #0033AD  // Core brand, CTAs, accents
Cardano Deep:               #001A5C  // Backgrounds, depth layers
Cardano Bright:             #0047FF  // Highlights, hover states
Cardano Electric:           #00D4FF  // Accents, data visualization

Enterprise Neutrals:
Obsidian:                   #0A0E1A  // Primary background
Slate Deep:                 #1A1F2E  // Card backgrounds
Slate Mid:                  #2A3142  // Borders, dividers
Slate Light:                #8B92A8  // Secondary text
Pure White:                 #FFFFFF  // Primary text, high contrast

Semantic Colors:
Success Green:              #00C48C  // Transaction success
Warning Amber:              #FFB020  // Pending states
Error Red:                  #FF4757  // Failures, alerts
```

**Usage Rules**
- Backgrounds: Obsidian (#0A0E1A) base with Slate Deep (#1A1F2E) cards
- Text hierarchy: White (primary) → Slate Light (secondary) → Slate Mid (tertiary)
- CTAs: Cardano Blue (#0033AD) with Cardano Bright (#0047FF) hover
- Accents: Cardano Electric (#00D4FF) sparingly for data points, nodes, highlights
- Never use pure black (#000000)
- Maintain 7:1 contrast ratio for body text, 4.5:1 for large text
```

**Type Scale**

```
Hero Headline:     64px / 700 / -0.02em / 1.1 line-height
Hero Subhead:      20px / 400 / -0.01em / 1.6 line-height
Section Title:     48px / 700 / -0.02em / 1.2 line-height
Body Large:        18px / 400 / 0 / 1.7 line-height
Body Default:      16px / 400 / 0 / 1.6 line-height
Body Small:        14px / 400 / 0 / 1.5 line-height
Caption:           12px / 500 / 0.01em / 1.4 line-height
Button:            16px / 600 / 0 / 1 line-height
```

**Optical Hierarchy**
- Headlines: 700 weight, tight tracking (-0.02em), minimal line-height (1.1-1.2)
- Body: 400 weight, neutral tracking, comfortable line-height (1.6-1.7)
- UI elements: 500-600 weight, slight positive tracking for caps
- Never use font weights below 400 or above 700

### Grid System

**Desktop (1440px+)**
- 12-column grid
- Column width: 80px
- Gutter: 24px
- Margin: 80px
- Max content width: 1280px

**Tablet (768px - 1439px)**
- 8-column grid
- Gutter: 20px
- Margin: 40px

**Mobile (< 768px)**
- 4-column grid
- Gutter: 16px
- Margin: 20px

**Spacing Scale**
```
xs:  4px
sm:  8px
md:  16px
lg:  24px
xl:  32px
2xl: 48px
3xl: 64px
4xl: 96px
5xl: 128px
```

### Elevation System

**Shadow Layers**
```css
--shadow-sm:  0 1px 2px rgba(0, 0, 0, 0.3);
--shadow-md:  0 4px 8px rgba(0, 0, 0, 0.4), 0 2px 4px rgba(0, 0, 0, 0.3);
--shadow-lg:  0 12px 24px rgba(0, 0, 0, 0.5), 0 4px 8px rgba(0, 0, 0, 0.4);
--shadow-xl:  0 24px 48px rgba(0, 0, 0, 0.6), 0 8px 16px rgba(0, 0, 0, 0.5);
```

**Glow Effects (Cardano Accents)**
```css
--glow-blue:     0 0 20px rgba(0, 51, 173, 0.4), 0 0 40px rgba(0, 51, 173, 0.2);
--glow-electric: 0 0 20px rgba(0, 212, 255, 0.5), 0 0 40px rgba(0, 212, 255, 0.3);
```

**Component Styling**
- Border radius: 8px (cards), 12px (modals), 6px (buttons), 4px (inputs)
- Border width: 1px standard, 2px focus states
- No neumorphism or heavy glassmorphism
- Subtle glass effect allowed: `backdrop-blur(12px)` with `bg-opacity-80`

---

## 2. Voice & Copywriting Guidelines

### Tone Attributes
- **Authoritative**: Speak with confidence, not persuasion
- **Technical**: Use precise blockchain terminology
- **Enterprise**: Professional, not playful
- **Transparent**: Clear about capabilities and limitations
- **Cardano-native**: Reference Cardano ecosystem authentically

### Forbidden Words/Phrases
❌ "Easy" / "Simple" / "Effortless"
❌ "Complete security" / "100% secure"
❌ "Revolutionary" / "Game-changing"
❌ "Seamless" / "Frictionless"
❌ "All-in-one solution"
❌ Generic crypto buzzwords without context

### Approved Vocabulary
✅ Stablecoin settlement
✅ Multi-signature treasury
✅ Batch transaction processing
✅ CIP-30 wallet integration
✅ Plutus V2 smart contracts
✅ Deterministic escrow logic
✅ On-chain verification
✅ Cardano native assets
✅ UTXO-based architecture
✅ Enterprise payroll infrastructure

### Headline Formulas

**Formula 1: Capability Statement**
```
[Action] + [Asset Type] + [Technical Differentiator]
Example: "Process stablecoin payroll with deterministic smart contract settlement"
```

**Formula 2: Problem → Solution**
```
[Pain Point] + [Cardano Solution]
Example: "Cross-border payroll delays eliminated through Cardano's instant finality"
```

**Formula 3: Technical Positioning**
```
[Infrastructure Type] + [Blockchain Primitive] + [Business Outcome]
Example: "Enterprise payment infrastructure built on Cardano's UTXO architecture"
```

### Subheadline Formulas

**Formula 1: Specification**
```
[Technical Detail] + [Business Benefit] + [Quantifiable Metric]
Example: "Multi-signature treasury with M-of-N approval workflows. Process batch payments at 95% lower cost than traditional rails."
```

**Formula 2: Ecosystem Context**
```
[Cardano Primitive] + [Use Case] + [Target Audience]
Example: "Plutus V2 escrow contracts for payroll teams managing distributed workforces across 40+ countries."
```

**Formula 3: Capability List**
```
[Feature 1] + [Feature 2] + [Feature 3] + [Technical Foundation]
Example: "Scheduled payroll. Batch settlements. Multi-sig approvals. All secured by Cardano smart contracts."
```

### CTA Variants

**Primary (High Intent)**
- "Access Testnet Dashboard"
- "Deploy Treasury Contract"
- "Connect Wallet"

**Secondary (Exploration)**
- "View Technical Documentation"
- "Explore Smart Contracts"
- "Review Integration Guide"

**Tertiary (Low Commitment)**
- "See Transaction Explorer"
- "Read Architecture Overview"
- "Compare Fee Structure"

---

## 3. Value Proposition Rewrite

### Final Hero Copy

**Headline**
```
Enterprise Payroll Infrastructure
Built on Cardano
```

**Subheadline**
```
Process stablecoin payments with multi-signature treasury controls,
deterministic escrow logic, and instant settlement finality.
Plutus V2 smart contracts. CIP-30 wallet integration. UTXO-based architecture.
```

**Trust Badges**
```
[Cardano Icon] Cardano Mainnet
[Shield Icon] Multi-Sig Treasury
[Clock Icon] Instant Settlement
[Globe Icon] 40+ Countries
```

**Primary CTA**
```
Access Testnet Dashboard →
```

**Secondary CTA**
```
View Technical Docs
```

**Supporting Microcopy (Below CTAs)**
```
Preview Testnet • No wallet required to explore
```

---

## 4. Hero Section Layout Specification

### High-Level Layout

**Desktop (1440px+): 55/45 Asymmetric Split**
```
┌─────────────────────────────────────────────────────┐
│  [55% Content]              [45% Visual]            │
│                                                     │
│  Headline                   ┌──────────────┐       │
│  Subheadline                │              │       │
│  Trust Badges               │   Cardano    │       │
│  CTA Group                  │   Orbital    │       │
│  Microcopy                  │   Network    │       │
│                             │   Visual     │       │
│                             └──────────────┘       │
└─────────────────────────────────────────────────────┘
```

**Layout Rules**
- Content left-aligned, starts at 80px margin
- Visual right-aligned, extends to edge (0 margin right)
- Vertical centering with slight upward bias (-40px from true center)
- Content max-width: 640px
- Visual area: fluid, maintains aspect ratio

**Spacing Hierarchy**
```
Headline → Subheadline:     24px
Subheadline → Trust Badges: 32px
Trust Badges → CTA Group:   40px
CTA Group → Microcopy:      16px
```

**Responsive Breakpoints**

**Tablet (768px - 1439px)**
- Switch to 60/40 split
- Reduce headline to 48px
- Reduce spacing by 25%
- Visual scales proportionally

**Mobile (< 768px)**
- Stack vertically: Content → Visual
- Headline: 40px
- Visual: 100% width, 400px height
- Spacing: 20px between sections
- CTAs: Full width, stacked

### Scroll Behavior
- Hero height: 100vh (desktop), 90vh (tablet), auto (mobile)
- Sticky header appears at 80vh scroll
- Parallax: Background moves at 0.5x scroll speed
- Visual orbits continue during scroll (GPU-accelerated)

### LCP Optimization
- Hero text renders immediately (no font loading delay)
- Visual SVG inlined (no external fetch)
- Background gradients: CSS only
- Animations: `will-change: transform` on orbital elements
- No layout shift: Reserve exact space for visual

---

## 5. Visual Concepts

### Concept 1: Orbital Treasury Network

**Art Direction**
Cardano's circular logo deconstructed into orbital rings with transaction nodes flowing along paths. Central "vault" orb with concentric security rings.

**Color Mood**
Deep space aesthetic: Obsidian background (#0A0E1A) with Cardano Blue (#0033AD) orbital paths and Cardano Electric (#00D4FF) node highlights.

**Lighting**
Soft radial glow from center orb. Rim lighting on orbital rings. Subtle ambient occlusion between layers.

**Cardano Visuals**
- 3 concentric orbital rings (thin stroke, 1px)
- 12 transaction nodes (8px circles) moving along paths
- Central vault orb (200px diameter) with Cardano logo pattern
- Connecting lines between nodes (dashed, animated)
- Particle field in background (200 dots, 2px, 20% opacity)

**Background Animation**
- Orbital rings rotate slowly (60s duration, continuous)
- Nodes travel along paths (8s duration, staggered)
- Particle field subtle drift (120s duration)
- All GPU-accelerated transforms

**Hero Object**
Central orb with glassmorphic surface, inner Cardano geometric pattern, outer glow ring.

**Interaction**
- Hover on orb: Rings pulse outward
- Mouse parallax: Orb follows cursor (0.1x sensitivity)
- Scroll: Rings scale down, nodes fade

**Grid Position**
Visual occupies columns 8-12, vertically centered, extends 20% beyond viewport right edge for depth.

---

### Concept 2: UTXO Transaction Mesh

**Art Direction**
Abstract representation of UTXO model: interconnected nodes forming a dynamic mesh network. Emphasizes Cardano's parallel transaction processing.

**Color Mood**
High-tech blueprint: Slate Deep (#1A1F2E) base with Cardano Bright (#0047FF) connection lines and white (#FFFFFF) node clusters.

**Lighting**
Directional light from top-left. Node clusters emit soft glow. Connection lines have gradient fade.

**Cardano Visuals**
- 40-60 nodes (varying sizes: 4px-12px)
- Connecting lines form triangulated mesh
- 5-7 "transaction clusters" (grouped nodes with stronger glow)
- Hexagonal grid overlay (subtle, 10% opacity)
- Data flow particles along connection lines

**Background Animation**
- Nodes pulse (2s duration, randomized delay)
- Connection lines animate stroke-dashoffset (4s duration)
- Transaction clusters highlight sequentially (6s cycle)
- Mesh subtly morphs (30s duration, minimal movement)

**Hero Object**
No single focal point—distributed network emphasizes decentralization.

**Interaction**
- Hover on node cluster: Connections highlight
- Scroll: Mesh compresses vertically
- Mouse move: Nearest nodes attract slightly

**Grid Position**
Mesh spans columns 7-12, bleeds into content area (columns 5-6) with fade gradient.

---

### Concept 3: Plutus Contract Vault

**Art Direction**
Architectural visualization of smart contract security: layered vault structure with Cardano's geometric precision. Emphasizes multi-sig and escrow.

**Color Mood**
Secure fortress: Obsidian (#0A0E1A) with Cardano Deep (#001A5C) vault layers, Cardano Electric (#00D4FF) security indicators, white (#FFFFFF) lock mechanisms.

**Lighting**
Dramatic uplighting from base. Edge lighting on vault layers. Spotlight on central lock mechanism.

**Cardano Visuals**
- 5 concentric vault rings (increasing thickness: 2px-8px)
- 3 rotating lock mechanisms (Cardano logo-inspired geometry)
- 8 security nodes around perimeter (12px circles with icons)
- Radial scan lines (animated, 1px, 30% opacity)
- Hexagonal pattern fill inside vault

**Background Animation**
- Vault rings rotate independently (20s, 30s, 40s durations)
- Lock mechanisms align periodically (12s cycle, "unlock" moment)
- Security nodes pulse in sequence (8s cycle)
- Scan lines sweep 360° (6s duration, continuous)

**Hero Object**
Central vault structure (300px diameter) with layered depth, metallic shader effect (CSS gradients).

**Interaction**
- Hover: Vault "unlocks" (rings align, glow intensifies)
- Click: Security nodes highlight sequentially
- Scroll: Vault recedes into background (scale + opacity)

**Grid Position**
Vault centered in columns 8-11, slight rotation (5° clockwise), shadow extends left into content area.

---

### Concept 4: Stablecoin Flow Field

**Art Direction**
Fluid dynamics visualization: stablecoin transactions flowing through Cardano network. Organic yet precise,ing speed and volume.

**Color Mood**
Data stream aesthetic: Obsidian (#0A0E1A) with gradient flow lines (Cardano Blue → Cardano Electric), white (#FFFFFF) transaction markers.

**Lighting**
Ambient glow from flow lines. Bloom effect on high-velocity areas. Subtle vignette.

**Cardano Visuals**
- 20-30 curved flow paths (Bézier curves, 2px stroke)
- 100+ transaction particles (3px circles) traveling along paths
- 5 "settlement nodes" (larger, 16px, pulsing)
- Velocity trails behind fast-moving particles
- Grid of dots in background (Cardano brand pattern)

**Background Animation**
- Particles travel along paths (3-5s duration, continuous spawn)
- Flow paths subtly undulate (20s duration)
- Settlement nodes pulse when particles arrive
- Velocity increases on scroll (parallax effect)

**Hero Object**
No single object—emphasis on movement and flow.

**Interaction**
- Hover on flow path: Particles accelerate
- Mouse position: Flow paths bend slightly toward cursor
- Scroll: Particle density increases

**Grid Position**
Flow field spans columns 6-12, vertical coverage 80%, paths extend beyond viewport edges.

---


## 6. Background Assets (SVG)

### Asset 1: Particle Mesh Network

```svg
<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="particleGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#00D4FF" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#00D4FF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  
  <!-- Connection Lines -->
  <g opacity="0.15" stroke="#0047FF" stroke-width="1">
    <line x1="120" y1="200" x2="340" y2="280"/>
    <line x1="340" y1="280" x2="580" y2="240"/>
    <line x1="580" y1="240" x2="820" y2="320"/>
    <line x1="820" y1="320" x2="1060" y2="280"/>
    <line x1="1060" y1="280" x2="1300" y2="360"/>
    <line x1="1300" y1="360" x2="1540" y2="320"/>
    <line x1="1540" y1="320" x2="1780" y2="400"/>
    
    <line x1="180" y1="480" x2="420" y2="520"/>
    <line x1="420" y1="520" x2="660" y2="480"/>
    <line x1="660" y1="480" x2="900" y2="560"/>
    <line x1="900" y1="560" x2="1140" y2="520"/>
    <line x1="1140" y1="520" x2="1380" y2="600"/>
    <line x1="1380" y1="600" x2="1620" y2="560"/>
    <line x1="1620" y1="560" x2="1860" y2="640"/>
    
    <line x1="140" y1="760" x2="380" y2="800"/>
    <line x1="380" y1="800" x2="620" y2="760"/>
    <line x1="620" y1="760" x2="860" y2="840"/>
    <line x1="860" y1="840" x2="1100" y2="800"/>
    <line x1="1100" y1="800" x2="1340" y2="880"/>
    <line x1="1340" y1="880" x2="1580" y2="840"/>
    <line x1="1580" y1="840" x2="1820" y2="920"/>
    
    <!-- Vertical Connections -->
    <line x1="340" y1="280" x2="420" y2="520"/>
    <line x1="820" y1="320" x2="900" y2="560"/>
    <line x1="1300" y1="360" x2="1380" y2="600"/>
    <line x1="580" y1="240" x2="660" y2="480"/>
    <line x1="1060" y1="280" x2="1140" y2="520"/>
    <line x1="1540" y1="320" x2="1620" y2="560"/>
    <line x1="420" y1="520" x2="380" y2="800"/>
    <line x1="900" y1="560" x2="860" y2="840"/>
    <line x1="1380" y1="600" x2="1340" y2="880"/>
  </g>
  
  <!-- Nodes -->
  <g>
    <circle cx="120" cy="200" r="4" fill="url(#particleGlow)"/>
    <circle cx="340" cy="280" r="4" fill="url(#particleGlow)"/>
    <circle cx="580" cy="240" r="4" fill="url(#particleGlow)"/>
    <circle cx="820" cy="320" r="4" fill="url(#particleGlow)"/>
    <circle cx="1060" cy="280" r="4" fill="url(#particleGlow)"/>
    <circle cx="1300" cy="360" r="4" fill="url(#particleGlow)"/>
    <circle cx="1540" cy="320" r="4" fill="url(#particleGlow)"/>
    <circle cx="1780" cy="400" r="4" fill="url(#particleGlow)"/>
    
    <circle cx="180" cy="480" r="4" fill="url(#particleGlow)"/>
    <circle cx="420" cy="520" r="4" fill="url(#particleGlow)"/>
    <circle cx="660" cy="480" r="4" fill="url(#particleGlow)"/>
    <circle cx="900" cy="560" r="4" fill="url(#particleGlow)"/>
    <circle cx="1140" cy="520" r="4" fill="url(#particleGlow)"/>
    <circle cx="1380" cy="600" r="4" fill="url(#particleGlow)"/>
    <circle cx="1620" cy="560" r="4" fill="url(#particleGlow)"/>
    <circle cx="1860" cy="640" r="4" fill="url(#particleGlow)"/>
    
    <circle cx="140" cy="760" r="4" fill="url(#particleGlow)"/>
    <circle cx="380" cy="800" r="4" fill="url(#particleGlow)"/>
    <circle cx="620" cy="760" r="4" fill="url(#particleGlow)"/>
    <circle cx="860" cy="840" r="4" fill="url(#particleGlow)"/>
    <circle cx="1100" cy="800" r="4" fill="url(#particleGlow)"/>
    <circle cx="1340" cy="880" r="4" fill="url(#particleGlow)"/>
    <circle cx="1580" cy="840" r="4" fill="url(#particleGlow)"/>
    <circle cx="1820" cy="920" r="4" fill="url(#particleGlow)"/>
  </g>
</svg>
```

### Asset 2: Cardano Dot Matrix Grid

```svg
<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="dotPattern" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
      <circle cx="30" cy="30" r="2" fill="#0047FF" opacity="0.2"/>
    </pattern>
  </defs>
  
  <rect width="1920" height="1080" fill="url(#dotPattern)"/>
  
  <!-- Accent Dots (Brighter) -->
  <g opacity="0.4" fill="#00D4FF">
    <circle cx="480" cy="270" r="3"/>
    <circle cx="960" cy="540" r="3"/>
    <circle cx="1440" cy="810" r="3"/>
    <circle cx="720" cy="405" r="3"/>
    <circle cx="1200" cy="675" r="3"/>
  </g>
</svg>
```

### Asset 3: Soft Radial Gradient Field

```svg
<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="primaryGlow" cx="70%" cy="50%" r="60%">
      <stop offset="0%" stop-color="#0033AD" stop-opacity="0.15"/>
      <stop offset="50%" stop-color="#001A5C" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#0A0E1A" stop-opacity="0"/>
    </radialGradient>
    
    <radialGradient id="secondaryGlow" cx="30%" cy="70%" r="50%">
      <stop offset="0%" stop-color="#00D4FF" stop-opacity="0.1"/>
      <stop offset="50%" stop-color="#0047FF" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#0A0E1A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  
  <rect width="1920" height="1080" fill="#0A0E1A"/>
  <rect width="1920" height="1080" fill="url(#primaryGlow)"/>
  <rect width="1920" height="1080" fill="url(#secondaryGlow)"/>
</svg>
```

### Asset 4: Orbit Rings

```svg
<svg width="800" height="800" viewBox="0 0 800 800" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0047FF" stop-opacity="0.6"/>
      <stop offset="50%" stop-color="#00D4FF" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="#0047FF" stop-opacity="0.6"/>
    </linearGradient>
  </defs>
  
  <!-- Outer Ring -->
  <circle cx="400" cy="400" r="350" stroke="url(#ringGradient)" stroke-width="1" fill="none" opacity="0.4"/>
  
  <!-- Middle Ring -->
  <circle cx="400" cy="400" r="250" stroke="url(#ringGradient)" stroke-width="1.5" fill="none" opacity="0.6"/>
  
  <!-- Inner Ring -->
  <circle cx="400" cy="400" r="150" stroke="url(#ringGradient)" stroke-width="2" fill="none" opacity="0.8"/>
  
  <!-- Orbital Nodes -->
  <g fill="#00D4FF">
    <circle cx="750" cy="400" r="6" opacity="0.8">
      <animateTransform
        attributeName="transform"
        type="rotate"
        from="0 400 400"
        to="360 400 400"
        dur="60s"
        repeatCount="indefinite"/>
    </circle>
    
    <circle cx="650" cy="400" r="5" opacity="0.7">
      <animateTransform
        attributeName="transform"
        type="rotate"
        from="120 400 400"
        to="480 400 400"
        dur="45s"
        repeatCount="indefinite"/>
    </circle>
    
    <circle cx="550" cy="400" r="4" opacity="0.6">
      <animateTransform
        attributeName="transform"
        type="rotate"
        from="240 400 400"
        to="600 400 400"
        dur="30s"
        repeatCount="indefinite"/>
    </circle>
  </g>
</svg>
```

### Asset 5: Polygonal Block Grid

```svg
<svg width="1920" height="1080" viewBox="0 0 1920 1080" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="hexPattern" x="0" y="0" width="100" height="86.6" patternUnits="userSpaceOnUse">
      <polygon points="50,0 93.3,25 93.3,75 50,100 6.7,75 6.7,25" 
               stroke="#0047FF" stroke-width="1" fill="none" opacity="0.1"/>
    </pattern>
  </defs>
  
  <rect width="1920" height="1080" fill="url(#hexPattern)"/>
  
  <!-- Highlighted Hexagons -->
  <g stroke="#00D4FF" stroke-width="1.5" fill="none" opacity="0.3">
    <polygon points="550,200 593.3,225 593.3,275 550,300 506.7,275 506.7,225"/>
    <polygon points="950,400 993.3,425 993.3,475 950,500 906.7,475 906.7,425"/>
    <polygon points="1350,600 1393.3,625 1393.3,675 1350,700 1306.7,675 1306.7,625"/>
  </g>
</svg>
```

### Asset 6: Abstract Cardano Badge Rings

```svg
<svg width="600" height="600" viewBox="0 0 600 600" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="badgeGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0033AD" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#0033AD" stop-opacity="0"/>
    </radialGradient>
  </defs>
  
  <!-- Central Glow -->
  <circle cx="300" cy="300" r="200" fill="url(#badgeGlow)"/>
  
  <!-- Cardano-Inspired Geometric Pattern -->
  <g stroke="#0047FF" stroke-width="2" fill="none" opacity="0.6">
    <!-- Outer Circle -->
    <circle cx="300" cy="300" r="180"/>
    
    <!-- Inner Circles (Cardano Logo Pattern) -->
    <circle cx="300" cy="180" r="40"/>
    <circle cx="405" cy="255" r="40"/>
    <circle cx="405" cy="345" r="40"/>
    <circle cx="300" cy="420" r="40"/>
    <circle cx="195" cy="345" r="40"/>
    <circle cx="195" cy="255" r="40"/>
    
    <!-- Connecting Lines -->
    <line x1="300" y1="220" x2="300" y2="380"/>
    <line x1="235" y1="255" x2="365" y2="345"/>
    <line x1="235" y1="345" x2="365" y2="255"/>
  </g>
  
  <!-- Accent Dots -->
  <g fill="#00D4FF" opacity="0.8">
    <circle cx="300" cy="120" r="4"/>
    <circle cx="465" cy="255" r="4"/>
    <circle cx="465" cy="345" r="4"/>
    <circle cx="300" cy="480" r="4"/>
    <circle cx="135" cy="345" r="4"/>
    <circle cx="135" cy="255" r="4"/>
  </g>
</svg>
```

---

## 7. Trust Badge Component

### Component Variants

**Variant 1: Subtle (Default)**
```jsx
<div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-900/40 border border-slate-700/50">
  <CardanoIcon className="w-4 h-4 text-cardano-electric" />
  <span className="text-sm font-medium text-slate-300">Cardano Mainnet</span>
</div>
```

**Variant 2: Strong**
```jsx
<div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cardano-deep/60 border border-cardano-blue/40 shadow-lg shadow-cardano-blue/20">
  <CardanoIcon className="w-5 h-5 text-cardano-bright" />
  <span className="text-base font-semibold text-white">Cardano Mainnet</span>
</div>
```

**Variant 3: Horizontal (Full Width)**
```jsx
<div className="flex items-center justify-between px-6 py-3 rounded-xl bg-slate-900/60 border border-slate-700/60 backdrop-blur-sm">
  <div className="flex items-center gap-3">
    <CardanoIcon className="w-6 h-6 text-cardano-electric" />
    <div>
      <p className="text-sm font-semibold text-white">Cardano Mainnet</p>
      <p className="text-xs text-slate-400">Plutus V2 Smart Contracts</p>
    </div>
  </div>
  <CheckIcon className="w-5 h-5 text-success-green" />
</div>
```

**Variant 4: Pill Style**
```jsx
<div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cardano-blue/10 border border-cardano-blue/30">
  <div className="w-2 h-2 rounded-full bg-cardano-electric animate-pulse" />
  <span className="text-xs font-medium text-cardano-bright">Live on Mainnet</span>
</div>
```

### Tailwind Code (Complete Component)

```jsx
// components/ui/trust-badge.tsx
import { cn } from '@/lib/utils';

interface TrustBadgeProps {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  variant?: 'subtle' | 'strong' | 'horizontal' | 'pill';
  className?: string;
}

export function TrustBadge({ 
  icon, 
  label, 
  sublabel, 
  variant = 'subtle',
  className 
}: TrustBadgeProps) {
  const variants = {
    subtle: 'inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-900/40 border border-slate-700/50',
    strong: 'inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#001A5C]/60 border border-[#0033AD]/40 shadow-lg shadow-[#0033AD]/20',
    horizontal: 'flex items-center justify-between px-6 py-3 rounded-xl bg-slate-900/60 border border-slate-700/60 backdrop-blur-sm',
    pill: 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0033AD]/10 border border-[#0033AD]/30'
  };

  if (variant === 'horizontal') {
    return (
      <div className={cn(variants.horizontal, className)}>
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 text-[#00D4FF]">{icon}</div>
          <div>
            <p className="text-sm font-semibold text-white">{label}</p>
            {sublabel && <p className="text-xs text-slate-400">{sublabel}</p>}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'pill') {
    return (
      <div className={cn(variants.pill, className)}>
        <div className="w-2 h-2 rounded-full bg-[#00D4FF] animate-pulse" />
        <span className="text-xs font-medium text-[#0047FF]">{label}</span>
      </div>
    );
  }

  return (
    <div className={cn(variants[variant], className)}>
      <div className={cn(
        "w-4 h-4",
        variant === 'strong' ? 'text-[#0047FF]' : 'text-[#00D4FF]'
      )}>
        {icon}
      </div>
      <span className={cn(
        "font-medium",
        variant === 'strong' ? 'text-base text-white' : 'text-sm text-slate-300'
      )}>
        {label}
      </span>
    </div>
  );
}
```

---

## 8. CTA Component System

### Button States & Variants

**Primary Button**
```jsx
<button className="group relative px-6 py-3 rounded-lg bg-[#0033AD] text-white font-semibold text-base
                   hover:bg-[#0047FF] active:bg-[#001A5C]
                   transition-all duration-200
                   shadow-lg shadow-[#0033AD]/30 hover:shadow-xl hover:shadow-[#0047FF]/40
                   disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#0033AD]">
  <span className="relative z-10 flex items-center gap-2">
    Access Testnet Dashboard
    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
  </span>
</button>
```

**Secondary Button (Outline)**
```jsx
<button className="group px-6 py-3 rounded-lg bg-transparent text-white font-semibold text-base
                   border-2 border-slate-700 hover:border-[#0047FF]
                   transition-all duration-200
                   hover:bg-[#0047FF]/10
                   disabled:opacity-50 disabled:cursor-not-allowed">
  <span className="flex items-center gap-2">
    View Technical Docs
  </span>
</button>
```

**Tertiary Button (Text Link)**
```jsx
<button className="group inline-flex items-center gap-2 text-[#00D4FF] font-medium text-base
                   hover:text-[#0047FF] transition-colors duration-200">
  See Transaction Explorer
  <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
</button>
```

**Loading State**
```jsx
<button className="relative px-6 py-3 rounded-lg bg-[#0033AD] text-white font-semibold text-base
                   cursor-wait opacity-75" disabled>
  <span className="flex items-center gap-2">
    <Loader2 className="w-5 h-5 animate-spin" />
    Processing...
  </span>
</button>
```

### Complete CTA Component

```jsx
// components/ui/cta-button.tsx
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface CTAButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'tertiary';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  children: React.ReactNode;
}

export function CTAButton({
  variant = 'primary',
  loading = false,
  icon,
  iconPosition = 'right',
  children,
  className,
  disabled,
  ...props
}: CTAButtonProps) {
  const variants = {
    primary: cn(
      'group relative px-6 py-3 rounded-lg font-semibold text-base',
      'bg-[#0033AD] text-white',
      'hover:bg-[#0047FF] active:bg-[#001A5C]',
      'shadow-lg shadow-[#0033AD]/30 hover:shadow-xl hover:shadow-[#0047FF]/40',
      'transition-all duration-200',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#0033AD]'
    ),
    secondary: cn(
      'group px-6 py-3 rounded-lg font-semibold text-base',
      'bg-transparent text-white',
      'border-2 border-slate-700 hover:border-[#0047FF]',
      'hover:bg-[#0047FF]/10',
      'transition-all duration-200',
      'disabled:opacity-50 disabled:cursor-not-allowed'
    ),
    tertiary: cn(
      'group inline-flex items-center gap-2 font-medium text-base',
      'text-[#00D4FF] hover:text-[#0047FF]',
      'transition-colors duration-200',
      'disabled:opacity-50 disabled:cursor-not-allowed'
    )
  };

  const iconClasses = variant === 'primary' 
    ? 'w-5 h-5 group-hover:translate-x-1 transition-transform duration-200'
    : 'w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200';

  return (
    <button
      className={cn(variants[variant], loading && 'cursor-wait', className)}
      disabled={disabled || loading}
      {...props}
    >
      <span className={cn(
        'flex items-center gap-2',
        variant !== 'tertiary' && 'relative z-10'
      )}>
        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
        {!loading && icon && iconPosition === 'left' && (
          <span className={iconClasses}>{icon}</span>
        )}
        {children}
        {!loading && icon && iconPosition === 'right' && (
          <span className={iconClasses}>{icon}</span>
        )}
      </span>
    </button>
  );
}
```

---


## 9. Animations (Framer Motion)

### Entry Animations

```jsx
// Animation Variants
export const heroAnimations = {
  container: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  },
  
  headline: {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1] // Custom easing
      }
    }
  },
  
  subheadline: {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        delay: 0.1,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  },
  
  trustBadges: {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        delay: 0.2,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  },
  
  ctaGroup: {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        delay: 0.3,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  },
  
  visual: {
    hidden: { opacity: 0, scale: 0.9, x: 50 },
    visible: {
      opacity: 1,
      scale: 1,
      x: 0,
      transition: {
        duration: 0.8,
        delay: 0.4,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  }
};
```

### Orbital Motion (Hero Visual)

```jsx
// Continuous orbital rotation
export const orbitalMotion = {
  rotate: {
    rotate: 360,
    transition: {
      duration: 60,
      repeat: Infinity,
      ease: 'linear'
    }
  }
};

// Floating animation
export const floatingMotion = {
  float: {
    y: [-10, 10, -10],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: 'easeInOut'
    }
  }
};

// Pulse animation for nodes
export const pulseMotion = {
  pulse: {
    scale: [1, 1.2, 1],
    opacity: [0.6, 1, 0.6],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut'
    }
  }
};
```

### Background Parallax

```jsx
'use client';

import { useScroll, useTransform, motion } from 'framer-motion';
import { useRef } from 'react';

export function ParallaxBackground({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start']
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [1, 0.5, 0]);
  
  return (
    <div ref={ref} className="relative">
      <motion.div
        style={{ y, opacity }}
        className="absolute inset-0 -z-10"
      >
        {children}
      </motion.div>
    </div>
  );
}
```

### Button Micro-Interactions

```jsx
// Hover scale + glow
export const buttonHover = {
  rest: {
    scale: 1,
    boxShadow: '0 12px 24px rgba(0, 51, 173, 0.3)'
  },
  hover: {
    scale: 1.02,
    boxShadow: '0 16px 32px rgba(0, 71, 255, 0.4)',
    transition: {
      duration: 0.2,
      ease: 'easeOut'
    }
  },
  tap: {
    scale: 0.98,
    transition: {
      duration: 0.1,
      ease: 'easeIn'
    }
  }
};

// Icon slide
export const iconSlide = {
  rest: { x: 0 },
  hover: {
    x: 4,
    transition: {
      duration: 0.2,
      ease: 'easeOut'
    }
  }
};
```

### Performance Constraints

```jsx
// GPU-accelerated properties only
const gpuProps = ['transform', 'opacity'];

// Avoid animating these
const avoidProps = ['width', 'height', 'top', 'left', 'margin', 'padding'];

// Use will-change sparingly
<motion.div
  style={{ willChange: 'transform' }}
  animate={{ rotate: 360 }}
/>

// Reduce motion for accessibility
import { useReducedMotion } from 'framer-motion';

function Component() {
  const shouldReduceMotion = useReducedMotion();
  
  return (
    <motion.div
      animate={shouldReduceMotion ? {} : { rotate: 360 }}
    />
  );
}
```

---

## 10. Next.js + Tailwind Code (Full Hero Section)

### Main Hero Component

```jsx
// app/page.tsx or components/hero/hero-section.tsx
'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { useRef } from 'react';
import { HeroVisual } from './hero-visual';
import { TrustBadge } from '@/components/ui/trust-badge';
import { CTAButton } from '@/components/ui/cta-button';

const heroAnimations = {
  container: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  },
  item: {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  }
};

export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start']
  });
  
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const backgroundOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [1, 0.5, 0]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center overflow-hidden bg-[#0A0E1A]"
    >
      {/* Background Effects */}
      <motion.div
        style={{ y: backgroundY, opacity: backgroundOpacity }}
        className="absolute inset-0 -z-10"
      >
        <BackgroundEffects />
      </motion.div>

      {/* Content Grid */}
      <div className="relative w-full max-w-[1280px] mx-auto px-20 lg:px-10 md:px-6">
        <div className="grid grid-cols-12 gap-8 items-center">
          
          {/* Left Content - 55% */}
          <motion.div
            variants={heroAnimations.container}
            initial="hidden"
            animate="visible"
            className="col-span-7 lg:col-span-12 space-y-8"
          >
            {/* Headline */}
            <motion.h1
              variants={heroAnimations.item}
              className="text-[64px] lg:text-[48px] md:text-[40px] font-bold leading-[1.1] tracking-tight text-white"
            >
              Enterprise Payroll Infrastructure
              <br />
              <span className="text-[#0047FF]">Built on Cardano</span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              variants={heroAnimations.item}
              className="text-[20px] lg:text-[18px] md:text-[16px] leading-[1.6] text-[#8B92A8] max-w-[640px]"
            >
              Process stablecoin payments with multi-signature treasury controls,
              deterministic escrow logic, and instant settlement finality.
              <br />
              <span className="text-[#00D4FF] font-medium">
                Plutus V2 smart contracts. CIP-30 wallet integration. UTXO-based architecture.
              </span>
            </motion.p>

            {/* Trust Badges */}
            <motion.div
              variants={heroAnimations.item}
              className="flex flex-wrap gap-3"
            >
              <TrustBadge
                icon={<CardanoIcon />}
                label="Cardano Mainnet"
                variant="strong"
              />
              <TrustBadge
                icon={<ShieldIcon />}
                label="Multi-Sig Treasury"
                variant="subtle"
              />
              <TrustBadge
                icon={<ClockIcon />}
                label="Instant Settlement"
                variant="subtle"
              />
              <TrustBadge
                icon={<GlobeIcon />}
                label="40+ Countries"
                variant="subtle"
              />
            </motion.div>

            {/* CTA Group */}
            <motion.div
              variants={heroAnimations.item}
              className="flex flex-wrap gap-4 items-center"
            >
              <CTAButton
                variant="primary"
                icon={<ArrowRight />}
                iconPosition="right"
              >
                Access Testnet Dashboard
              </CTAButton>
              
              <CTAButton variant="secondary">
                View Technical Docs
              </CTAButton>
            </motion.div>

            {/* Microcopy */}
            <motion.p
              variants={heroAnimations.item}
              className="text-[14px] text-[#8B92A8]"
            >
              Preview Testnet • No wallet required to explore
            </motion.p>
          </motion.div>

          {/* Right Visual - 45% */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="col-span-5 lg:hidden"
          >
            <HeroVisual />
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-6 h-10 rounded-full border-2 border-[#0047FF]/40 flex items-start justify-center p-2"
        >
          <motion.div
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-1.5 h-1.5 rounded-full bg-[#00D4FF]"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
```

### Hero Visual Component (Orbital Network)

```jsx
// components/hero/hero-visual.tsx
'use client';

import { motion } from 'framer-motion';

export function HeroVisual() {
  return (
    <div className="relative w-full aspect-square max-w-[600px] mx-auto">
      {/* Central Orb */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <div className="relative w-[200px] h-[200px] rounded-full bg-gradient-to-br from-[#0033AD]/40 to-[#001A5C]/40 backdrop-blur-xl border border-[#0047FF]/30 shadow-2xl shadow-[#0033AD]/50">
          {/* Inner Glow */}
          <div className="absolute inset-4 rounded-full bg-gradient-to-br from-[#0047FF]/20 to-transparent" />
          
          {/* Cardano Pattern */}
          <svg
            className="absolute inset-0 w-full h-full opacity-40"
            viewBox="0 0 200 200"
            fill="none"
          >
            <circle cx="100" cy="60" r="20" stroke="#00D4FF" strokeWidth="2" />
            <circle cx="145" cy="100" r="20" stroke="#00D4FF" strokeWidth="2" />
            <circle cx="145" cy="140" r="20" stroke="#00D4FF" strokeWidth="2" />
            <circle cx="100" cy="180" r="20" stroke="#00D4FF" strokeWidth="2" />
            <circle cx="55" cy="140" r="20" stroke="#00D4FF" strokeWidth="2" />
            <circle cx="55" cy="100" r="20" stroke="#00D4FF" strokeWidth="2" />
          </svg>
        </div>
      </motion.div>

      {/* Orbital Rings */}
      {[1, 2, 3].map((ring, index) => (
        <motion.div
          key={ring}
          animate={{ rotate: 360 }}
          transition={{
            duration: 40 + index * 10,
            repeat: Infinity,
            ease: 'linear',
            delay: index * 0.5
          }}
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `scale(${1 + index * 0.3})`
          }}
        >
          <div
            className="w-full h-full rounded-full border border-[#0047FF]/20"
            style={{
              boxShadow: `0 0 20px rgba(0, 71, 255, ${0.1 - index * 0.02})`
            }}
          />
          
          {/* Orbital Nodes */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.6, 1, 0.6]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: index * 0.3
            }}
            className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#00D4FF] shadow-lg shadow-[#00D4FF]/50"
          />
        </motion.div>
      ))}

      {/* Connecting Lines */}
      <svg
        className="absolute inset-0 w-full h-full opacity-20"
        viewBox="0 0 600 600"
        fill="none"
      >
        <motion.line
          x1="300"
          y1="100"
          x2="300"
          y2="500"
          stroke="#0047FF"
          strokeWidth="1"
          strokeDasharray="4 4"
          animate={{ strokeDashoffset: [0, -8] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
        <motion.line
          x1="150"
          y1="200"
          x2="450"
          y2="400"
          stroke="#0047FF"
          strokeWidth="1"
          strokeDasharray="4 4"
          animate={{ strokeDashoffset: [0, -8] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear', delay: 0.5 }}
        />
        <motion.line
          x1="150"
          y1="400"
          x2="450"
          y2="200"
          stroke="#0047FF"
          strokeWidth="1"
          strokeDasharray="4 4"
          animate={{ strokeDashoffset: [0, -8] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear', delay: 1 }}
        />
      </svg>

      {/* Particle Field */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 30 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{
              x: Math.random() * 600,
              y: Math.random() * 600,
              opacity: Math.random() * 0.5
            }}
            animate={{
              y: [null, Math.random() * 600],
              opacity: [null, Math.random() * 0.5]
            }}
            transition={{
              duration: 10 + Math.random() * 10,
              repeat: Infinity,
              ease: 'linear',
              delay: Math.random() * 5
            }}
            className="absolute w-1 h-1 rounded-full bg-[#00D4FF]"
          />
        ))}
      </div>
    </div>
  );
}
```

### Background Effects Component

```jsx
// components/hero/background-effects.tsx
export function BackgroundEffects() {
  return (
    <div className="absolute inset-0">
      {/* Radial Gradients */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#0033AD]/15 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[#00D4FF]/10 rounded-full blur-[100px]" />
      
      {/* Dot Matrix */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle, #0047FF 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />
      
      {/* Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0A0E1A]/80" />
    </div>
  );
}
```

### Icon Components

```jsx
// components/ui/icons.tsx
export function CardanoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="6" r="2" fill="currentColor" />
      <circle cx="17" cy="10" r="2" fill="currentColor" />
      <circle cx="17" cy="14" r="2" fill="currentColor" />
      <circle cx="12" cy="18" r="2" fill="currentColor" />
      <circle cx="7" cy="14" r="2" fill="currentColor" />
      <circle cx="7" cy="10" r="2" fill="currentColor" />
    </svg>
  );
}

export function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

export function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

export function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
```

### Tailwind Config Extensions

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        'cardano-blue': '#0033AD',
        'cardano-deep': '#001A5C',
        'cardano-bright': '#0047FF',
        'cardano-electric': '#00D4FF',
        'obsidian': '#0A0E1A',
        'slate-deep': '#1A1F2E',
        'slate-mid': '#2A3142',
        'slate-light': '#8B92A8',
        'success-green': '#00C48C',
        'warning-amber': '#FFB020',
        'error-red': '#FF4757'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(0, 51, 173, 0.4), 0 0 40px rgba(0, 51, 173, 0.2)',
        'glow-electric': '0 0 20px rgba(0, 212, 255, 0.5), 0 0 40px rgba(0, 212, 255, 0.3)'
      },
      animation: {
        'spin-slow': 'spin 60s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite'
      }
    }
  }
};
```

---

## 11. Asset Export List

### Required Assets

**SVG Backgrounds** (Save to `/public/backgrounds/`)
- `particle-mesh.svg` - Particle mesh network
- `dot-matrix.svg` - Cardano dot matrix grid
- `radial-gradient.svg` - Soft radial gradient field
- `orbit-rings.svg` - Orbit rings
- `hex-grid.svg` - Polygonal block grid
- `cardano-badge.svg` - Abstract Cardano badge rings

**Icons** (Inline in components or save to `/public/icons/`)
- `cardano-logo.svg` - Cardano brand icon
- `shield.svg` - Security icon
- `clock.svg` - Speed icon
- `globe.svg` - Global icon

**Fonts** (Load via next/font)
```jsx
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-inter'
});
```

### Folder Structure

```
public/
├── backgrounds/
│   ├── particle-mesh.svg
│   ├── dot-matrix.svg
│   ├── radial-gradient.svg
│   ├── orbit-rings.svg
│   ├── hex-grid.svg
│   └── cardano-badge.svg
└── icons/
    ├── cardano-logo.svg
    ├── shield.svg
    ├── clock.svg
    └── globe.svg

components/
├── hero/
│   ├── hero-section.tsx
│   ├── hero-visual.tsx
│   └── background-effects.tsx
└── ui/
    ├── trust-badge.tsx
    ├── cta-button.tsx
    └── icons.tsx
```

### Lazy Loading Strategy

**Critical (Load Immediately)**
- Hero text content
- Primary CTA button
- Background gradients (CSS)

**Deferred (Load After Paint)**
- Hero visual SVG animations
- Particle effects
- Secondary CTAs

**Lazy (Load On Interaction)**
- Modal content
- Documentation links
- External resources

```jsx
// Example: Lazy load heavy visual
import dynamic from 'next/dynamic';

const HeroVisual = dynamic(() => import('./hero-visual'), {
  loading: () => <div className="w-full h-full animate-pulse bg-slate-900/20" />,
  ssr: false // Client-side only for animations
});
```

### Performance Checklist

✅ Inline critical CSS
✅ Preload Inter font
✅ Use next/image for any raster images
✅ Minimize SVG file sizes (SVGO)
✅ GPU-accelerate animations (transform, opacity only)
✅ Implement will-change sparingly
✅ Use CSS containment for isolated components
✅ Defer non-critical JavaScript
✅ Implement Intersection Observer for scroll animations
✅ Test on mobile devices (60fps target)

---

## Implementation Checklist

### Phase 1: Foundation (Day 1)
- [ ] Install dependencies (framer-motion, lucide-react)
- [ ] Update Tailwind config with Cardano colors
- [ ] Create folder structure
- [ ] Export SVG backgrounds
- [ ] Set up font loading

### Phase 2: Components (Day 2)
- [ ] Build TrustBadge component
- [ ] Build CTAButton component
- [ ] Build Icon components
- [ ] Test component variants
- [ ] Verify accessibility (ARIA, keyboard nav)

### Phase 3: Hero Layout (Day 3)
- [ ] Create HeroSection component
- [ ] Implement responsive grid
- [ ] Add entry animations
- [ ] Test mobile/tablet breakpoints
- [ ] Optimize spacing

### Phase 4: Visual Effects (Day 4)
- [ ] Build HeroVisual component
- [ ] Implement orbital animations
- [ ] Add particle field
- [ ] Create BackgroundEffects
- [ ] Test animation performance

### Phase 5: Polish (Day 5)
- [ ] Add scroll parallax
- [ ] Implement hover interactions
- [ ] Add scroll indicator
- [ ] Test reduced motion
- [ ] Optimize LCP/CLS
- [ ] Cross-browser testing
- [ ] Mobile device testing

---

## Success Metrics

**Visual Quality**
- Unique Cardano identity (no generic SaaS patterns)
- Premium enterprise aesthetic
- Consistent with brand guidelines

**Performance**
- LCP < 2.5s
- CLS < 0.1
- FID < 100ms
- 60fps animations on desktop
- 30fps minimum on mobile

**Accessibility**
- WCAG 2.1 AA compliance
- Keyboard navigation
- Screen reader support
- Reduced motion support
- 7:1 contrast ratio for body text

**Conversion**
- Clear value proposition
- Prominent CTAs
- Trust indicators visible
- Mobile-optimized

---

## Final Notes

This redesign transforms CardanoPay's hero from generic SaaS to premium Cardano-native enterprise platform. The orbital network visual, precise typography, and technical copywriting establish authority while the animation system maintains performance.

Key differentiators:
- Asymmetric 55/45 layout (not centered)
- Cardano's circular/orbital visual language
- Technical, authoritative copy (no buzzwords)
- GPU-optimized animations
- Enterprise color palette
- Production-ready code

Deploy this hero and CardanoPay will immediately signal premium positioning in the blockchain payroll space.
