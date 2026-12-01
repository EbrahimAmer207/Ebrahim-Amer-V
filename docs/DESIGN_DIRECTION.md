# Design Direction: "Editorial Systems Craft" (Bilingual Light & Dark)

**Design Objective:** Replace the current cyberpunk-cyan particle template aesthetic (`#050505` + `#00D4FF` blobs + fake macOS browser dots + `<Background3D />`) with a calm, high-precision product engineering identity built cleanly across **Light Mode**, **Dark Mode**, **English LTR**, and **Arabic RTL**.

---

## 1. Visual Identity & Aesthetic Principles

1. **Product-Grade Hairline Craft:** Crisp `1px` hairline structural rules (`var(--border-subtle)`), intentional negative space, and clean editorial proportions carry hierarchy—instead of neon glows, floating radial gradients, or heavy blur stacks.
2. **Real Interface Framing (Zero Fake Chrome):** Show real desktop/mobile product previews in crisp `16/10` (`1px`-bordered) architectural frames with clean aspect ratios and explanatory captions. Remove fake red/yellow/green macOS traffic lights and rotated glowing photo squares.
3. **Equal First-Class Light & Dark Parity:**
   - **Light Mode ("Warm Alabaster & Ink"):** `#FAF9F7` canvas background prevents clinical glare; `#FFFFFF` elevated cards with tactile `1px` borders.
   - **Dark Mode ("Graphite Obsidian & Chalk"):** `#0B0C0F` slate-warm obsidian canvas (never harsh `#000000`); `#12141A` elevated surfaces with calibrated highlight hairlines.
4. **Single Restraint Accent:** Refined cobalt-sky (`#0369A1` Light / `#38BDF8` Dark) reserved strictly for active route indicators, links, focus rings, and primary CTAs.

---

## 2. Color & Design Token System (`src/styles/tokens.css`)

| Semantic Token | Light Mode | Dark Mode | WCAG AA Notes & Role |
|---|---|---|---|
| `--surface-canvas` | `#FAF9F7` | `#0B0C0F` | Primary canvas background |
| `--surface-elevated` | `#FFFFFF` | `#12141A` | Cards, sticky nav bar, modals |
| `--surface-subtle` | `#F2F1EE` | `#191C24` | Tech stack chips, table stripes |
| `--surface-hover` | `#ECEAE5` | `#1F232E` | Interactive hover backgrounds |
| `--border-subtle` | `rgba(20, 20, 24, 0.08)` | `rgba(255, 255, 255, 0.08)` | Section hairlines & dividers |
| `--border-default` | `rgba(20, 20, 24, 0.14)` | `rgba(255, 255, 255, 0.14)` | Input & card borders |
| `--text-primary` | `#141418` | `#F4F4F6` | Headings & primary copy (`> 17:1` contrast) |
| `--text-secondary` | `#4B4B53` | `#A3A7B3` | Body & descriptions (`~8:1` contrast) |
| `--text-muted` | `#63636D` | `#8B909E` | Captions, section indices (`~5.7:1` — fixes current `3.41:1` fail) |
| `--accent-primary` | `#0369A1` | `#38BDF8` | Primary links, active indicators, focus outline |
| `--accent-fill` | `#0369A1` | `#0EA5E9` | Solid CTA button backgrounds |
| `--accent-ink` | `#FFFFFF` | `#082F49` | Text on solid CTA buttons |
| `--status-live` | `#059669` | `#34D399` | Live URL & availability indicator |
| `--status-danger` | `#BE123C` | `#FB7185` | Validation & API errors |

### Theme Initialization (Zero-FOUC)
- A lightweight inline blocking `<script>` in `layout.tsx` `<head>` resolves `localStorage('portfolio-theme')` or `prefers-color-scheme` and writes `data-theme="light|dark"` on `<html>` **before** first paint.
- All global `* { outline: none }` resets and wildcard `!important` section rules are deleted; focus uses crisp `:focus-visible { outline: 2px solid var(--accent-primary); outline-offset: 2px; }`.

---

## 3. Bilingual Typography & RTL/LTR Behavior

