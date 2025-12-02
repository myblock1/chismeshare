# Design Guidelines for "La Chusma"

## Design Approach

**Reference-Based Approach** drawing from Reddit's card-based feed, Twitter's conversational simplicity, and Nextdoor's location-centric interface, with a playful, slightly rebellious edge befitting an anonymous gossip platform.

**Core Principles:**
- Mobile-first, thumb-friendly interactions
- Playful anonymity with visual personality
- Scannable, dense information without feeling cluttered
- Clear location hierarchy as primary organizing principle

---

## Typography

**Font Stack:** 
- Primary: 'Inter' (Google Fonts) - clean, modern, excellent readability
- Accent: 'Space Grotesk' (Google Fonts) - for "La Chusma" branding and section headers

**Hierarchy:**
- App title/logo: Space Grotesk, text-2xl/text-3xl, font-bold
- Card titles: Inter, text-lg, font-semibold
- Body text: Inter, text-base, font-normal
- Location breadcrumbs: Inter, text-sm, font-medium
- Metadata (dates, counts): Inter, text-xs/text-sm, font-normal
- Buttons/CTAs: Inter, text-sm, font-semibold

---

## Layout System

**Spacing Primitives:** Use Tailwind units: 2, 3, 4, 6, 8, 12, 16 for consistent rhythm
- Component padding: p-4, p-6
- Card spacing: gap-4, space-y-6
- Section margins: mt-8, mb-12
- Button padding: px-6 py-3

**Grid Structure:**
- Single column feed on mobile (max-w-2xl centered)
- Search filters stack vertically on mobile, 2-column grid on tablet+
- Response threads: single column with left border indicator

---

## Component Library

### Navigation Header
- Fixed top bar with gradient or solid background
- "La Chusma" logo/wordmark (left)
- "Compartir un Chisme" primary CTA button (right, prominent)
- Subtle shadow for elevation

### Search/Filter Panel
- Contained card with rounded corners
- Cascading dropdowns (Province → City → Street)
- Number inputs with step indicators showing "multiples of 100"
- Search button: full-width on mobile, right-aligned on desktop
- Visual feedback for active filters (chips/badges)

### Gossip Cards (Feed)
- Elevated cards with subtle shadow and rounded corners (rounded-lg)
- Header: Category badge (pill-shaped, small) + timestamp (muted text)
- Title: Bold, prominent, truncated if needed
- Location breadcrumb: Icon + "Province > City > Street 800-900" format
- Content preview: 2-3 line clamp with "Ver más" link
- Footer action bar: Upvote/downvote buttons with count, comment count, report icon
- Hover state: subtle lift effect

### Vote System
- Up/down arrow buttons (icon-based, no background)
- Score display between arrows
- Active state: filled icon with accent treatment
- Compact horizontal layout

### Response Threads
- Nested under expanded gossip card
- Each response: small avatar placeholder (colored circle with initials of anonymous alias)
- Anonymous alias in bold: "Vecino #123" or "Gato Amarillo"
- Text content below
- Timestamp (small, muted)
- Left border accent line for visual thread connection

### Modal/Dialog (New Gossip)
- Centered overlay with backdrop blur
- Generous padding (p-6 to p-8)
- Form fields clearly labeled with character counters
- Location inputs mirror search filters
- Large textarea for content
- Error messages: inline, near relevant field
- Submit button: prominent, bottom-right or full-width on mobile

### Tabs/Sorting Controls
- Pill-style tab buttons for "Más Recientes" / "Más Populares"
- Active tab: filled background, inactive: transparent with border

---

## Interaction Patterns

- **Tap targets:** Minimum 44x44px for mobile
- **Loading states:** Skeleton screens for feed cards
- **Empty states:** Friendly illustration + helpful message ("No hay chismes en esta zona... ¡Sé el primero!")
- **Form validation:** Real-time character counters, inline error messages
- **Success feedback:** Toast notifications for posted gossip/response

---

## Visual Personality

- **Tone:** Slightly playful, neighborhood-friendly, encouraging anonymous sharing
- **Iconography:** Use Heroicons (outline for inactive, solid for active states)
- **Imagery:** No hero image needed - this is content/feed-focused
- **Badges/Pills:** Rounded-full for categories, small text, semi-transparent backgrounds
- **Elevation:** Use subtle shadows (shadow-sm, shadow-md) for cards and modals
- **Anonymous Avatars:** Generate colorful geometric or emoji-based placeholders

---

## Mobile Optimization

- Bottom-sheet style modal on mobile for new gossip form
- Sticky search bar that collapses on scroll
- Large, thumb-friendly vote buttons
- Swipe gestures not required but consider for future enhancement
- Accessible tap targets throughout