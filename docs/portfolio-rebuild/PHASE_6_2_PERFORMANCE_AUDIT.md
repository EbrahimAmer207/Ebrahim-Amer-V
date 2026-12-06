# Phase 6.2 — Performance & Core Web Vitals Audit

**Date:** 2026-12-05  
**Scope:** Batch 6.2 Pre-Edit Performance & Bundle Audit (`src/`, `next.config.ts`, `package.json`, `.next/static/chunks/`)  
**Target Stack:** Next.js 16.2.9 App Router (`React 19.2.4`), TypeScript, CSS Modules, Supabase (`@supabase/supabase-js`), Vercel  
**Rule:** Audit & document findings before modifying code; preserve UI design, Hero layout, motion behavior, security headers, auth, and CMS data integrity.

---

## 1. Local Baseline Measurements (`http://127.0.0.1:3099/`)

> **Measurement Distinction:** All metrics below were captured in Chrome DevTools MCP (`performance_start_trace`) against a local `next start` production build on Windows (`127.0.0.1:3099`). They are **local production-build lab baselines**, not live Vercel production or Chrome User Experience Report (CrUX) field data (which returned `n/a – no data for this page in CrUX`).

| Trace Scenario | Viewport / Network | LCP | TTFB | Load Delay | Load Duration | Render Delay | CLS | DCL / Load |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` (Desktop) | `1440×900`, `1x` CPU, unthrottled | `264 ms` | `9 ms` | `16 ms` | `21 ms` | `218 ms` | `0.00` | `311 ms` / `350 ms` |
| `/` (Mobile Throttled) | `390×844`, `1x` CPU, `Slow 4G` | `829 ms` | `567 ms` | `37 ms` | `17 ms` | `208 ms` | `0.00` | — |
| `/projects/growfet` | `1440×900`, `1x` CPU, unthrottled | `196 ms` | `9 ms` | `12 ms` | `19 ms` | `156 ms` | `0.00` | `80 ms` / `226 ms` |

### Baseline Asset & Image Inventory (`/` Desktop)

- **Public JS Chunks Loaded on `/`:** `11` script/preload entries totaling **`601.69 KB` decoded** across `2zjueh7t2vecu.js` (`5.46 KB`), `37v557e3mkxjp.js` (`30.66 KB`), `2oh5rha75m2ak.js` (`134.23 KB`), `3peubv2924kx4.js` (`221.99 KB`), `27jktro2p5rq9.js` (`43.37 KB`), `turbopack-1c_8o08rnd104.js` (`10.36 KB`), `19kp3py4d2uu6.js` (`6.74 KB`), `14mrh2-p_w84d.js` (`53.37 KB`), `31ejq-j-62oig.js` (`33.52 KB`), `0hg3al8-xlvpx.js` (`23.48 KB`), and `12hlb08zeu1y0.js` (`38.51 KB`). Admin/Supabase client chunk `2vj8mx2sddkqi.js` (`227.08 KB`) is **not** loaded on `/` or `/projects/[slug]`.
- **CSS Chunks Loaded on `/`:** `2` files (`1152-803f_4d0.css` `10.63 KB`, `0sm1p857fjdme.css` `55.13 KB`).
- **Fonts Preloaded:** `2` `woff2` subsets (`22.57 KB` + `28.60 KB`).
- **Images on `/`:**
  - Hero portrait (`/_next/image?url=%2FImg%2Fprofile.webp&w=384&q=75`): `natW: 359`, `natH: 479`, `renW: 333`, `renH: 444`, `loading: "auto"`, `fetchPriority: null`, `decodedKB: 11.54`.
  - Showcase images (`growfet.webp`, `rashet-etr.webp`, `growtech.webp`): `loading: "lazy"`, `fetchPriority: null`, decoded sizes `16.34 KB`, `9.52 KB`, `9.15 KB`.
- **Images on `/projects/growfet`:**
  - Primary visual (`/_next/image?url=%2FImg%2Fgrowfet.webp&w=828&q=75`): `natW: 806`, `natH: 369`, `renW: 554`, `renH: 254`, `loading: "auto"`, `fetchPriority: null`, `decodedKB: 16.34`.
- **Command Palette:** Loaded cleanly via `next/dynamic(..., { ssr: false })` inside `CommandPaletteLoader.tsx` and only mounted when `isOpen` becomes true.

---

## 2. Prioritized Findings (P0–P3)

| Severity | Finding | Evidence | User / System Impact | Recommended Batch 6.2 Fix | Risk / Side-Effect |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **P2** | **Duplicate un-memoized PostgREST reads per render pass** | `src/lib/cms/adapters/supabase-public.ts` + `src/lib/cms/repository.ts` create fresh repository calls without `React.cache(...)`. `generateMetadata()` and the page component both query `hero_content` + `site_settings` on `/` and `projects` on `/projects/[slug]`. | Wastes redundant SSR/ISR round-trips to Supabase PostgreSQL on cache misses or `revalidatePath()` invalidations. | Wrap public repository reads (`createPublicSupabaseRepository` query methods / per-request `cache` functions) in `React.cache(...)` while preserving `revalidate = 60` cookie-less ISR and instant `revalidatePath`. | Low — `React.cache` only deduplicates within a single server render pass and does not persist across requests. |
| **P2** | **Unused production dependencies (`gsap`, `framer-motion`) and dead `Card` component** | `package.json` declares `framer-motion@^12.41.0` and `gsap@^3.15.0`. `Get-ChildItem src -Recurse` & `.next/static/chunks/*.js` searches show `0` imports and `0` bundled matches. `src/components/ui/Card.tsx` (`14` lines) has `0` callers across `src/`. | Bloats `node_modules`, `npm ci` install time, lockfile surface, and supply-chain maintenance without powering any runtime UI. | Uninstall unused `gsap` and `framer-motion` from `package.json` cleanly, and remove unused `src/components/ui/Card.tsx`. (Phase 7 will intentionally evaluate animation tooling when needed.) | Low — zero active callers verified in `src/`, `scripts/`, and built `.next` chunks. |
| **P2** | **Deprecated Next 16 `<Image priority>` yields `fetchPriority: null` on LCP images** | `Hero.tsx` (`L129`) and `CaseStudyClient.tsx` (`L123`) pass deprecated `priority` without `fetchPriority="high"`. Chrome trace recorded `fetchPriority: null` on both LCP images; `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md` deprecates `priority` in v16 and recommends `preload` or `loading="eager"` + `fetchPriority="high"`. | Browser does not receive explicit `fetchpriority="high"` priority hint on the Hero portrait (`profile.webp`) or case-study lead visual. | Replace deprecated `priority` with `loading="eager"` and `fetchPriority="high"` per Next.js 16 `image.md` guidance on Hero portrait (`Hero.tsx`) and primary case-study frame (`CaseStudyClient.tsx`). | Low — additive standard HTML attribute supported across modern browsers and documented by Next.js 16. |
| **P2** | **`next.config.ts` generates redundant `image/avif` + `image/webp` permutations** | `next.config.ts` sets `images.formats: ["image/avif", "image/webp"]` while all portfolio image assets in `public/Img/` are already pre-optimized `.webp` files (`11–17 KB` served). Matches pending `SECURITY_AND_PERFORMANCE_PLAN.md` item. | Doubles Vercel Image Optimization transformation cache entries and quota consumption (`AVIF` + `WebP`) for negligible byte gains on `~11–16 KB` images. | Restrict `images.formats` to `["image/webp"]` (keeping `minimumCacheTTL: 2678400` and `remotePatterns`). | Low — WebP has near-universal browser support and preserves existing `public/Img/*.webp` quality. |
| **P2** | **`CaseStudyClient.tsx` primary image `sizes` causes ~1.45× natural-width oversizing on split desktop layout** | Trace on `/projects/growfet` shows `natW: 806` for `renW: 554` (`_next/image?w=828&q=75`) because `sizes="(max-width: 1024px) 100vw, 56vw"` hints `806px` on `1440px` viewports, whereas desktop split container width caps near `560–600px`. | Slightly larger image selection (`w=828` vs `w=640`/`750`) on 1x desktop displays for standard/visual-split case studies. | Tighten non-full-bleed `frameSizes` to `'(max-width: 1024px) 100vw, 600px'` (keeping `1160px` for `rtl-editorial` and `interactive-systems`). | Low — stays crisp up to `1200px` at 2x DPR while picking smaller variants cleanly on desktop. |
| **P3** | **`LegacyJavaScript` Chrome insight (~`14.6 kB` estimated polyfills in framework chunk) & global `.reveal` CSS** | Chrome trace reported `LegacyJavaScript` (`14.6 kB` estimated wasted bytes, `estimated metric savings: FCP 0 ms, LCP 0 ms`). `useScrollReveal` is actively used by `Contact.tsx` only; `.pulse-dot` and ambient hero glow remain light GPU/paint effects. | Negligible (`0 ms` estimated FCP/LCP impact) because core JS comes from Next.js default `browserslist` baseline. | **No change in Batch 6.2** (`0 ms` projected benefit vs risk of altering framework polyfill targets; `useScrollReveal` preserved for `Contact.tsx`). | N/A — explicitly deferred/no-op. |

*(No P0 or P1 performance blockers were observed on initial load: no third-party ad/analytics scripts block main thread, no `<img>` lacks dimensions, `CLS` measured `0.00` across desktop and throttled mobile, and `/` TTFB on cached SSR is ~`9 ms` locally.)*

---

## 3. Scope Discipline Check for Batch 6.2

- **Allowed in Batch 6.2:** `React.cache` query deduplication, Next 16 `<Image>` `fetchPriority="high"` / `loading="eager"` & `sizes` refinement, `images.formats: ["image/webp"]`, removing genuinely unused `gsap` / `framer-motion` / `src/components/ui/Card.tsx`.
- **Forbidden in Batch 6.2 (Deferred to Phase 7 or excluded):** Hero visual redesign, new motion/scroll animations, altering project data/database records, touching auth/RLS/admin upload routes, deploying/committing/pushing.
