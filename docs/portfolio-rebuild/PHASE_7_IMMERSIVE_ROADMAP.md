# Phase 7 — Immersive Visual Direction & Complete Project Discoverability Roadmap

**Status:** Planned & Updated Post-Phase 6 *(Requirements Only — Do Not Begin Implementation Without Approval)*  
**Prerequisite:** Approved Phase 6 Final Readiness + clean checkpoint commit of Phases 1–6  
**Architecture Invariant:** Next.js 16 App Router + React 19 + TypeScript + CSS Modules + Supabase PostgreSQL/Storage + Vercel Hosting (Front-End Engineer positioning only; never invent metrics or fabricate claims).

---

## 1. Core Creative & Product Experience Mandates

1. **A Memorable, Visually Striking Hero Immediately Above the Fold:**
   - Transform the opening viewport from static clean-editorial framing into a craft-forward centerpiece that hooks visitors within the first second without generic templates or distracting gimmickry.
2. **2–3 Distinct Exploratory Hero Directions Compared Side-by-Side Before Committing:**
   - Before locking implementation, prototype and visually compare 2–3 cohesive directions at `1440×900`, `1024×768`, and `390×844` across Light & Dark themes:
     - **Concept A — *Precision Coordinate Grid & Interactive Optical Stage*:** Refined grid lattice, interactive pointer field, layered editorial headline choreography, crisp portrait depth framing, and understated telemetry/token pill.
     - **Concept B — *Kinetic Typography & Interactive Micro-Surface Card*:** Measured typographic mask/stagger entrance paired with a tasteful interactive 3D/tilt-perspective or multi-layer depth frame around the portrait card + live interactive focus cue.
     - **Concept C — *Spatial Depth & Scroll-Linked Hero-to-Work Transition*:** Layered depth planes + subtle scroll-driven parallax transition tying Hero typography and portrait geometry seamlessly into the `#projects` flagship band.
   - Select **one** winning concept anchored to craft, contrast, and sub-second LCP.
3. **High-Quality Typography & Carefully Choreographed Motion System:**
   - Intentional typographic scale, optical spacing, refined display/mono hierarchy, and disciplined motion timing curves across sections—zero random bounce/floating loops or AI-template gradients.
4. **Distinctive Interactive 3D / Depth Element Where Justified:**
   - Add tactile multi-layer CSS/3D perspective or lightweight interactive depth canvas **only** where it reinforces Front-End Engineering craft and passes strict bundle/frame-rate/LCP budgets (zero blocking heavy WebGL payloads on initial paint).
5. **Scroll-Triggered Animations, Parallax & Transitions Used Intentionally:**
   - Coordinated scroll reveals, parallax depth layers, smooth section pacing, and refined page/case-study transitions driven purely by compositor-safe properties (`transform`, `opacity`, tested `clip-path`).
6. **Premium Project-Card Interactions:**
   - Tactile pointer/focus elevation, crisp image/surface framing transitions, keyboard-accessible hover/focus affordances, and fluid case-study previews.
7. **Every Existing Project Presented Attractively (Zero Hidden Archive Syndrome):**
   - Preserve and showcase **all 9 existing projects** in Supabase (`growfet`, `rashet-etr`, `growfet-tech`, plus the `6` historical builds `luxe-ecommerce`, `aetheria-estate`, `apex-ecommerce`, `nexus-dashboard`, `nimbus-weather`, `supabase-portfolio`) attractively so no project feels buried or deleted.
8. **Clear Dual-Tier Experience: Featured Commercial Work vs. All Projects:**
   - Lead homepage `#projects` with **Featured Commercial Platforms** (`Growfet`, `Rashet Etr`, `Growtech`) to maximize hiring/client conviction, while providing a crisp architectural bridge + dedicated/expandable **All Projects (`9` total)** explorer grouped honestly (e.g., *Commercial Production* vs *Engineering Studies & Early Builds*) with search/stack filtering and zero fabricated metrics.
   - Preserve SEO nuance validated in Batch 6.4 (`sitemap.xml` prioritizes commercial flagship case studies cleanly while keeping every route discoverable cleanly inside the site UI).
9. **Balanced Light & Dark Themes Across Every Layer:**
   - Every new gradient, glass surface, shadow elevation, parallax plane, and interactive hover state must carry full `tokens.css` Light & Dark calibration (>= `4.5:1` contrast).
10. **Strict Performance, Accessibility & Mobile Responsiveness:**
    - Enforce `CLS = 0.00`, fast LCP (`preload` / `fetchPriority="high"` Hero portrait painted immediately without multi-second reveal delay), `<= minimal incremental JS budget`, `0` horizontal overflow from `360px` to `1440px+`, full keyboard navigation / Skip-link / focus parity, and complete `@media (prefers-reduced-motion: reduce)` fallbacks.

