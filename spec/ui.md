# TripSearch — UI / Design Specification

## Design Direction

Theme:
- dark aviation terminal
- radar systems
- modern flight booking UI
- globe-centric experience

Visual inspiration:
- Google Flights
- FlightRadar24
- Linear
- Apple Weather globe
- Vercel dashboard

---

## Primary Visual Identity

Main vibe:
- blue + green earth aesthetic
- ocean + atmosphere inspired
- glowing aviation routes
- dark futuristic travel terminal

The app should feel:
- calm
- premium
- exploratory
- data-dense but readable

---

## Color Palette

```css
:root {
  --color-bg: #050816;
  --color-surface: #0B1120;
  --color-surface-2: #111827;

  --color-blue: #2563EB;
  --color-cyan: #06B6D4;
  --color-green: #10B981;
  --color-mint: #34D399;

  --color-text: #E5E7EB;
  --color-muted: #64748B;

  --color-border: rgba(255,255,255,0.08);
}


Globe Styling
dark Earth texture
blue oceans
cyan flight arcs
green destination glow
subtle atmosphere bloom
animated route dashes
slow auto rotation
Typography

Font:

Figtree
Weight 300 only

Rules:

large airy headings
minimal font weight
slightly tight price spacing
clean labels
Homepage
Full-screen globe background
Dark transparent overlay
Floating glassmorphism form
Centered vertically and horizontally
Sidebar Cards

Selected state:

blue left border
elevated surface
subtle glow

Hover:

slight lift
brighter border
Hotel Cards
horizontal image strip
rounded images
guest rating badges
soft shadows
green rating accents
Mobile UX
bottom drawer for combinations
swipe navigation between combinations
sticky total summary
thumb-friendly spacing
Animations

Use:

Framer Motion
soft fades
subtle transforms
no aggressive bouncing

Avoid:

heavy parallax
flashy neon cyberpunk
overly saturated gradients