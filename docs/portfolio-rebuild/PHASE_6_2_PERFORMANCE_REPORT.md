# Phase 6.2 — Performance & Core Web Vitals Report

**Date:** 2026-12-05  
**Scope:** Batch 6.2 Performance Audit, Roadmapping, Safe Optimizations & Verification  
**Decision Status:** Complete — awaiting explicit approval before Batch 6.3 (Accessibility Audit & Verification)

---

## 1. Initial Performance Audit Summary (`PHASE_6_2_PERFORMANCE_AUDIT.md`)

Pre-edit code, chunk, and Chrome DevTools Performance Trace inspection identified **zero P0/P1 blockers** (`CLS: 0.00`, zero render-blocking 3rd-party scripts, admin Supabase bundle isolated from public routes) and **five P2 optimization opportunities**:

1. **Duplicate un-memoized PostgREST reads per render pass:** `generateMetadata()` and page components (`/` and `/projects/[slug]`) invoked separate repository reads without `React.cache(...)`.
2. **Unused dependencies and dead UI component:** `framer-motion` (`^12.41.0`) and `gsap` (`^3.15.0`) in `package.json`, plus `src/components/ui/Card.tsx` (`14` lines), had zero callers in `src/`, `scripts/`, or built `.next` chunks.
3. **Deprecated Next.js 16 `<Image priority>` prop (`fetchPriority: null`):** Baseline Chrome trace flagged `LCPDiscovery` and showed `fetchPriority: null` on Hero (`profile.webp`) and Case Study (`growfet.webp`) LCP images.
4. **Redundant `image/avif` + `image/webp` permutations:** `next.config.ts` configured both `AVIF` and `WebP` transformations even though portfolio imagery is pre-optimized WebP (`11–17 KB`).
5. **Split Case Study `sizes` oversizing (`56vw`):** On `1440px` desktop, `/projects/growfet` requested `w=828` (`806px` wide, `16.34 KB`) for a `554px` rendered frame.

Future visual, Hero motion, and complete project archive requirements were documented separately in [`docs/portfolio-rebuild/PHASE_7_IMMERSIVE_ROADMAP.md`](./PHASE_7_IMMERSIVE_ROADMAP.md) without introducing premature visual changes in Batch 6.2.

---

## 2. Changes Implemented

| Area | Change Summary | Files Modified / Removed |
| :--- | :--- | :--- |
| **Per-Request CMS Query Deduplication** | Wrapped all public Supabase read helpers (`getPublishedProjects`, `getPublishedProjectBySlug`, `getHeroContent`, `getAboutContent`, `getVisibleSkills`, `getVisibleAITools`, `getVisibleExperiences`, `getSiteSettings`) in module-scoped `React.cache(...)` while preserving cookie-less ISR `revalidate = 60` and `revalidatePath()`. | [`src/lib/cms/adapters/supabase-public.ts`](../../src/lib/cms/adapters/supabase-public.ts) |
| **Next 16 LCP Image Preload & `fetchPriority`** | Replaced deprecated `priority` prop with `preload` and `fetchPriority="high"` per Next.js 16 `get-img-props` and `image.md` rules, injecting high-priority `<link rel="preload">` in `<head>` and `fetchpriority="high"` on rendered `<img>` nodes. | [`src/components/sections/Hero.tsx`](../../src/components/sections/Hero.tsx), [`src/app/projects/[slug]/CaseStudyClient.tsx`](../../src/app/projects/%5Bslug%5D/CaseStudyClient.tsx) |
| **Case Study `sizes` Refinement** | Tightened standard split case-study `frameSizes` from `(max-width: 1024px) 100vw, 56vw` to `(max-width: 1024px) 100vw, 600px` while retaining `1160px` for wide editorial/interactive variants. | [`src/app/projects/[slug]/CaseStudyClient.tsx`](../../src/app/projects/%5Bslug%5D/CaseStudyClient.tsx) |
| **Image Format Normalization** | Narrowed `images.formats` from `['image/avif', 'image/webp']` to `['image/webp']` (halving Vercel Image Optimization format permutations while keeping `minimumCacheTTL: 2678400`). | [`next.config.ts`](../../next.config.ts) |
| **Unused Dependency & Dead Code Cleanup** | Verified zero usage and removed `gsap` and `framer-motion` (`npm uninstall gsap framer-motion`, removing 4 packages cleanly) and removed unused wrapper `src/components/ui/Card.tsx`. | [`package.json`](../../package.json), [`package-lock.json`](../../package-lock.json), removed `src/components/ui/Card.tsx` |
| **Phase 6.2 & Phase 7 Docs** | Added pre-edit audit report and future Phase 7 exploratory/discoverability roadmap. | [`PHASE_6_2_PERFORMANCE_AUDIT.md`](./PHASE_6_2_PERFORMANCE_AUDIT.md), [`PHASE_7_IMMERSIVE_ROADMAP.md`](./PHASE_7_IMMERSIVE_ROADMAP.md) |

