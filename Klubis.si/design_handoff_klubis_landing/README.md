# Handoff: Klubis.si Landing Page

## Overview
Interactive landing page for **klubis.si**, a SaaS platform for managing Slovenian sports clubs. The page targets non-technical club presidents and treasurers (40-60 years old) and drives free trial signups. Content is entirely in Slovenian.

## About the Design Files
The files in this bundle are **design references created in HTML** — prototypes showing intended look and behavior, not production code to copy directly. The task is to **recreate these HTML designs in the target codebase's existing Next.js/React/Tailwind environment** using its established patterns, components, and libraries.

The existing codebase uses:
- **Next.js** (App Router)
- **React** with TypeScript
- **Tailwind CSS** with custom config
- **Supabase** for backend
- **Lucide React** for icons
- Google Fonts: **DM Sans** (body) + **Instrument Serif** (headings)

## Fidelity
**High-fidelity (hifi)**: These are pixel-perfect mockups with final colors, typography, spacing, and interactions. The developer should recreate the UI using the codebase's existing Tailwind config and component patterns (e.g., `StatCard`, `StatusBadge`, `PageHeader`, `Sidebar` components already exist).

## Design Variants
Three landing page variants were created, each adding different conversion-focused sections to a shared base:

| File | Focus | Unique Sections |
|------|-------|-----------------|
| `Design 1.html` | Trust & Friction Reduction | TrustBar, FAQ accordion, GuaranteeStrip |
| `Design 2.html` | Interactive Value Demo | Before/After comparison, Time calculator, UPN QR preview |
| `Design 3.html` | Social Proof | Logo wall, Testimonials, FAQ |

All share: Hero with interactive demo, Features grid, Savings calculator, How it works, Pricing, Final CTA, Footer.

---

## Screens / Sections

