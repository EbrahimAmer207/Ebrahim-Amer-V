# Frontend & Admin Dashboard Architecture

> **Deliverable 4 (Phase 0.3 Authoritative Plan):** Complete UI rebuild direction, public Front-End architecture, improved `/dashboard/*` Admin CMS experience, complete `Sparkles` removal, and preserved interactive accessibility guarantees.

---

## 1. Public Frontend Modernization Architecture

### 1.1 Feature-Based Organization & Visual Redesign Direction
- **Editorial Craft Over Templates:** Redesign the public portfolio UI inside the verified Next.js 16 + React 19 + CSS Tokens architecture (`src/styles/tokens.css`), elevating visual hierarchy, spatial rhythm, typography precision (`Geist` / `Plus Jakarta Sans` / `JetBrains Mono` / `Cairo` for Arabic RTL accents), and bespoke component styling—avoiding stock AI/SaaS tropes.
- **Light & Dark Theme Parity:** Maintain crisp `[data-theme="light"]` and `[data-theme="dark"]` polarity (`THEME_INIT_SCRIPT` in `src/app/layout.tsx:24-35` executing synchronously before hydration for zero theme flash), >= `4.5:1` text contrast, and >= `3:1` UI border/icon contrast.
- **Balanced Performance-Conscious Motion:**
  - Use `framer-motion` (`LazyMotion` / reduced bundle imports) + CSS compositor transitions (`transform`, `opacity` only—no layout-thrashing animations).
  - Honor `@media (prefers-reduced-motion: reduce)` across scroll reveals, hover elevations, and page transitions.
  - Remove unused `gsap` package completely (`0` active imports).

### 1.2 Mandatory `Sparkles` Elimination (Public + Fallback + Admin + Runtime Guard)
Every `Sparkles` occurrence audited in the codebase MUST be replaced cleanly:

| Surface | Exact Location | Replacement |
|---|---|---|
| Desktop Navbar Logo | `src/components/layout/Navigation.tsx:112` | Custom `<BrandMark />` geometric `EA` monogram SVG |
| Mobile Drawer Logo | `src/components/layout/MobileNavigation.tsx:186` | Shared `<BrandMark aria-hidden="true" />` SVG |
| AI Workflow Accent | `src/components/sections/TechnicalExpertise.tsx:150` | Neutral technical glyph (`Cpu` or `SlidersHorizontal`) |
| Offline Fallback Seed | `src/lib/supabase/fallback.ts:122` | Change `'Sparkles'` -> `'Cpu'` (clean neutral engineering icon) |
| Runtime Seed Map Safety | `TechnicalExpertise.tsx` icon resolver | Map `'Sparkles'` cleanly -> `Cpu` at runtime so live untouched `supabase/seed.sql` / production `ai_tools` row #2 renders zero sparkle icons without mutating the live database |
| Admin Dashboard UI | `src/app/dashboard/layout.tsx:9,58,72`, `page.tsx:240`, `hero/page.tsx:5`, `projects/page.tsx:19`, `skills/page.tsx:242` | Replace with `<BrandMark />` (brand header) and domain-accurate icons (`PanelTop`, `Layers`, `Cpu`, `SlidersHorizontal`) |
| `supabase/seed.sql` | `supabase/seed.sql:327` | Update seed reference only during planned documentation/seed alignment—**never mutate live Supabase tables directly** |

### 1.3 Preserved Interaction, Accessibility & SEO Contracts
- **Overlay Coordination (`Batch 6.2.2`):** Keep atomic drawer-to-Command-Palette handoff (`requestPaletteOpen`), focus trap boundaries, safe `isConnected` focus restoration, and reference-counted body scroll lock across `Navigation`, `MobileNavigation`, and `CommandPalette`.
- **Route Parity (`src/app/page.tsx`, `src/app/projects/[slug]/page.tsx`):**
  - Keep `PRIMARY_PROFILES` editorial depth (`growfet`, `rashet-etr`, `growfet-tech`) with CMS uploaded screenshot overrides (`Batch 6.3`).
  - Keep archived projects accessible (`/projects/[slug]`) with `robots: { index: false, follow: true }` while keeping commercial anchors indexed and in `sitemap.xml`.
  - Preserve `Contact` FormSubmit AJAX flow (`src/lib/cms/contact.ts`) and custom `not-found.tsx` / `error.tsx`.
- **Hero Portrait & Layout Redesign:** Integrate the full responsive fix documented in [RESPONSIVE_HERO_AND_BRAND_SPEC.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/RESPONSIVE_HERO_AND_BRAND_SPEC.md).

---

## 2. Upgraded Admin Dashboard & CMS Experience (`/dashboard/*`)

Because Supabase remains the CMS database/storage backend and Next.js hosts the admin routes cleanly via `@supabase/ssr` + `src/proxy.ts`, we upgrade the existing `/dashboard/*` suite rather than rebuilding it in another framework:

| Admin Module | Current Pain / Gap | Target Rebuild Improvement |
|---|---|---|
| **Shell (`layout.tsx`)** | Uses `Sparkles`, hardcoded dark visual palette (`#040407`) disconnected from main design tokens | Adopt `<BrandMark />`, clean Light/Dark theme consistency via `tokens.css`, clear breadcrumb & "Open Public Page" quick link, clear Auth session state badge |
| **Projects Manager (`projects/page.tsx`)** | Long raw forms; fragile screenshot editing; only `projects/[id]` PATCH validates strongly | Modular drawer/tabs per project (Overview / Architecture / Metrics & Story / Screenshots gallery picker integrated cleanly with Media Library) + unsaved-changes guard + direct "Preview Case Study" & instant ISR revalidation indicator |
| **Hero Editor (`hero/page.tsx`)** | Plain field inputs without framing preview | Interactive live preview snippet showing portrait aspect guidance (`3:4` recommended, `4:5` mobile safe), inline `proof_metrics` editor, and CV URL validator |
| **Media Library (`media/page.tsx`)** | 8 MB upload check conflicts with Vercel 4.5 MB body limit; generic list | Direct `<= 4 MB` validated upload (or signed Storage URL flow for larger files), instant dimension/aspect feedback, visual copy-URL + one-click assign to project screenshots, clear "In Use" safety indicator before delete |
| **Skills, AI Tools, About, Experience** | Minimal server validation on POST/DELETE handlers | Unified Schema validation helpers on all `/api/admin/*` routes (or hardened Server Actions), inline error feedback, drag/button display_order reordering |
| **Settings (`settings/page.tsx`)** | **Contains `REVALIDATION_SECRET=...` sample literal (`L256`)** | Remove hardcoded secret literal immediately; replace setup guide with clean env variable **names only** + safe connection diagnostics status (`Configured` / `Not Configured` booleans, zero secret output) |