### 3.1 Font Pairing (`next/font/google`, `preload: true`, `display: 'swap'`)
- **English LTR Sans:** `Geist Sans` — geometric precision, display tracking `-0.03em`, body `1rem` (`16px`), line-height `1.65`, editorial measure `65ch`.
- **Arabic RTL Sans:** `IBM Plex Sans Arabic` (weights `400`, `500`, `600`, `700`) — exceptional readability in technical documentation, sharp diacritic/baseline balance alongside `Geist Sans`, fallback to `Cairo` / system Arabic fonts.
- **Technical Monospace:** `Geist Mono` (`font-variant-numeric: tabular-nums`) — reserved strictly for section indices (`01`), code/route metadata, and tabular alignment.

### 3.2 Strict RTL / LTR CSS Discipline
1. **CSS Logical Properties Everywhere:** Use `padding-inline`, `margin-inline-start`, `inset-inline-end`, `border-inline-start`, and `text-align: start` across all CSS Modules (`*.module.css`)—never physical `left`/`right`/`ml`/`pr`.
2. **Arabic Ligature Protection:** Set `[dir="rtl"] * { letter-spacing: normal; }` so negative display tracking (`-0.03em` used for Latin `Geist`) never breaks connected Arabic letterforms.
3. **Directional Icon Mirroring:** Directional UI icons (arrows, chevrons, flow diagrams) flip cleanly under `[dir="rtl"]`; product logos, technical stack icons, checkmarks, and code snippets remain unflipped (`dir="ltr"` spans for URLs, email, code blocks).

---

## 4. Layout System, Spacing, Breakpoints & Z-Index Scale

- **Grid & Width:** `max-width: 1160px` (`--container-px: clamp(1.25rem, 4vw, 2.5rem)`), clean `1px` vertical/horizontal structural alignment.
- **4px Spacing Scale:** `--space-1` (`4px`) through `--space-24` (`96px`); section rhythm `--section-py: clamp(4rem, 7vw, 6.5rem)`.
- **Target Page Length:** **~4,500–5,500 px** total on desktop (eliminating the current `11,050px+` scroll bloat).
- **3 Standardized Breakpoints (Replacing 8 Ad-Hoc Breakpoints):**
  - `<= 640px` (Mobile)
  - `<= 768px` (Tablet — switches navbar cleanly to `MobileDrawer`)
  - `<= 1024px` (Small Desktop / Laptop)
- **Collision-Free Z-Index Layers:** `--z-base: 1`, `--z-sticky: 20`, `--z-header: 40`, `--z-drawer: 60`, `--z-modal: 80` (`CommandPalette` always sits above `MobileDrawer`), `--z-toast: 90`.

---

## 5. Page Structure & Section Hierarchy

### 5.1 Header & Persistent Navigation
- Single-row sticky top bar (`64px` height, `--z-header: 40`): Brand mark (**never wraps to 2 lines on `390px`!**), concise section anchors (`Work`, `Capabilities`, `Experience`, `Contact`), **Language Switcher (`EN | العربية`)**, **Theme Toggle (Light/Dark)**, and `⌘K` Command Palette button.
- At `<= 768px`: collapses cleanly into `MobileDrawer` with `44×44px` tap targets (fixing current `768px` desktop-nav overlap).

### 5.2 Homepage Section Flow (6 Focused Sections)
1. **01 / Hero (Immediate SSR First Paint, 0 ms Splash Delay):**
   - Eyebrow availability pill (`width: fit-content`, clean inline status dot).
   - Crisp positioning headline: Front-End Developer specializing in React.js, Next.js, TypeScript, UI Engineering, and Performance.
   - Concise engineering summary (`65ch` max) + **Primary CTA** (`View Selected Work`), **Secondary CTA** (`Download Verified CV`), and quick contact/GitHub/LinkedIn row.
   - Architectural developer portrait frame (`width`/`height` explicit, crisp `1px` hairline border, zero spinning glow). **On mobile `390×844`: headline + primary CTAs sit above the fold** (small compact avatar badge or portrait ordered after primary CTAs!).
2. **02 / Selected Work (Curated Featured Grid + Expandable Supporting Track):**
   - Displays curated **Featured Projects** (Stage 1: `Growfet`, `Rashet Etr`, `Growtech`; expanded cleanly once `Business Buddy` & `Ahmed & Akram` live demos ship).
   - Interactive Category/Stack filter (`All`, `Production`, `Next.js / TS`, `E-Commerce & RTL`) with crisp focusable tabs.
   - Each card presents: verified cover screenshot (`16/10` WebP), domain + live status pill, concise engineering problem solved, focused tech chips (`<= 4–5` tags), **Read Case Study** (`/projects/[slug]`), and verified **Live Site** link (never linking dead/placeholder URLs).