---

## 2. Recommended Phase 7 Execution Structure

1. **Step 7.1 — Prototype & Compare 2–3 Hero Concepts (`COMPLETE — Awaiting Concept Selection`):**
   - Implemented 3 isolated prototypes under `src/components/prototypes/hero/` previewed via internal `/hero-lab` (`robots: noindex, nofollow`):
     - **Concept A:** *Cinematic Developer Identity* (masked headline reveals, key-light, receding frame, inline `01–03` flagship switcher).
     - **Concept B:** *Interactive 3D Stage* (`perspective: 1400px`, Z-separated planes, specular glare, `Inspect Z-Layers` toggle).
     - **Concept C:** *Experimental Motion Typography* (monumental type rows, `clip-path` wipes, scroll-linked row counterbalance, visual aperture pill).
   - Full screenshot comparison, performance/accessibility analysis, and recommendation (**Concept A + subtle Concept B depth perspective**) documented in [`PHASE_7_1_HERO_CONCEPTS.md`](./PHASE_7_1_HERO_CONCEPTS.md).
2. **Step 7.2 — Hero Promotion (`COMPLETE — Concept A + B Synthesis Live in Production Hero`):**
   - Replaced [`src/components/sections/Hero.tsx`](../../src/components/sections/Hero.tsx) & [`Hero.module.css`](../../src/components/sections/Hero.module.css) with the SSR-first Concept A + B synthesis wired to CMS `hero` and `projects` via [`PortfolioClient.tsx`](../../src/components/layout/PortfolioClient.tsx).
   - Split interactive client concerns into [`HeroStageTilt.tsx`](../../src/components/sections/HeroStageTilt.tsx) (RAF-throttled fine-pointer desktop key-light + gentle `preserve-3d` tilt + glare; automatically inert on touch, narrow screens, and reduced motion) and [`HeroShowcaseSwitcher.tsx`](../../src/components/sections/HeroShowcaseSwitcher.tsx) (`tablist`/`tabpanel` across real `growfet`, `rashet-etr`, and `growfet-tech` with arrow-key support and `>= 44px` touch tabs).
   - Removed `/hero-lab` (`src/app/hero-lab/`) and temporary prototype files (`src/components/prototypes/`) after full verification (`tsc`, `eslint`, `39/39` `next build`, `7×2` Dark/Light Chrome matrix, LCP `223 ms`, CLS `0.00`).
3. **Step 7.3 & 7.4 — Motion System & Complete 9-Project Showcase (`COMPLETE`):**
   - Preserved the approved GSAP `3.15.1` + `SplitText` Hero baseline untouched (verified bit-for-bit via SHA-256 hashes).
   - Implemented progressive JS-safe scroll motion system ([`ScrollReveal.tsx`](../../src/components/motion/ScrollReveal.tsx), [`useScrollReveal.ts`](../../src/hooks/useScrollReveal.ts), [`globals.css`](../../src/app/globals.css)) supporting tailored per-section choreography (`unmask-line`, `fade-up`, `slide-inline`, `curtain-media`, `stagger-card`, `scale-line`), `opacity: 1` SSR/JS-failure visibility fallback, and instant `prefers-reduced-motion` support.
   - Upgraded [`ProjectShowcase.tsx`](../../src/components/sections/ProjectShowcase.tsx) & [`ProjectArchiveCatalog.tsx`](../../src/components/sections/ProjectArchiveCatalog.tsx) using stable `project.id` React keys to keep all `3` Commercial Flagships prominently first (`01–03`) while showcasing all `6` archived studies (`04–09`, `9/9` unique projects total) with GSAP filter stagger transitions, sanitized case-study metadata, and Light/Dark parity.
   - Verified cleanly across `next typegen`, `tsc`, ESLint, `39/39` `next build`, `7×2` Dark/Light Chrome matrix (`14/14` `overflowX: false`), `0` unrevealed `[data-motion]`, `0` broken images, `100/100/100/100` Desktop & Mobile Lighthouse, local Chrome trace (`LCP: 282 ms`, `CLS: 0.00`), and `0` console errors ([`PHASE_7_3_IMPLEMENTATION_REPORT.md`](./PHASE_7_3_IMPLEMENTATION_REPORT.md)).
4. **Step 7.5 — Final Review & Checkpoint (`NEXT`):** Review the complete Phase 1–7.3 workspace state and commit approved changes on `phase-2a-core-experience`.
