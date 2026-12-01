# UX & Information Architecture Strategy

**Primary Persona:** Technical Recruiter, Front-End Team Lead, or Engineering Manager evaluating Ebrahim in 45–90 seconds.  
**Secondary Persona:** Potential freelance client assessing UI craft, reliability, and communication clarity.

---

## 1. Sitemap & Route Architecture

| Route | Purpose | Target Audience Goal |
|---|---|---|
| `/` | Core Portfolio Landing Page | Immediate role clarity (`Front-End Engineer`), proof via 3–5 featured projects, core stack, experience, and friction-free contact/CV access. |
| `/projects/[slug]` | Deep Engineering Case Study | Inspect real technical decisions (React 19 migration, SQLite WASM + IndexedDB, RTL/LTR routing, TypeScript design tokens) for `growfet`, `rashet-etr`, `growfet-tech`, and future open-source builds. |
| `/dashboard/*` | Private Admin CMS | Authenticated content management (Projects, Hero, About, Skills, Experience, Media, Contact Messages, Settings). Disallowed in `robots.txt`. |

---

## 2. Primary User Journeys

1. **The 45-Second Recruiter Scan:**
   Lands on `/` (instant SSR render, **zero splash loader**) → reads role & value proposition above the fold → clicks **"View Selected Work"** or **"Download CV"** → scans Featured Projects (`Growfet`, `Rashet Etr`, `Growfet Tech`) → checks Experience (`DEPI`, `NTI`, `Mansoura CS '26`) → clicks Email/LinkedIn or sends inquiry.
2. **The Technical Lead Deep Dive:**
   Clicks **"Read Case Study"** on `Rashet Etr` or `Growfet` → reviews architectural context, state/storage diagram, RTL/LTR or TypeScript implementation details, and live deployment link → (once Phase 4 open-source builds are added) inspects public GitHub repo.
3. **Power-User Keyboard Exploration (`⌘K` / `Ctrl+K`):**
   Opens accessible Command Palette to jump directly to any section, open a case study, toggle Light/Dark mode, copy email, or download CV.

---

## 3. Ideal Section Structure (Consolidated from 9 Sections → 6 Focused Sections)

Removing redundant sections (`Expertise` + `Process` + `Availability` bloat + `AI Tools` 5-card grid) trims the page from **~11,050px** to **~4,800–5,500px**:

### Section 1: Header & Navigation
- **Content:** Brand wordmark (`EBRAHIM AMER`), 4–5 clean section links (`Work`, `Capabilities`, `About`, `Experience`, `Contact`), `⌘K` shortcut button, Light/Dark theme toggle.
- **Mobile (`<= 768px`):** Single-line `EBRAHIM AMER` (`white-space: nowrap`) + `⌘K` + Theme + `Menu` button opening full-height accessible drawer.

### Section 2: Hero (`#home`)
- **Content:** Availability pill (`Open to Junior Front-End Roles & Internships`), crisp `<h1>` (*"Front-End Engineer Building Fast, Accessible Web Interfaces."* or refined tagline), 2-sentence React/Next.js/TypeScript positioning summary, Primary CTA (`View Selected Work`), Secondary CTA (`Download CV` — linking to verified `/Files/EBRAHIM_ABDELMONEM_CV.pdf`), Tertiary link (`Get in Touch`), and 3 factual proof anchors (`3 Commercial Platforms`, `React · Next.js · TS`, `B.Sc. CS '26`).
- **Layout & Mobile UX:** On desktop, balanced 2-column grid (copy left, clean portrait right). **On mobile (`390px`), copy + primary CTAs appear FIRST above the fold**, with a compact portrait avatar or below-CTA placement so recruiters see the headline and CTAs immediately without scrolling past a giant photo.

### Section 3: Selected Production Work (`#projects`)
- **Content:** Curated grid of featured projects:
  1. **Growfet** — EdTech Academy Platform (`React 19`, `Vite`, `TanStack Query`, `RTL/LTR Bilingual`)
  2. **Rashet Etr** — Luxury Fragrance E-Commerce (`React 19`, `SQLite WASM`, `IndexedDB`, `Arabic RTL`)
  3. **Growfet Tech** — Digital Services Platform (`React 19`, `TypeScript`, `CSS Design Tokens`, `Cost Estimator`)
  *(Plus 1–2 future open-source Next.js + TypeScript builds added in Phase 4.)*
- **Interaction:** Each card links to `/projects/[slug]` (Case Study) and `demoUrl` (Live Site), with clean `16:10` screenshots (zero fake browser dots, zero mixed Arabic/English toggle button).
- **Mobile:** Vertical stacked cards with generous spacing—**replacing** the disorienting auto-playing `MobileCarousel`!

### Section 4: Core Capabilities & Tech Stack (`#skills`)
- **Content:** Replaces separate `Expertise`, `Process`, and `InteractiveSkills` marquee + `AI Tools` cards with **one cohesive 2-part Engineering Capabilities section**:
  - Top: 3–4 focused Front-End engineering pillars (UI Architecture & Design Systems, State & Data Synchronization, Performance & Core Web Vitals, Accessibility & Responsive Craft).
  - Bottom: Filterable static/tabbed Tech Stack grid (`All`, `Frontend & UI`, `State & Storage`, `Tooling & Quality`)—easier to scan than a continuously moving marquee, and scrubbed of `Laravel`, `PHP`, `jQuery`, `ChatGPT`.

### Section 5: Experience & About (`#experience`, `#about`)
- **About (`#about`):** Concise, human-voiced engineering philosophy focused on maintainable TypeScript, layout stability, and real product delivery. **No fake `LighthouseMeter` and no synthetic `GithubActivity`.**
- **Experience (`#experience`):** Clean 2-column or chronological timeline covering `Egypt Digital Pioneers Initiative (DEPI)`, `NTI Creativa Initiative`, `Mansoura University (B.Sc. CS 2022–2026)`, and `React.js Advanced Diploma` (omitting `Laravel Backend Diploma` and 404 cert links until valid PDFs exist).

### Section 6: Contact & Footer (`#contact`)
- **Content:** Direct copyable email & phone cards, GitHub & LinkedIn links, and a clean accessible Contact Form posting to Laravel `/api/v1/public/contact` with inline loading, validation error, and success confirmation states (zero `alert()`).
- **Footer:** High-contrast metadata, quick navigation links, CV link, and back-to-top button.

---

## 4. Case Study Page (`/projects/[slug]`) Blueprint
1. Back navigation + breadcrumb (`Work / growfet`).
2. Hero: Title, Arabic brand subtitle if applicable (`رشة عطر`), summary, `Visit Live Site` button (rendered only if `demoUrl` exists), `View Source` or clean `"Proprietary Client Platform"` badge, and `16:10` cover image.
3. **Architecture & Engineering Highlights:** Factual stack + technical highlights (e.g., `SQLite WASM + IndexedDB` data flow for Rashet Etr; `RTL/LTR` localization pattern for Growfet).
4. **Narrative:** Context & Problem → Architectural Decisions → Specific Engineering Contributions → Verified Outcome.
5. **Visual Gallery:** Multi-view WebP screenshots with informative captions.
6. **Next Project Link:** Direct link to the next case study to keep recruiters exploring.