---

## 3. Before / After Measurements (Local Production Build vs Production Field Caveat)

> **Important Distinction:** All numbers below were measured against a **local production `next start` server (`http://127.0.0.1:3099/`)** via Chrome DevTools MCP (`performance_start_trace`). They are **local build measurements** (`CrUX` field data reported `n/a – no data for this page in CrUX`), and cannot be cited as live Vercel edge production telemetry.

| Scenario | Metric | Baseline (Before) | Post-Edit (After) | Notes |
| :--- | :--- | :---: | :---: | :--- |
| **`/` Desktop (`1440×900`, `1x` CPU)** | **LCP** | `264 ms` | **`223 ms`** | `-41 ms` (`-15.5%`); TTFB `9ms → 5ms`, Load delay `16ms → 12ms`, Render delay `218ms → 185ms` |
| **`/` Desktop** | **CLS / FCP / Load** | `0.00` / `268 ms` / `350 ms` | **`0.00`** / **`224 ms`** / **`339 ms`** | `LCPDiscovery` trace insight resolved; `fetchPriority: null → "high"` |
| **`/` Mobile (`390×844`, `Slow 4G`)** | **LCP / CLS** | `829 ms` / `0.00` | `840 ms` / **`0.00`** | Flat within network jitter (`TTFB 567ms → 566ms`, `Load delay 37ms → 35ms`); `LCPDiscovery` resolved |
| **`/projects/growfet` (`1440×900`)** | **LCP / CLS** | `196 ms` / `0.00` | `205 ms` / **`0.00`** | `LCPDiscovery` resolved; `fetchPriority: null → "high"` |
| **`/projects/growfet` Primary Image** | **Variant & Decoded KB** | `w=828` (`806×369`, **`16.34 KB`**) | **`w=640`** (`599×274`, **`11.84 KB`**) | **`-27.5%` decoded bytes** (`-4.50 KB`) for `554×254` CSS size |
| **Bundle Chunks (`/` Desktop)** | **JS / CSS / Fonts** | `11` JS (`601.69 KB`), `2` CSS (`65.76 KB`), `2` fonts | `11` JS (`601.69 KB`), `2` CSS (`65.76 KB`), `2` fonts | Confirms `gsap` and `framer-motion` were dead in `package.json` cleanly removed without affecting active runtime |
| **Mobile Layout & Console** | **`390×844` / `360×800`** | Verified clean | **`overflowX: false`** (`385/390`, `354/360`), **`0` console errors/warnings** | Verified after final build & server traces |

---

## 4. Verification Results

- **`npx tsc --noEmit`:** Passed (`0` errors).
- **`npm run lint`:** Passed (`0` errors; 5 pre-existing unused-var warnings in `scripts/test-rls-simulated.js` and `scripts/test-storage-rendering.js`).
- **`npm run build`:** Passed (`Next.js 16.2.9 Turbopack`, `39/39` routes generated, `/` and `/projects/[slug]` ISR `1m` / `1y` preserved).
- **Chrome CDP Performance Traces & Console Audit:** Executed against clean local `next start` build (`http://127.0.0.1:3099/`), zero console errors/warnings across Desktop `/`, Desktop `/projects/growfet`, and Mobile `360×800`; temporary server shut down cleanly afterwards.
- **Unchanged / Preserved Scope:** Hero layout geometry, visual aesthetic, existing animations, project records, Supabase schema/data, admin auth/upload security, CSP/headers, environment variables, Git commits/pushes, and deployments remain untouched.

---

## 5. Remaining Issues / Risks for Later Batches

1. **Production Field Web Vitals:** Real Vercel edge TTFB and CrUX field scores can only be captured once approved changes are deployed to Production.
2. **Legacy Polyfill Estimate (`14.6 kB` in Chrome trace):** Chrome flagged `0 ms` estimated FCP/LCP savings from Next.js default framework transforms; left untouched per safety rules.
3. **Batch 6.3 Next:** Proceed only after user approval to **Batch 6.3 — Accessibility Audit & Verification**.