### 1. Pilot Banner
- Full-width green bar at top
- Background: `--brand-dark` (#15803d)
- White text, 13px DM Sans 500
- Rocket icon (Lucide) + text + underlined link
- Centered, flex row, gap 8px

### 2. Navbar
- Sticky top, 64px height
- Background: `rgba(245,245,240,0.92)` with `backdrop-filter: blur(12px)`
- Border-bottom appears on scroll (1px `--border`)
- **Scroll progress bar**: 2px green line at very top, width = scroll percentage
- Logo left (36px height), nav links right
- Links: "Funkcionalnosti", "Kako deluje", "Cenik" — 14px, `--text-sec` color
- CTA button: "Prijava za člane" — outlined, rounded-xl (12px), 600 weight
- Mobile: hamburger menu, vertical link stack

### 3. Hero Section
- Min-height: 88vh, flex centered
- Grid: `1fr 1.2fr`, gap 40px
- Decorative blob: absolute positioned, brand-light color, 420px circle, blur(80px), 0.6 opacity
- **Left column:**
  - Label: "Središče za športne klube" — 11px, 700 weight, uppercase, 0.1em spacing, brand color
  - H1: "Upravljanje kluba\n*brez* tajnice." — Instrument Serif, clamp(36px, 5.5vw, 56px), line-height 1.08
  - Subtext: 16px DM Sans, `--text-sec`, line-height 1.7, max-width 420px
  - CTA: "Začni brezplačno preizkušnjo" — brand bg, white text, 12px 24px padding, rounded-2xl (14px), shadow
  - Ghost link: "Poglej kako deluje →"
  - Stat pills: 3 rounded-full pills ("2 min / Postavitev", "0 € / Skriti stroški", "1 mes / Brezplačni preizkus") — white bg, 1px border, 13px text
- **Right column:**
  - Interactive dashboard demo in browser window chrome
  - Perspective transform: `rotateY(-4deg) rotateX(2deg)`, flattens on hover
  - Shadow: `0 30px 80px rgba(0,0,0,0.18)`
- **Scroll animations:** Left text slides from left, demo scales in with blur-clear, pills pop with spring easing

### 4. Interactive Dashboard Demo
- Browser chrome: macOS-style dots (red/yellow/green) + URL bar showing "app.klubis.si/dashboard"
- **Dark theme** matching real app: bg #111111, cards #161616, sidebar #0e0e0e
- Icon-only sidebar (54px wide) with logo + 3 nav icons (Domov, Člani, Plačila)
- Active nav: green tint background, green icon color
- **Auto-rotates** through 3 views every 5 seconds, stops on user interaction
- **Toast notifications** every 7 seconds: green bg, slides up from bottom
- "Preizkusi interaktivni demo" hint badge, pulses, disappears on first click

#### Dashboard View (Domov)
- Greeting: "Dober dan, Žan Luka" — 20px bold
- 3 stat cards in grid: Aktivni člani (127), Skupaj prejeto (4 280 €), Dolg članov (680 €)
  - Each: dark card, icon in colored circle, animated counter on first view
- 4 quick action tiles: Dodaj člana, UPN plačilo, Sporočilo, Izvozi
- Mini members table: 4 rows, avatar initials + name + email, selekcija, status badge

#### Members View (Člani)
- Header with "+ Dodaj člana" button
- **Working search input** that filters members in real-time
- Filter badges: Vsi (8), Aktivni (6), V mirovanju (1), Neaktivni (1) — clickable, active = green outline
- Table: 8 members with initials avatar, name, email, selekcija, članarina type, status badge, vpisan date
- Row hover highlight

#### Payments View (Plačila)
- 3 stat cards: Prejeto (560 €), Za izterjavo (340 €), Delež plačanih (50%)
- Table: 6 payments with QR button per row
- **QR Modal**: Opens on QR click, shows member name, amount, fake QR grid, "Prenesi PDF" button
  - Backdrop: `rgba(0,0,0,0.5)` + `blur(4px)`
  - Modal: dark card, 240px wide, rounded-2xl

#### Status Badges
| Status | Label | Background | Color | Icon |
|--------|-------|------------|-------|------|
| aktiven | Aktiven | green 10% | #22c55e | checkCircle |
| v_mirovanju | V mirovanju | amber 10% | #f59e0b | clock |
| neaktiven | Neaktiven | slate 12% | #64748b | xMark |
| placano | Plačano | green 10% | #22c55e | checkCircle |
| neplacano | Še ni plačano | slate 12% | #94a3b8 | clock |
| zapadlo | Zapadlo | red 10% | #ef4444 | xCircle |

### 5. Trust Bar (Design 1)
- Full-width, card bg, top+bottom 1px border
- 4 items centered: "GDPR skladno", "Podatki v EU", "Vse SLO banke", "Izvoz kadarkoli"
- Each: icon (brand color) + text (13px, 500 weight, `--text-sec`)

### 6. Features Section
- White background section
- Label + heading: "Vse, kar klub\nresnično potrebuje."
- Grid: 3 columns, first card spans 2 columns
- 5 feature cards:
  - bg: `--lp-bg`, border: 1px `--border`, rounded-2xl
  - Hover: white bg, darker border, subtle shadow
  - Icon: 40x40px, rounded-xl, brand-light bg, brand-medium border
  - Title (15px 600) + tag pill (10px, brand colors) + description (13px, `--text-sec`)
- Features: Evidenca članov, UPN QR kode, Avtomatski e-opomniki, Članski portal, Izvoz Excel & PDF

### 7. Savings Calculator
- Grid: 1fr 1fr, gap 48px
- Left: label + heading + subtext
- Right: white card with:
  - Range slider (0-500€, step 10)
  - 3 result cards: Zdaj / klubis.si / Prihranek
  - Summary bar: green tint with savings percentage

### 8. How It Works
- 3 step cards in grid
- Each: large serif number (01/02/03, brand color 25% opacity), title (17px 700), description
- Animated connecting line between steps (green gradient, scaleX animation)
- Arrow icons between cards (hidden on mobile)

### 9. FAQ Accordion (Design 1 & 3)
- Max-width 720px centered
- 6 questions with expand/collapse
- Smooth max-height transition (0.35s cubic-bezier)
- + icon rotates 45° to × when open
- Questions:
  1. "Kaj če nimam tehničnega znanja?"
  2. "Ali deluje z mojo banko?"
  3. "Kaj se zgodi z mojimi podatki, če preneham?"
  4. "Koliko časa traja nastavitev?"
  5. "Kaj če imam samo 15 članov?"
  6. "Ali je primerno za otroške selekcije?"

### 10. Before/After (Design 2)
- Grid: 1fr auto 1fr, gap 24px
- Left "Prej — Excel": fake spreadsheet with monospace font, red warnings for missing data
- Center: green circle with arrow icon, bounces in
- Right "Potem — Klubis.si": clean member list with avatars, badges
- Tags: red "Prej" and green "Potem" pills

### 11. Time Calculator (Design 2)
- Same layout as savings calc
- Range: 1-15 hours/week
- Shows: current hours → 20 min with Klubis → X hours/year saved → Y work days

### 12. UPN QR Preview (Design 2)
- Grid: 1fr 1fr
- Left: 3 input fields (IBAN, Znesek, Ime člana) — editable
- Right: card showing generated QR pattern + amount + name + IBAN
- Note: "Dejanska QR koda se generira po registraciji"

### 13. Testimonials (Design 3)
- 3-column grid
- Each card: italic quote, avatar (initials), name, role + club
- Cards: white bg, 1px border, rounded-2xl, hover shows brand-medium border + shadow

### 14. Logo Wall (Design 3)
- Centered label: "Zaupajo nam klubi po vsej Sloveniji"
- Flex row of club name pills: white bg, 1px border, 13px 600 weight
- 7 clubs: NK Dravinja, ŠD Triglav, KK Šentjur, NK Cunkovci, TK Maribor, RK Celje, OK Ljubljana

### 15. Pricing Section
- 4-column grid
- Pilot callout: brand-light bg, rocket icon, text, CTA button
- 4 tiers: Starter (Brezplačno), Klub (19 €), Klub+ (39 €), Pro (79 €)
- Klub tier highlighted: brand-medium border, shadow, "Priporočeno" badge, "1 mes brezplačno ↗" label
- Feature lists with check icons
- CTA buttons: primary for highlighted, outline for others

### 16. Final CTA
- Dark green background (`--brand-darker` / #14532d)
- Radial gradient glow
- Centered text: "Registrirajte klub danes,\nbrezplačno za cel mesec."
- White text, Instrument Serif
- Large primary CTA button

### 17. Footer
- Card background, top border
- Two columns: logo + description | nav links
- Bottom bar: copyright | GDPR note with shield icon

---

## Interactions & Behavior

### Scroll Animations
All sections use IntersectionObserver-based reveal animations:
- `revealUp`: fade + translateY(32px), 0.7s cubic-bezier(0.16,1,0.3,1)
- `revealLeft`: fade + translateX(-40px)
- `revealRight`: fade + translateX(40px)
- `revealScale`: fade + scale(0.92) + blur(6px)
- `revealPop`: fade + scale(0.85) + translateY(16px), spring easing cubic-bezier(0.34,1.56,0.64,1)
- Staggered delays per child element (0.06-0.15s increments)
- Hero demo has parallax (speed 0.08)

### Demo Dashboard
- Sidebar click → view switch with fade-in animation
- Auto-rotation: cycles dashboard→members→payments every 5s, stops on first interaction
- Search: real-time filtering of member list
- Filter badges: toggle filter state
- QR button: opens modal overlay
- Toast: appears every 7s, slides up, disappears after 2.8s

### Navbar
- Scroll progress bar updates on scroll
- Background border appears after 20px scroll
- Mobile hamburger toggles menu

### FAQ
- Click question → smooth expand/collapse via max-height transition
- Only one item open at a time

### Savings Calculator
- Range slider updates all values reactively
- Summary text changes dynamically

---

## Design Tokens

### Colors — Landing Page (Light)
| Token | Value | Usage |
|-------|-------|-------|
| `--lp-bg` | `#f5f5f0` | Page background (cream) |
| `--lp-card` | `#ffffff` | Card backgrounds |
| `--lp-text` | `#0f172a` | Primary text |
| `--lp-text-sec` | `#475569` | Secondary text |
| `--lp-muted` | `#94a3b8` | Muted text, hints |
| `--lp-border` | `#e2e8f0` | Borders |
| `--lp-brand` | `#16a34a` | Primary green |
| `--lp-brand-light` | `#f0fdf4` | Light green tint |
| `--lp-brand-medium` | `#bbf7d0` | Medium green |
| `--lp-brand-dark` | `#15803d` | Dark green |
| `--lp-brand-darker` | `#14532d` | Darkest green (CTA bg) |

### Colors — Dashboard Demo (Dark)
| Token | Value | Usage |
|-------|-------|-------|
| bg | `#111111` | Main background |
| card | `#161616` | Card/elevated surfaces |
| sidebar | `#0e0e0e` | Sidebar background |
| text | `#f1f5f9` | Primary text |
| textSec | `#94a3b8` | Secondary text |
| textMuted | `#64748b` | Muted text |
| border | `rgba(255,255,255,0.06)` | Borders |
| green | `#22c55e` | Accent green |
| amber | `#f59e0b` | Warning amber |
| red | `#ef4444` | Error red |

### Colors — Dark Mode Landing Page
| Token | Value |
|-------|-------|
| `--lp-bg` | `#0a0a0a` |
| `--lp-card` | `#141414` |
| `--lp-text` | `#f1f5f9` |
| `--lp-text-sec` | `#cbd5e1` |
| `--lp-muted` | `#64748b` |
| `--lp-border` | `#1e1e1e` |

### Color Themes (switchable via Tweaks)
| Theme | Brand | Light | Medium | Dark |
|-------|-------|-------|--------|------|
| green | `#16a34a` | `#f0fdf4` | `#bbf7d0` | `#15803d` |
| blue | `#2563eb` | `#eff6ff` | `#bfdbfe` | `#1d4ed8` |
| teal | `#0d9488` | `#f0fdfa` | `#99f6e4` | `#0f766e` |
| violet | `#7c3aed` | `#f5f3ff` | `#ddd6fe` | `#6d28d9` |

### Typography
| Element | Font | Size | Weight | Line-height | Letter-spacing |
|---------|------|------|--------|-------------|----------------|
| Body | DM Sans | 16px | 400 | 1.6 | — |
| H1 (hero) | Instrument Serif | clamp(36-56px) | 400 | 1.08 | — |
| H2 (section) | Instrument Serif | clamp(32-48px) | 400 | 1.1 | — |
| Label | DM Sans | 11px | 700 | — | 0.1em |
| Nav link | DM Sans | 14px | 400 | — | — |
| Button | DM Sans | 14px | 600 | — | — |
| Card title | DM Sans | 15px | 600 | — | — |
| Card body | DM Sans | 13px | 400 | 1.6 | — |
| Badge | DM Sans | 11px | 500 | — | — |

### Spacing
- Section padding: 96px vertical
- Container max-width: 1120px, 24px horizontal padding
- Card padding: 24-32px
- Card border-radius: 16px (rounded-2xl)
- Button border-radius: 14px
- Badge border-radius: 20px (pill)
- Grid gaps: 14px (features, pricing), 24px (steps), 40-48px (hero, calc)

### Shadows
- Card hover: `0 2px 12px rgba(0,0,0,0.04)`
- Demo frame: `0 30px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.08)`
- Primary button: `0 4px 16px rgba(22,163,74,0.2)`

---

## Assets
- `public/klubis_logo_z_napisom.png` — Full logo with text (navbar, footer)
- `public/klubis_logo2-removebg-preview.png` — Icon-only logo (demo sidebar)
- Icons: All from **Lucide React** (home, users, creditCard, search, trendingUp, alertTriangle, check, clock, x, qrCode, arrowRight, userPlus, fileText, mail, layout, shield, rocket, menu, layers, send, checkCircle, xCircle)

## Files
| File | Description |
|------|-------------|
| `Design 1.html` | Trust & friction reduction variant |
| `Design 2.html` | Interactive value demo variant |
| `Design 3.html` | Social proof variant |
| `Klubis Landing.html` | Base landing page (shared sections only) |
| `demo-app.jsx` | Interactive dashboard demo component |
| `landing-sections.jsx` | Core landing page sections (Navbar, Hero, Features, Calculator, Steps, Pricing, CTA, Footer) |
| `new-sections.jsx` | Additional sections (TrustBar, FAQ, GuaranteeStrip, BeforeAfter, TimeCalc, UPNPreview, Testimonials, LogoWall) |
| `tweaks-panel.jsx` | Tweaks panel UI framework |