3. **03 / Engineering Capabilities & Frontend Stack:**
   - Replaces the current generic dual marquee + 5-card AI fluff block with **4 disciplined engineering capability pillars**:
     1. *React & Next.js Architecture* (App Router, Server Components, ISR caching, feature-sliced scaling)
     2. *UI Systems & Accessibility* (Tokenized Light/Dark systems, WCAG AA contrast, responsive ergonomics)
     3. *Bilingual RTL/LTR Engineering* (`dir="rtl"`/`"ltr"` logical layouts, typography, bidi routing)
     4. *Client State & Browser Storage* (TypeScript contracts, TanStack Query, Zustand, `sql.js` WASM + IndexedDB)
   - Concise categorized Frontend Stack list (`TypeScript`, `React 19`, `Next.js`, `JavaScript ES6+`, `TanStack Query`, `Zustand`, `Tailwind CSS / CSS Modules`, `SQLite WASM`, `Vitest / Playwright`, `Git`).
4. **04 / Experience, Education & Verified Credentials:**
   - Chronological hairline timeline covering Front-End Engineering work (`Growfet`), **DEPI React/Front-End Training** (referencing **Clinica** honestly as a 4-developer graduation team project), **NTI Training**, and **Mansoura University (CS)**.
   - `"View Certificate"` buttons render **only** when a real HTTP `200` PDF/link exists (zero 404 anchors).
5. **05 / About & Engineering Philosophy:**
   - Authentic two-column editorial bio + calm **Architecture Principles** card (strictly replacing fake `LighthouseMeter` and synthetic `GithubActivity`).
6. **06 / Contact & Footer:**
   - Direct accessible contact form (`inline status/error alert`, zero browser `alert()`) backed by rate-limited API handler, plus direct email/GitHub/LinkedIn copy-to-clipboard actions and crisp `>= 4.5:1` contrast footer.

### 5.3 Detailed Case Study Route (`/projects/[slug]` & `/ar/projects/[slug]`)
- Top sticky breadcrumb (`Back to Selected Work` + Live Preview CTA + Source/Privacy badge).
- Structured engineering breakdown: **Context & Role -> Front-End Architecture Decisions -> Key Technical Challenges Solved -> Verified Media Gallery -> Observable Engineering Outcomes**.
- Desktop two-column layout (`prose 65ch` main column + sticky technical metadata rail on `1280px+`, collapsing cleanly into single column below `1024px`).

---

## 6. Motion & Selective 3D Principles

1. **Zero LCP Interference:** Remove `Loader.tsx`, `Background3D.tsx`, `CustomCursor.tsx`, and unused `gsap`. First-paint hero elements start at `opacity: 1`.
2. **Primary Motion Layer (`CSS` + `LazyMotion`):**
   - CSS GPU-composited transitions (`transform`, `opacity`, `border-color`) for hover elevations (`scale(1.015)` on cover images), button feedback, and link underlines.
   - `framer-motion` loaded strictly via `<LazyMotion features={domAnimation}>` + `<MotionConfig reducedMotion="user">` ONLY for stateful interactive transitions (`CommandPalette`, `MobileDrawer`, filter tab indicator).
3. **Selective 3D Spatial Depth:**
   - Baseline: Tactile CSS 3D/perspective surface depth (`perspective(1000px)` subtle card hairline layers + `rAF`-throttled radial surface highlight via CSS `--mx`/`--my` custom properties on `(hover: hover) and (pointer: fine)` desktop devices — zero React state re-renders!).
   - Optional Enhanced 3D Artifact (per `TD-4`): If a dedicated 3D accent is enabled later, render it strictly inside one isolated non-LCP showcase frame via `next/dynamic({ ssr: false })` on desktop (`>= 1024px`), gated on viewport intersection, paused when `document.hidden`, and omitted cleanly under `prefers-reduced-motion`.

---

## 7. Mobile & Tablet QA Targets

- **`390×844` (Mobile):** Zero horizontal overflow (`scrollWidth === 390`); single-line navbar; Hero headline + CTAs visible above fold; minimum `44×44px` tap targets; `/dashboard` mobile sidebar drawer toggle enabled (`display: block` below `1024px`).
- **`768×1024` (Tablet):** Clean drawer header (no brand text collision), 2-column project cards, comfortable horizontal padding (`--space-6`).
