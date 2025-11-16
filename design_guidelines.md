# Design Guidelines: FHEVM SkillMatch - Vibrant Edition

## Design Philosophy

**Vibrant & Human-Centered**: A fresh, energetic take on web3 job matching that breaks away from corporate sterility. This design embraces color, personality, and asymmetry to create an interface that feels crafted by humans, for humans.

**Core Principle**: Confidence through color. Security through transparency. The encryption is complex—the interface is delightful.

---

## Color System

### Primary Palette
**Purple (Primary)** - HSL: 280° 65% 60%
- Main brand color
- Primary buttons and links
- Key interactive elements
- Represents trust and innovation

**Teal (Secondary)** - HSL: 175° 55% 50%
- Secondary actions
- Supporting UI elements
- Accent highlights
- Represents growth and collaboration

**Warm Yellow (Accent)** - HSL: 45° 95% 65%
- Attention-grabbing highlights
- Success states
- Call-to-action elements
- Represents energy and opportunity

### Supporting Colors
- **Background Light**: Soft purple tint (280° 20% 99%)
- **Card Backgrounds**: Slightly deeper purple tint (280° 25% 97%)
- **Destructive**: Coral red (350° 85% 58%)
- **Muted Text**: Purple-gray (280° 10% 45%)

### Dark Mode
All colors shift to deeper, richer tones while maintaining vibrant character:
- Primary: 280° 70% 65%
- Secondary: 175° 60% 55%
- Accent: 45° 100% 70%
- Background: Deep purple-black (280° 25% 8%)

---

## Typography System

**Primary Font**: Inter (Google Fonts)
- Headers: 600-700 weight (bold to extra-bold)
- Body: 400 weight
- Emphasis: 500-600 weight

**Type Scale**:
- Hero headings: text-5xl to text-6xl (48-60px)
- Page titles: text-3xl (30px)
- Section headers: text-2xl (24px)
- Card titles: text-lg to text-xl (18-20px)
- Body text: text-base (16px)
- Labels: text-sm (14px)
- Fine print: text-xs (12px)

**Special Effects**:
- Gradient text for hero elements
- Uppercase labels with tracking for stat cards
- Bold weights for emphasis and hierarchy

---

## Layout Philosophy

### Asymmetry & Visual Interest
- **Offset grids**: Cards at different vertical positions
- **Varied card heights**: Natural, organic feel
- **Gradient overlays**: Subtle color washes
- **Border accents**: Colorful left borders on cards (4px)

### Spacing Strategy
- Generous whitespace (8, 12, 16 units)
- Breathing room between sections
- Tighter grouping for related elements
- Consistent padding across components

---

## Component Design

### Stat Cards
**Colorful Variants**:
- Each card uses different color (primary/secondary/accent)
- Left border accent (4px)
- Gradient background wash
- Large, bold numbers (text-4xl)
- Colored icon in rounded square

**Example**:
```tsx
<StatCard 
  variant="primary"  // or "secondary" or "accent"
  title="Active Matches"
  value={25}
  icon={Target}
/>
```

### Cards
- Subtle gradient backgrounds
- Hover elevation effects
- Colorful borders for emphasis
- Rounded corners (rounded-lg)
- Shadow on hover only

### Buttons
**Primary**: Gradient background (primary → secondary)
- Bold, attention-grabbing
- White text
- Smooth hover opacity

**Secondary**: Outlined with teal
- Clean, professional
- Colored text and border

**Accent**: Warm yellow background
- High energy
- For important CTAs

### Badges
- Rounded full pills
- Colored backgrounds (primary/secondary/accent)
- Small, compact
- Used for status and labels

---

## Special Visual Elements

### Gradients
Used strategically for impact:
- **Hero text**: `from-primary via-secondary to-accent`
- **Button backgrounds**: `from-primary to-secondary`
- **Card accents**: `from-{color}/5 to-transparent`
- **CTA cards**: Subtle color washes across multiple colors

### Icons
**Lucide Icons** in colored containers:
- Background: Solid color (primary/secondary/accent)
- Rounded: `rounded-lg` or `rounded-xl`
- Size: 16-24px icons in 40-48px containers
- White icon color for solid backgrounds

### Animation & Interaction
- `hover-elevate` class for cards
- Smooth opacity transitions on buttons
- Hot module replacement (instant updates)
- No aggressive animations, subtle only

---

## Page-Specific Layouts

### Landing Page
**Hero Section**:
- Two-column grid (text left, cards right)
- Gradient accent badge at top
- Large gradient headline
- CTA buttons with icons
- Offset card grid (4 cards in 2x2 with vertical shifts)

**How It Works**:
- Side-by-side freelancer/employer cards
- Numbered steps with colored circles
- Gradient background washes
- Icon headers in colored squares

**Footer**:
- Badges showing key features
- Minimal text
- Clean separator

### Dashboards
**Stat Cards Row**:
- 3-column grid
- Each with different color variant
- Large numbers, uppercase labels
- Icon in colored square

**Content Cards**:
- Hover effects
- Encryption badges
- Match scores with visual indicators
- Colorful status badges

---

## Accessibility

- WCAG AA contrast maintained despite vibrant colors
- Focus rings use primary color
- All interactive elements have clear hover states
- Semantic HTML throughout
- ARIA labels for icon-only buttons
- Keyboard navigation fully supported

---

## Brand Personality

**What This Design Says**:
- ✨ Innovative and forward-thinking
- 🎨 Creative and human-centered
- 💪 Confident and energetic
- 🔐 Secure but approachable
- 🌈 Vibrant and memorable

**What We Avoid**:
- ❌ Corporate sterility
- ❌ Generic SaaS templates
- ❌ Overly serious/formal tone
- ❌ Monochromatic boredom
- ❌ AI-generated uniformity

---

## Implementation Notes

### Color Usage in Code
```css
/* Primary purple */
bg-primary text-primary border-primary

/* Secondary teal */  
bg-secondary text-secondary border-secondary

/* Accent yellow */
bg-accent text-accent border-accent

/* Gradients */
bg-gradient-to-r from-primary to-secondary
bg-gradient-to-br from-primary/5 to-transparent
```

### Component Patterns
- Always use `variant` prop on StatCard
- Add `hover-elevate` to interactive cards
- Use `border-l-4` for colorful accents
- Gradients for hero elements and CTAs
- Icons in colored rounded containers

---

This design system creates a memorable, human-feeling interface that stands out in the web3 space while maintaining professional credibility and accessibility.
