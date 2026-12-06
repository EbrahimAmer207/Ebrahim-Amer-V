# Project Memory & Session Notes

**Single Canonical Memory File** — Updated at the end of every meaningful work session. Never store secrets, tokens, or credentials here.

---

## Current State (2026-12-01)

- **Active Phase:** **Phase 1 — Stabilization Complete (Verification Passed on Branch `phase-1-stabilization`)**. Ready for user review & approval before merging to `main` or beginning Phase 2.
- **Confirmed Architectural Decisions (`TD-1` – `TD-7` in `docs/TECHNICAL_DECISIONS.md`):**
  - **TD-1:** **Phased Hybrid** — Supabase kept behind typed `PortfolioRepository` (`src/lib/cms/`); Laravel REST API planned as future backend; zero Supabase schema/data migration performed.
  - **TD-2A / TD-2B:** Hosting provider deferred; separate Laravel API repository planned when approved.
  - **TD-3:** English default routes (`/`, `/projects/[slug]`) + Arabic RTL routes (`/ar/*`) planned for Phase 2+.
  - **TD-4:** **CSS-based 3D depth only** (`0 KB` WebGL payload); removed `<Background3D />`.
  - **TD-5:** Keep `https://ebrahim-amer-v.vercel.app/` as temporary primary domain; no DNS/Vercel changes made.
  - **TD-6:** Reference `https://tech.growfet.com/` cleanly in metadata/UI without modifying external `Desktop\Growtech`.
  - **TD-7:** Proceeding incrementally (`Phase 0` verified -> `Phase 1` verified -> awaiting Phase 2 approval).
- **Phase 0 Backup Preserved (`2026-12-01`):**
  - Git base commit: `main` @ `be35358af1a1b9022799fdc34847510a3974f146`; active stabilization branch: `phase-1-stabilization`.
  - Scratch Backup (`91` files, `0` SHA-256 mismatches, `git bundle verify` okay, zero `.env*` secrets copied): `C:\Users\pc\.gemini\antigravity\brain\6f5c439d-a522-43c9-acb7-9403e8543da4\scratch\phase0-backup-20261201\`.
- **Measured Before vs. After Phase 1 (`npm run start`, `1440×900`, `1x CPU` / unthrottled localhost):**
  - **TTFB (`/`):** `7,402–9,610 ms` (uncached dynamic SSR baseline) -> **`8 ms`** warm Chrome trace (`6–65 ms` measured via `fetch` / `NavigationTiming` on ISR `HIT`).
  - **LCP (`/`):** `11,354 ms` baseline (blocking `Loader` + uncached SSR) -> **`1,556 ms`** warm Chrome trace (`1,820 ms` cold browser navigation).
  - **CLS:** `0.00`.
  - **Lighthouse Desktop:** Accessibility **`100`** (`55` passed, `0` failed), Best Practices **`100`**, SEO **`100`**, Agentic Browsing **`100`**.

## Completed Work
1. **Antigravity Workspace System (`.agents/` + `AGENTS.md`)** & **Complete Portfolio Planning (`docs/`):** See [PHASE_0_GATE_REPORT.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/PHASE_0_GATE_REPORT.md) and [IMPLEMENTATION_ROADMAP.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/IMPLEMENTATION_ROADMAP.md).
2. **Phase 1 — Stabilization & Review Fixes (`phase-1-stabilization`):**
   - **Repository & Static/ISR Rendering:** Added typed `PortfolioRepository` (`src/lib/cms/types.ts`, `src/lib/cms/repository.ts`), cookie-less public Supabase adapter (`src/lib/cms/adapters/supabase-public.ts`), and pure fallback module (`src/lib/supabase/fallback.ts`). Restored `○` Static/ISR (`1m`) on `/` and `●` SSG/ISR (`1m`) on all `9` `/projects/[slug]` pages. Added `src/app/robots.ts` and `src/app/sitemap.ts`, plus `metadataBase` & font `preload: true` in `src/app/layout.tsx`.
   - **Admin Security & Fail-Closed Guards:** Hardened `src/lib/supabase/auth-guard.ts` and `src/proxy.ts` (`503` unconfigured, `401` unauthenticated, `403` non-admin; authorized only via `app_metadata.role === 'admin'` or `process.env.ADMIN_EMAIL`; removed preview bypass & hardcoded email disclosures in `dashboard/login/page.tsx`). Secured `/api/revalidate` (`503` if `REVALIDATION_SECRET` missing, `crypto.timingSafeEqual`), validated `PATCH`/`POST` inputs via `src/lib/security/validation.ts`, and enforced combined extension allow-list + MIME + magic-byte signature validation (`validateMediaUpload`) and unconditional traversal/type validation (`validateMediaDeletePath`) in `/api/admin/media`.
   - **UI Cleanup, 404 Removal, & Accessibility:** Removed blocking `<Loader />`, `<Background3D />`, `<CustomCursor />`, fake `<LighthouseMeter />`, `<GithubActivity />`, `<BrowserFrame />`, and `17` dead files (`0` external references). Fixed Command Palette CV href (`/Files/EBRAHIM_ABDELMONEM_CV.pdf`), `z-index: 10000`, `role="group"` grouping, zero-result `ArrowDown`/`ArrowUp` guard (`getNextCommandIndex`), `Navigation` brand button `aria-label="Ebrahim Amer — Scroll to top"`, login `<label htmlFor>`, nested `<a><Button>` in `Hero`, pointer CSS vars, `Experience` `isVerifiedCertUrl`, `MobileCarousel` hit targets, `useScrollReveal` viewport fallback, `:focus-visible`, and dashboard mobile drawer trigger.

## Constraints Honored in Phase 1
- All `9` portfolio project entries (`src/data/projectsData.ts`), Supabase database schemas/records, `package.json` / `package-lock.json` dependencies (`gsap` retained; `vitest`/`zod` not installed), external repos, and production deployment/DNS settings remain **untouched**.

## Remaining Operational Notes / Unresolved Items
- **Admin Login `ADMIN_EMAIL` Env Config:** `.env.local` currently defines `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `REVALIDATION_SECRET`, without `ADMIN_EMAIL`. Before signing into `/dashboard`, set `ADMIN_EMAIL` in `.env.local` (and deployment env vars) or ensure your Supabase user carries `app_metadata.role = "admin"`.
- **Minor Pre-existing Items Left for Phase 2+:**
  - `46` ESLint warnings remain across pre-existing admin dashboard/script files.
  - Pre-existing `PageTransition.tsx` ref/state pattern left untouched without breaking build.
  - DEPI & NTI experience entries remain visible; PDF certificate links stay hidden until valid PDFs exist in `public/Files/`.
  - Dead `if (!isSupabaseServerConfigured())` fallback branches in `/api/admin/*` routes after `requireAdminUser()` (`503`) left for Phase 2 cleanup.

## Exact Next Recommended Step

- **Current Branch State (`2026-12-03` — `phase-2a-core-experience`):**
  - Completed **Phase 2A Batches 1–5** (Visual System, Homepage Storytelling, Case Studies + 3.1 Refinement, Contact Experience, and Batch 5 Performance & Asset Optimization).
  - **Batch 5 Highlights:** Converted `public/Img/` assets to WebP (`11.66 MB -> 624 KB`, `-94.6%`, original backup in scratch; `src/data/projectsData.ts` & `src/lib/supabase/fallback.ts` preserved untouched via [`src/lib/cms/imageAssets.ts`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/lib/cms/imageAssets.ts)), eliminated `framer-motion` (`2` chunks / `305 KB` -> `0 B`), converted `PortfolioClient`, `CaseStudyClient`, `Hero`, `ProjectShowcase`, `Experience`, `Footer`, and `Button` into Server Components with tiny Client Islands (`HeroHighlight`, `BackToTopButton`, dynamic `CommandPaletteLoader`, dynamic `MobileNavigation`), and removed render-phase state mutation / `.curtain-overlay` from `PageTransition`.
  - **Measured Local Production Impact:** `/` LCP improved `504 ms -> 260 ms` (`-48.4%`, render delay `-53.0%`), `/projects/growfet` LCP `392 ms -> 197 ms` (`-49.7%`), `/` runtime JS `-24.0%`, `/projects/growfet` runtime JS `-36.6%`, Lighthouse Accessibility/Best Practices/SEO/Agentic Browsing `100/100/100/100` across Desktop & Mobile.
  - **Audit & Metrics Reports:** See `docs/phase-2a-batch-5/{PERFORMANCE_AUDIT,OPTIMIZATION_REPORT,BEFORE_AFTER_METRICS}.md`.
  - **Next Step:** Await user review/approval of Batch 5 before committing, merging, or starting Batch 6 / Phase 2B (`/ar/*`).
Review the updated Phase 1 review fixes on branch `phase-1-stabilization`, commit & approve merging to `main` (and set `ADMIN_EMAIL` if using email allow-listing) before starting **Phase 2**.

---

## Rebuild Phase 0.3 & Phase 1 — Security, Config & Cleanup Foundation (`2026-12-05`)

- **Final Architecture Confirmed (`Phase 0.3`):** Remaining on **Vercel + Next.js 16 (App Router) + React 19 + TypeScript + Supabase** (retired Laravel/Inertia/Filament plans archived under `docs/portfolio-rebuild/OBSOLETE_LARAVEL_REMOVALS.md`).
- **Read-Only Safety Snapshot Verified (`Step 0`):** Branch `phase-2a-core-experience` @ `cdb43d500da72b995610d50c280f85dff35f81a5`; pre-Phase-1 Git diff & read-only Supabase snapshot saved locally in scratch (`9` published projects, `29` skills, `5` ai_tools, `5` experiences, `3` singletons, `0` `media_assets`, `0` objects in `portfolio-media`; zero Supabase writes/edits).
- **Phase 1 Changes Implemented (`Step 1`):**
  - Tightened `next.config.ts`: removed wildcard `hostname: '**'` from `remotePatterns` (restricted to `**.supabase.co` + configured Supabase host), preserved Next.js image optimization, and added HTTP security headers + CSP.
  - Added Preview-Write Lock (`isPreviewWriteBlocked()` in `src/lib/supabase/auth-guard.ts`) enforced via `requireAdminUser({ write: true })` across mutating `/api/admin/*` handlers so untrusted `VERCEL_ENV=preview` deployments cannot mutate production Supabase unless `ALLOW_PREVIEW_CMS_WRITES=true`.
  - Expanded strict allow-list payload validation (`src/lib/security/validation.ts`) across `projects` `POST`, `hero`, `about`, `settings`, `skills`, `ai-tools`, `experiences`, and `DELETE` IDs (including safe `#section` CTA hash validation on hero links).
  - Implemented Vercel-safe hybrid media upload: `/api/admin/media` (`<= 4 MB` multipart) + `/api/admin/media/sign` & `/api/admin/media/complete` (`4 MB – 8 MB` direct signed Supabase Storage upload with server `Range: bytes=0-511` magic-byte/anti-SVG verification & auto-removal on signature failure); removed `image/svg+xml` from `src/app/dashboard/media/page.tsx` `<input accept>`.
  - Removed exposed literal `REVALIDATION_SECRET` sample text from `src/app/dashboard/settings/page.tsx` and `.env.example`.
- **Verification Passed After Final Edit:** `npx tsc --noEmit` (`0`), ESLint (`0` errors, `46` pre-existing warnings, `0` new warnings), `npm run build` (`36/36` routes), `7/7` security/validation/auth unit tests, and live HTTP audit (security headers, SEO routes, archived `noindex`, `404`, `9/9` GET + `10/10` write admin fail-closed checks, `/dashboard` proxy redirect, `/api/revalidate` `401`).
- **Audit Notes / Unresolved:** Confirmed `gsap` (`^3.15.0`) and `framer-motion` (`^12.41.0`) both have `0` imports in `src/`, plus `src/components/ui/Card.tsx` is unused; kept `package.json` untouched per Phase 1 rules.
- **Exact Next Step:** Await user approval before starting **Phase 2 (`Brand Mark EA Monogram, Favicon Suite & Complete Sparkles Removal`)**.

---

## Rebuild Phase 2 — EA Brand Identity, Favicon Suite & Sparkles Removal (`2026-12-05`)

- **EA Brand Mark (`Batch 2.1`):** Evaluated 3 SVG directions (`16px`, `24px`, `32px`, `56px`, Light/Dark) in Chrome (`scratch/ea-explorations.png`); implemented precision solid-cut `EA` monogram with corner viewfinder ticks in [`src/components/ui/BrandMark.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/ui/BrandMark.tsx) matching Hero bracket geometry.
- **Favicon & Manifest Suite (`Batch 2.2`):** Created theme-adaptive `src/app/icon.svg` (`prefers-color-scheme`), regenerated `src/app/favicon.ico` (`16/32/48`, `2,732 B`), `src/app/apple-icon.png` (`180x180`), `public/icon-192.png`, `public/icon-512.png`, and `src/app/manifest.ts` (`/manifest.webmanifest`). Next.js serves cache-busted hashed `<head>` icon links.
- **Complete `Sparkles` Removal (`Batch 2.3`):** Replaced visual uses and imports across `Navigation.tsx`, `MobileNavigation.tsx`, `TechnicalExpertise.tsx` (`Cpu`), `fallback.ts` (`'Cpu'`), `supabase/seed.sql` (`'Cpu'`), and dashboard pages (`layout.tsx`, `page.tsx`, `hero/page.tsx`, `projects/page.tsx`, `skills/page.tsx`). Added runtime `'Sparkles' -> 'Cpu'` mapper in `supabase-public.ts` so live untouched Postgres `ai_tools` renders cleanly without modifying production Supabase.
- **Verification Passed:** `npx tsc --noEmit` (`0`), ESLint (`0` errors, `43` pre-existing warnings), `next build` (`39/39` routes), `HTTP 200` on all 6 favicon/manifest endpoints + zero `lucide-sparkles` in HTML, and live Chrome screenshots (`1440x900` Light/Dark, `820x1180`, `390x844` drawer open) with `0` console errors.
- **Exact Next Step:** Await user approval before starting **Phase 3 (`Responsive Hero Portrait & Layout Redesign`)**.

---

## Rebuild Phase 3 — Hero Experience Redesign & Responsive Correction (`2026-12-05`)

- **Changes Applied (`src/components/sections/Hero.tsx`, `src/components/sections/Hero.module.css`):**
  - Shifted single-column responsive break earlier from `768px` to `@media (max-width: 960px)` based on measured `~532px` CTA row + `300px` card + `32px` gap (`~928px`), keeping 2-column desktop/landscape-tablet grid (`961–1100px` @ `300px` card, `>1100px` @ `360px` card) with zero squeeze at `820x1180`.
  - Permanently removed the `4:3` landscape inversion (`aspect-ratio: 4/3`) that cropped `43.7%` vertically on tablet/mobile; preserved `3:4` (`0.748–0.749`) on desktop/tablet and crisp `4:5` (`0.800`) centered card (`max-width: clamp(230px, 64vw, 270px)`) with `objectPosition: '50% 20%'` on mobile (`<= 640px`).
  - Replaced mobile CTA orphan wrap with deliberate full-width primary CTA + twin secondary row (`Let's Connect` + `Download CV`) and aligned 3-column proof bar onto 1 horizontal row cleanly on `390px`/`360px`, bringing Ebrahim's face/shoulders above the mobile fold.
  - Added restrained GPU-composited `heroSettle` reveal (`opacity: 0.94 -> 1`, `translate3d(0, 8px, 0) -> 0`) + subtle `.photoCard` hover border/elevation transitions respecting `prefers-reduced-motion`.
- **Verification Passed:** `npx tsc --noEmit` (`0`), ESLint (`0` errors, `43` pre-existing warnings), `next build` (`39/39` routes), Chrome verification across all 7 viewports (`1440x900`, `1280x800`, `1024x768`, `820x1180`, `768x1024`, `390x844`, `360x800`) and Light/Dark modes with `0` overflow and `0` console errors/warnings.
- **Exact Next Step:** Await user approval before starting **Phase 4 (`Portfolio Feature Redesign & Motion Polish`)**.


---

## Rebuild Phase 4 — Navigation & Header Polish (`2026-12-05`)

- **Pre-Edit Audit Completed:** Captured 11 baseline screenshots across all 7 viewports, light mode, scrolled header, and open drawer (`scratch/phase4/before-*.png`) and documented findings in [`docs/portfolio-rebuild/PHASE_4_NAVIGATION_AUDIT.md`](file:///c:/Users/pc/OneDrive/سطح المكتب/New Portfolio/docs/portfolio-rebuild/PHASE_4_NAVIGATION_AUDIT.md).
- **Changes Implemented (`Navigation.tsx`, `Navigation.module.css`, `MobileNavigation.tsx`, `MobileNavigation.module.css`):**
  - Eliminated fixed-header right-edge clipping at `360×800` (`rightGapPx: -30.1px -> +21.6px`) and `390×844` (`-0.1px -> +21.2px`) via `@media (max-width: 480px)` / `(max-width: 375px)` container, action, and compact brand sizing while preserving `>= 44×44px` touch targets.
  - Fixed mobile drawer brand two-line wrapping & `0px` collision at `360px` (`logoLines: 1`, `logoGapHeaderActions: 11.6px`), removed `.ambientGlow` horizontal bleed (`overflow: 36px/39px -> 0px`), switched `.drawerOverlay` from `100vw` to `100%` (`rgba(11, 12, 15, 0.985)`), and switched indicator rules to logical properties (`inset-inline: 0`, `margin-inline-start: auto`) plus `@media (prefers-reduced-motion: reduce)`.
  - Added `aria-label="Primary navigation"` on `<nav>`, `aria-current="location"` on active desktop section buttons, and `aria-hidden="true"` on decorative header/drawer icons and ambient layers.
- **Verification Passed:** `npx tsc --noEmit` (`0`), ESLint (`0` errors, `43` pre-existing warnings), `next build` (`39/39` routes), Chrome verification across all 7 viewports + Dark/Light + Scrolled + Drawer (`Tab`/`Shift+Tab`/`Enter`/`Escape` trap & focus restore + `body.overflow` scroll lock) with `0` console errors; see [`docs/portfolio-rebuild/PHASE_4_FINAL_REPORT.md`](file:///c:/Users/pc/OneDrive/سطح المكتب/New Portfolio/docs/portfolio-rebuild/PHASE_4_FINAL_REPORT.md).
- **Exact Next Step:** Await user approval before starting **Phase 5**.


---

## Rebuild Phase 5 — Admin Dashboard & CMS Experience (`2026-12-05`)

- **Pre-Edit Audit Completed:** Captured BEFORE baseline screenshots (`scratch/phase5/before-*.png`) and documented architecture, API contracts, security boundaries, and defects in [`docs/portfolio-rebuild/PHASE_5_ADMIN_AUDIT.md`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_5_ADMIN_AUDIT.md).
- **Changes Implemented Across Batches 5.1–5.4:**
  - **Shell, Theme Parity, Login & Overview:** Tokenized [`dashboard.module.css`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/dashboard/dashboard.module.css) via `tokens.css` for full Light/Dark parity; updated [`layout.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/dashboard/layout.tsx) (`<BrandMark />`, theme toggle via `useApp()`, dynamic route heading, `aria-current="page"`, mobile drawer scrim/`Escape`/scroll lock) and [`login/page.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/dashboard/login/page.tsx); replaced hardcoded fallback numbers/static cards in [`page.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/dashboard/page.tsx) with data-backed `/api/admin/stats` cards and loading/error/retry states.
  - **Shared Accessible Primitives (`src/components/dashboard/`):** Added [`StatusBanner.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/dashboard/StatusBanner.tsx), [`AdminDialog.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/dashboard/AdminDialog.tsx) (focus trap, `Escape`, scroll lock), [`ConfirmDialog.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/dashboard/ConfirmDialog.tsx), and [`MediaPickerModal.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/dashboard/MediaPickerModal.tsx).
  - **All 7 CMS Editors Fixed & Polished:** Prevented field data-loss on edit across `projects` (`brand_name_arabic`, `metrics`, `story`, `challenges`, `outcomes`, multi-image `screenshots[]`), `skills` (`ai` category option, preserved/selectable `icon_name`, `'Sparkles' -> 'Cpu'` mapping), and `about` (dynamic `focus_blocks`); added `3:4` portrait preview + `proof_metrics` editor to `hero`, non-secret env variable list to `settings`, `"In Use"` reference checks + file kind filters to `media`, and `<768px` mobile card views across list tables while preserving strict `4 MB` / `4–8 MB` signed upload & server auth guards untouched.
- **Verification Passed:** `npx tsc --noEmit` (`0`), ESLint (`0` errors, `5` pre-existing `scripts/` warnings, `0` warnings in `src/`), `next build` (`39/39` routes), `7/7` security/preview-write unit tests, live HTTP fail-closed check (`307` on 8 routes, `401` on 16 API calls, `200` on public `/` & `/projects/growfet`), and Chrome fixture audit across all 8 views + 7 viewports (`0` overflow, `0` console errors); see [`docs/portfolio-rebuild/PHASE_5_FINAL_REPORT.md`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_5_FINAL_REPORT.md).
- **Exact Next Step:** Await user review & approval before starting **Phase 6**.


---

## Rebuild Phase 6 Audit & Batch 6.1 — SEO Integrity (`2026-12-05`)

- **Full Phase 6 Audit Completed (Read-Only):** Audited SEO, Performance (local build baseline: `103 ms` warm TTFB, `177.2 KB` encoded JS, `100` Accessibility/Best Practices/SEO/Agentic Browsing on Lighthouse Desktop & Mobile), Accessibility, Security regression, and Production readiness in [`docs/portfolio-rebuild/PHASE_6_AUDIT.md`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_AUDIT.md).
- **Batch 6.1 Changes Implemented (`src/app/layout.tsx`, `src/app/page.tsx`, `src/app/projects/[slug]/page.tsx`, `src/app/dashboard/login/layout.tsx`):**
  - Removed root `alternates.canonical: "/"` from `layout.tsx` and moved explicit canonical (`siteUrl`), `index, follow`, and CMS-driven `generateMetadata()` (`site_settings` title/desc + `hero.profile_image_url`) onto `src/app/page.tsx`.
  - Added [`src/app/dashboard/login/layout.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/dashboard/login/layout.tsx) (`title: CMS Admin Login | Ebrahim Amer`, `robots: { index: false, follow: false }`), stopping `/dashboard/login` and `404` routes from emitting homepage canonicals/indexable tags.
  - Added `openGraph.locale: 'en_US'`, unified `Person` `jobTitle` (`Front-End Engineer`), linked `CreativeWork.author.@id` -> `${siteUrl}/#person`, and emitted `dateModified` on `/projects/[slug]`.
- **Verification Passed:** `npx tsc --noEmit` (`0`), ESLint (`0` errors, `5` pre-existing `scripts/` warnings), `next build` (`39/39` routes keeping `/` `○` and `/projects/[slug]` `●` Static/ISR), live SSR check across all 12 routes + `robots.txt` + `sitemap.xml` + `EBRAHIM_ABDELMONEM_CV.pdf`, valid JSON-LD, and Chrome inspection (`0` console messages); see [`docs/portfolio-rebuild/PHASE_6_1_SEO_REPORT.md`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_1_SEO_REPORT.md).
- **Exact Next Step:** Stopped awaiting explicit user approval before starting **Batch 6.2 (`Performance & Core Web Vitals`)**.

---

## Rebuild Phase 6.2 — Performance & Core Web Vitals (`2026-12-05`)

- **Pre-Edit Audit & Future Roadmap Created Before Code Edits:**
  - Wrote [`docs/portfolio-rebuild/PHASE_6_2_PERFORMANCE_AUDIT.md`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_2_PERFORMANCE_AUDIT.md) (baseline metrics & P0–P3 findings) and [`docs/portfolio-rebuild/PHASE_7_IMMERSIVE_ROADMAP.md`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_7_IMMERSIVE_ROADMAP.md) (capturing future Hero visual/motion exploration & complete project discoverability without implementing Phase 7).
- **Safe Batch 6.2 Changes Implemented:**
  - Wrapped public Supabase reads in module-scoped `React.cache(...)` inside [`src/lib/cms/adapters/supabase-public.ts`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/lib/cms/adapters/supabase-public.ts) to deduplicate `generateMetadata()` + page render queries per pass while keeping cookie-less ISR (`revalidate = 60`).
  - Replaced deprecated Next 16 `<Image priority>` with `preload` + `fetchPriority="high"` in [`Hero.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/sections/Hero.tsx) and [`CaseStudyClient.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/projects/%5Bslug%5D/CaseStudyClient.tsx), and tightened split desktop case-study `frameSizes` from `56vw` to `600px`.
  - Narrowed [`next.config.ts`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/next.config.ts) `images.formats` from `['image/avif', 'image/webp']` to `['image/webp']`.
  - Verified zero callers and uninstalled unused `gsap` & `framer-motion` (`npm uninstall gsap framer-motion`, 4 packages removed) and deleted dead `src/components/ui/Card.tsx`.
- **Verification Passed (Local Production Build `127.0.0.1:3099`, Non-Field):**
  - `npx tsc --noEmit` (`0`), `npm run lint` (`0` errors, `5` pre-existing `scripts/` warnings), `npm run build` (`39/39` routes, `/` `○` & `/projects/[slug]` `●` `1m/1y` ISR preserved).
  - Chrome CDP traces (`performance_start_trace`): Desktop `/` LCP `264 ms → 223 ms` (`CLS: 0.00`), Slow 4G Mobile `/` LCP `829 ms → 840 ms` (`CLS: 0.00`), `/projects/growfet` LCP `196 ms → 205 ms` (`w=828` `16.34 KB` → `w=640` `11.84 KB`, `-27.5%`), `LCPDiscovery` insight resolved across all 3 views, `fetchPriority: "high"` verified on Hero & Case Study LCP images, `overflowX: false` on `390×844` & `360×800`, and `0` console errors/warnings. Temporary server closed cleanly; see [`docs/portfolio-rebuild/PHASE_6_2_PERFORMANCE_REPORT.md`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_2_PERFORMANCE_REPORT.md).
- **Exact Next Step:** Stopped awaiting explicit user approval before starting **Batch 6.3 (`Accessibility Audit & Verification`)**.

---

## Rebuild Phase 6.3–6.5 — Accessibility, Visual Regression & Security Readiness (`2026-12-05`)

- **Batch 6.3 — Accessibility ([PHASE_6_3_ACCESSIBILITY_REPORT.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_3_ACCESSIBILITY_REPORT.md)):**
  - Added global `.skip-to-content` link (`layout.tsx`, `globals.css`) targeting `#main-content` (`tabIndex={-1}`) across public (`PortfolioClient`, `CaseStudyClient`, `not-found`, `error`) and admin (`dashboard/layout.tsx`, `dashboard/login/page.tsx`) routes; verified live via `Tab → Enter` moving focus onto `MAIN#main-content`.
  - Added `aria-hidden="true"` to decorative icons/SVGs/brackets across `Footer.tsx`, `MobileNavigation.tsx`, `CommandPalette.tsx`, and `Hero.tsx`; added `aria-controls` + `aria-activedescendant` + `id` option tracking on `CommandPalette.tsx`; honored `prefers-reduced-motion` in JS scroll handlers (`Navigation.tsx`, `CommandPalette.tsx`, `BackToTopButton.tsx`).
  - Verified Chrome Lighthouse (`100` Accessibility / Best Practices / SEO / Agentic Browsing across Desktop & Mobile, `58/58` passed), `CommandPalette` / `MobileNavigation` Escape focus restoration, and Contact form invalid submission focus (`#contact-name`, `aria-invalid="true"`).
- **Batch 6.4 — Responsive, Theme & Visual Regression ([PHASE_6_4_REGRESSION_REPORT.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_4_REGRESSION_REPORT.md)):**
  - Verified `overflowX: false` across `1440×900`, `1280×800`, `1024×768`, `768×1024`, `390×844`, and `360×800`; verified Dark & Light themes, `0` broken images, and `0` runtime/hydration errors across `/`, `/dashboard/login`, `/nonexistent-phase6-check` (`404`), and all `9` `/projects/[slug]` routes (`HTTP 200`, `3` flagship `index, follow`, `6` archived `noindex, follow`). Inspected screenshots visually under `scratch/phase6/reg-*.png`.
- **Batch 6.5 — Security Regression & Final Readiness ([PHASE_6_5_SECURITY_REPORT.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_5_SECURITY_REPORT.md), [PHASE_6_FINAL_READINESS_REPORT.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_FINAL_READINESS_REPORT.md)):**
  - Closed backlog **`M-03`** (`Strict-Transport-Security: max-age=63072000; includeSubDomains` emitted on production builds in `next.config.ts`) and hardened **`M-02`** (`api/admin/media/complete/route.ts` remote `content-type` + `content-length` bounds + `subarray(0, 512)` slice). Documented `M-01`, `L-01`, `L-02`, `L-04` and Cloud backup / env checklist cleanly (`0` P0 blockers).
  - Updated [`PHASE_7_IMMERSIVE_ROADMAP.md`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_7_IMMERSIVE_ROADMAP.md) with all Hero exploration, motion/3D/parallax, and complete 9-project showcase requirements without implementing Phase 7.
- **Final Verification After Last Edit:** `npx tsc --noEmit` (`0`), `npm run lint` (`0` errors, `5` pre-existing `scripts/` warnings), `npm run build` (`39/39` routes, `/` `○` and `/projects/[slug]` `●` `1m/1y` ISR, LCP `221 ms` / CLS `0.00` local Desktop trace), HTTP `307` on all `8` `/dashboard/*` paths, and `401` on all unauthenticated admin APIs (`POST/GET/PATCH/DELETE` + `/api/revalidate`).
- **Exact Next Step:** Phase 6 is complete. Review changes/reports (`git status --short`), commit checkpoint on `phase-2a-core-experience`, verify production env/backup readiness if deploying, or authorize starting **Phase 7 (`Step 7.1 — Hero Concept Prototypes`)**.

---

## Phase 7.1 — Immersive Hero Concept Exploration (`2026-12-05`)

- **Isolated Prototypes Built (`src/components/prototypes/hero/*` + `/hero-lab`, `robots: noindex, nofollow`):**
  - **Concept A (`HeroConceptA`):** *Cinematic Developer Identity* — masked line-rise display lockup, key-light pointer aura, framed `4:4.6` portrait with receding depth frame, and interactive `01–03` flagship platform preview switcher.
  - **Concept B (`HeroConceptB`):** *Interactive 3D Stage* — GPU `preserve-3d` 4-plane component stack (`-36px` to `+42px`), pointer tilt + specular glare, clickable `Inspect Z-Layers` explode toggle, and flat `<640px` mobile fallback (`0 KB` WebGL payload).
  - **Concept C (`HeroConceptC`):** *Experimental Motion Typography* — Swiss monumental display rows, `clip-path` wipe reveals, scroll-linked horizontal row counterbalance, ticker strip, and interactive inline visual aperture switcher (`Ebrahim Amer`, `Growfet`, `Rashet Etr`, `Growtech`).
- **Verification & Visual Comparison:** Verified `npx tsc --noEmit` (`0`), `npm run lint` (`0` errors in `src/`), `npm run build` (`40/40` routes cleanly leaving `/` untouched), `overflowX: false`, `0` broken images, and `0` console errors across all 3 concepts at `1440×900` (Dark & Light) and `390×844` (`scratch/phase7-1/concept-*.png`). Documented side-by-side comparison and recommendation (**Concept A + subtle Concept B depth tilt**) in [`docs/portfolio-rebuild/PHASE_7_1_HERO_CONCEPTS.md`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_7_1_HERO_CONCEPTS.md).
- **Exact Next Step:** Stop cleanly awaiting user review of `/hero-lab` / screenshots and explicit selection of **Concept A**, **Concept B**, **Concept C**, or the recommended **Concept A + B synthesis** before modifying production `src/components/sections/Hero.tsx`.

---

## Phase 7.2 — Production A + B Immersive Hero Synthesis (`2026-12-05`)

- **Recoverable Pre-Edit Snapshot Saved Locally (`scratch/phase7-2/hero-backup/`):** Backed up original `Hero.tsx`, `Hero.module.css`, `HeroHighlight.tsx`, and `PortfolioClient.tsx` outside Git.
- **Production Hero Replaced (`src/components/sections/Hero.tsx`, `Hero.module.css`, `HeroStageTilt.tsx`, `HeroShowcaseSwitcher.tsx`, `PortfolioClient.tsx`):**
  - SSR-first Server Component Hero preserves semantic `<h1>` masked line-rise choreography, real CMS positioning copy, `<BrandMark />`, and `preload` + `fetchPriority="high"` LCP portrait (`/Img/profile.webp`), with `0` third-party animation dependencies.
  - Added fine-pointer desktop [`HeroStageTilt.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/sections/HeroStageTilt.tsx) (`preserve-3d`, gentle tilt, specular glare, RAF key-light, clean unmount cleanup; disabled automatically on touch/narrow viewports and `prefers-reduced-motion: reduce`), superseding `HeroHighlight.tsx`.
  - Added [`HeroShowcaseSwitcher.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/sections/HeroShowcaseSwitcher.tsx) driving `tablist`/`tabpanel` across the real `3` curated commercial platforms (`growfet`, `rashet-etr`, `growfet-tech`) resolved via `CURATED_PROJECT_PRESENTATION` and `resolveOptimizedAssetUrl` with `>= 44px` tabs and Left/Right arrow navigation.
  - Removed temporary `/hero-lab` (`src/app/hero-lab/`), `src/components/prototypes/`, and superseded `HeroHighlight.tsx` cleanly (`HTTP 404` confirmed on `/hero-lab`).
- **Verification Passed After Final Edit:** `npx next typegen`, `npx tsc --noEmit` (`0`), `npm run lint` (`0` errors, `5` pre-existing `scripts/` warnings), `npm run build` (`39/39` routes cleanly), Chrome `7×2` matrix across `1440×900`, `1280×800`, `1024×768`, `768×1024`, `430×932`, `390×844`, and `360×800` in both Dark & Light (`overflowX: false`, `minTabH: 44px`, `0` broken images, `fetchPriority="high"`), `LCP: 223 ms` / `CLS: 0.00` local Desktop trace, interactive click + `ArrowRight` verified, `prefers-reduced-motion` (`animName: none`), `0` runtime/hydration console errors (`scratch/phase7-2/hero-*.png`).
- **Exact Next Step:** Review Phase 7.2 Hero and Phase 7.3 motion/catalog work.

---

## Phase 7.3 — Immersive Motion Choreography & Complete 9-Project Showcase (`2026-12-06`)

- **Recoverable Pre-Edit Snapshot Saved Locally (`scratch/phase7-3/backup/`):** Backed up touched stylesheets, hooks, and section components outside Git.
- **Unified Scroll Motion System (`src/components/motion/ScrollReveal.tsx`, `src/hooks/useScrollReveal.ts`, `src/app/globals.css`):**
  - Added compositor-safe `[data-motion]` choreography (`fade-up`, `unmask-line`, `slide-inline`, `curtain-media`, `stagger-card`, `scale-line`) triggered by `IntersectionObserver`, passive `scroll`/`resize` viewport checks, and keyboard `focusin`, with automatic static `opacity: 1` rendering under `prefers-reduced-motion: reduce` and `@media print`.
  - Applied tailored motion signatures across `ProjectShowcase`, `EngineeringApproach` (preserving sticky editorial layout), `Experience` (`scale-line` timeline spines), `TechnicalExpertise`, and `Contact`. Phase 7.2 `Hero` preserved untouched.
- **Complete 9-Project Showcase (`ProjectShowcase.tsx`, `ProjectArchiveCatalog.tsx`, `src/lib/cms/curation.ts`):**
  - Kept the `3` commercial flagships (`Growfet`, `Rashet Etr`, `Growtech`) prominently featured first (`01–03`), paired with an interactive catalog (`#project-archive`) displaying the `6` archived studies (`04–09`, total `9/9` unique project routes) with honest track tabs (`All Archive Studies`, `Storefront & Listing UI`, `Dashboards, APIs & v4 CMS`), keyboard arrow navigation, sanitized metadata via `getCaseStudyPresentation()`, and intact `noindex, follow` / `sitemap.xml` SEO rules.
- **Verification Passed After Final Edit:** `npx next typegen`, `npx tsc --noEmit` (`0`), `npm run lint` (`0` errors, `5` pre-existing `scripts/` warnings), `npm run build` (`39/39` routes cleanly); Chrome `127.0.0.1:3099` `7×2` matrix across `1440×900`..`360×800` in Dark & Light (`overflowX: false`, `32/32` reveals `opacity: 1`, `9/9` unique slugs, `0` broken images, `reduced-motion` `unrevealedAtRest: 0`, `/projects/aetheria-estate` intact), local `LCP: 295 ms` / `CLS: 0.00`, Lighthouse Desktop & Mobile `100` A11y/SEO/Best Practices (`0` console errors); temporary `next start` task stopped cleanly. Documented in [`docs/portfolio-rebuild/PHASE_7_3_IMPLEMENTATION_REPORT.md`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_7_3_IMPLEMENTATION_REPORT.md).
- **Exact Next Step:** Review Phase 7.2 Hero, Phase 7.3 motion/catalog work, and the Hero Cinematic Entrance & Dynamic Typography upgrade.

---

## Hero Cinematic Entrance & Dynamic Typography (`2026-12-06`)

- **Recoverable Pre-Edit Snapshot Saved Locally (`scratch/hero-cinematic/backup/`):** Backed up `package.json`, `package-lock.json`, `Hero.tsx`, `Hero.module.css`, `HeroStageTilt.tsx`, and `HeroShowcaseSwitcher.tsx`.
- **GSAP 3.15 (`gsap` + `gsap/SplitText`) 4-Stage Choreography Implemented ([`HeroChoreography.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/sections/HeroChoreography.tsx), [`HeroStageTilt.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/sections/HeroStageTilt.tsx), [`Hero.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/sections/Hero.tsx), [`Hero.module.css`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/sections/Hero.module.css)):**
  - **Stage 1 (Background Awakening):** Progressive radial grid reveal, electric-blue atmospheric field glow (`--aura-x/y`), pointer radial highlight (`--spot-x/y`), and top hairline beam (`scaleX`).
  - **Stage 2 (Portrait Reveal):** Unmodified portrait `/Img/profile.webp` (`preload`, `fetchPriority="high"`) unmasked cleanly via aperture `clip-path`, transient rim sheen sweep, receding blueprint frame depth, and custom animated SVG corner reticle strokes (`data-hero-svg-stroke`), paired with GSAP `quickTo` 3D tilt on desktop fine-pointer devices.
  - **Stage 3 (Dynamic Typography):** `SplitText` (`aria: 'none'` + `.srOnly` full `<h1>`) drives distinct line personalities (`Building Digital` word perspective rise, `Experiences That` tracking-tightened word mask, `Feel Effortless.` 3D character wave + animated calligraphic SVG underline path), plus subtle opposing pointer parallax across typography depth planes (`--typo-x/y`).
  - **Stage 4 (Interface Assembly):** Staggered settle of identity eyebrow, availability badge, description, CTAs, proof stats, and bottom `HeroShowcaseSwitcher` dock (fixed `role="tabpanel"` wrapper inside [`HeroShowcaseSwitcher.tsx`](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/components/sections/HeroShowcaseSwitcher.tsx)).
  - Separate `gsap.matchMedia()` compositions for Desktop (`>=961px`), Tablet (`641px–960px`), Mobile (`<=640px`), and instant static legibility under `prefers-reduced-motion: reduce`.
- **Verification Passed After Final Edit:** `npx next typegen`, `npx tsc --noEmit` (`0`), `npm run lint` (`0` errors, `5` pre-existing `scripts/` warnings), `npm run build` (`39/39` routes); Chrome `127.0.0.1:3099` (`1440×900`, `1280×800`, `1024×768`, `768×1024`, `390×844` Dark & Light, `overflowX: false`, pointer tilt/parallax active, `reduced-motion` `hiddenAtRest: 0`); Lighthouse Desktop & Mobile (`100` Accessibility, `100` Best Practices, `100` SEO, `100` Agentic Browsing — `62/62` passed); `0` console errors or warnings. Local production server stopped cleanly.
- **Exact Next Step:** Visually review the frozen Hero + finalized Phase 7.3 full-page choreography & 9-project showcase across breakpoints, and commit on `phase-2a-core-experience` when ready.

---

## Phase 7.3 Finalization — Frozen Hero, JS-Safe Motion & Complete 9-Project Verification (`2026-12-06`)

- **Frozen Hero Intact (`SHA-256` Verified Unchanged):** `Hero.tsx`, `Hero.module.css`, `HeroChoreography.tsx`, `HeroStageTilt.tsx`, and `HeroShowcaseSwitcher.tsx` had `0` modifications (`gsap@3.15.1` + `SplitText` configuration preserved).
- **Hardened Motion & Key Integrity:**
  - Updated [`useScrollReveal.ts`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/hooks/useScrollReveal.ts), [`ScrollReveal.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/motion/ScrollReveal.tsx), and [`globals.css`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/app/globals.css) so `[data-motion]` defaults to `opacity: 1` when JS fails or is disabled, arming `[data-motion-ready="true"]` strictly inside `useLayoutEffect` for offscreen sections when reduced-motion is off, and tuned transition pacing (`0.48s–0.65s`).
  - Added stable `id: record.id` keys across [`curation.ts`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/lib/cms/curation.ts), [`ProjectShowcase.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/sections/ProjectShowcase.tsx), and [`ProjectArchiveCatalog.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/sections/ProjectArchiveCatalog.tsx), plus scoped `gsap.fromTo` stagger inside `ProjectArchiveCatalog` on category tab filter switches.
- **Verification Passed After Final Edit:** `npx next typegen`, `npx tsc --noEmit` (`0`), `npm run lint` (`0` errors, `5` pre-existing `scripts/` warnings), `npm run build` (`39/39` routes, shared GSAP chunk `113.98 KB raw / 39.45 KB gzipped`); Chrome `127.0.0.1:3099` `7×2` screenshot matrix (`scratch/phase7-3-final/vp-*.png`, `14/14` `overflowX: false`), `ssrHasAll9ProjectLinks: true`, `32/32` scroll reveals `opacity: 1` (`unrevealedCount: 0`), `reducedUnrevealed: 0`, `brokenImgs: 0`, local `LCP: 282 ms` / `CLS: 0.00`, Lighthouse Desktop & Mobile (`100` Accessibility / `100` Best Practices / `100` SEO / `100` Agentic Browsing — `62/62` passed), `0` console errors. Temporary server closed cleanly; documented in [`docs/portfolio-rebuild/PHASE_7_3_IMPLEMENTATION_REPORT.md`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/docs/portfolio-rebuild/PHASE_7_3_IMPLEMENTATION_REPORT.md).


---

## Post-Checkpoint Iteration — Hero Cleanup, Metric Cards, CV Update, Dashboard Auth UX & Stronger Scroll Choreography (`2026-12-06`)

- **Hero Showcase Removal & Proof Metric Redesign (`Hero.tsx`, `Hero.module.css`, `HeroChoreography.tsx`):**
  - Removed `<HeroShowcaseSwitcher />` dock (`HeroShowcaseSwitcher.tsx` removed cleanly) and centered `.visualColumn` vertically alongside the editorial Hero column.
  - Upgraded `.proofs` into 3 structured architectural cards (`01–03`, accent top hairline, `tabular-nums`, Light/Dark polarity parity, responsive `360px+` 3-column fit) with GSAP numeric roll-up counters in `HeroChoreography`.
- **New 2026 CV Asset & Copy Alignment (`public/Files/EBRAHIM_ABDELMONEM_CV.pdf`, `EngineeringApproach.tsx`, `Experience.tsx`, `fallback.ts`):**
  - Replaced `public/Files/EBRAHIM_ABDELMONEM_CV.pdf` with the updated 2026 CV (`448,082` bytes) and updated static graduation references (`2022 - 2026 (Graduated)`). Production Supabase DB untouched (`experiences` table retains its stored row until updated via `/dashboard/experience`).
- **Dashboard Auth Blocker Diagnosed & Login UX Hardened (`src/app/dashboard/login/page.tsx`):**
  - Root cause verified on disk: `.env.local` defines `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, but omits `ADMIN_EMAIL` (and leaves `SUPABASE_SERVICE_ROLE_KEY` empty), causing `src/proxy.ts` and `auth-guard.ts` to reject authenticated non-admin accounts with `?error=unauthorized_account`.
  - Refactored `dashboard/login/page.tsx` with `Suspense` + `useSearchParams()`, active-session detection + Sign Out recovery button, pre-navigation verification via `/api/admin/stats` (giving explicit `403`/`401`/`503` guidance instead of silent redirect loops), and full navigation honoring sanitized `?redirect=` paths.
- **Stronger Scroll Animations (`ScrollChoreography.tsx`, `useScrollReveal.ts`, `globals.css`, `PortfolioClient.tsx`):**
  - Retimed `useScrollReveal` (`rootMargin: '0px 0px -48px 0px'`) and expanded `[data-motion]` displacement/curtain transforms (`44–56px` travel, `scale(0.935)`, `clip-path` curtains, `0.78s–1.05s` curves).
  - Added GSAP `ScrollTrigger` continuous document reading progress bar (`trigger: document.body`) and child-element cascades (project highlights/tech pills, archive catalog cards, timeline dots, skill specification pills, and contact cards) wrapped inside `gsap.matchMedia()` with full `prefers-reduced-motion` safety.
- **Verification After Final Edit:** `npx tsc --noEmit` (`0`), `npm run lint` (`0` errors, `5` pre-existing `scripts/` warnings), `npm run build` (`39/39` routes); HTTP verified `/Files/EBRAHIM_ABDELMONEM_CV.pdf` (`200`, `448082 B`) and `/dashboard` (`307` -> `/dashboard/login?redirect=%2Fdashboard`); live Chrome `1440×900` Light/Dark, `390×844` mobile, and `/dashboard/login` verified with `0` console errors, `0` horizontal overflow, `barTransform: matrix(0.9999, 0, 0, 1, 0, 0)`, and `0` stuck-hidden `[data-motion]` elements.
- **Hash-Free URL & Ramz Elshrq Integration (`2026-12-06`):**
  - Removed `#` fragments from every clickable route/CTA/skip link via [`src/lib/navigation/sectionScroll.ts`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/lib/navigation/sectionScroll.ts) + [`src/components/navigation/SectionTriggers.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/navigation/SectionTriggers.tsx) and `hashchange` cleanup in [`ScrollChoreography.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/motion/ScrollChoreography.tsx) (`Navigation.tsx`, `Hero.tsx`, `ProjectShowcase.tsx`, `CommandPalette.tsx`, `CaseStudyClient.tsx`, `not-found.tsx`, `layout.tsx`, `fallback.ts`, `validation.ts`).
  - Added **Ramz Elshrq — Veterinary & Equestrian Platform** (`ramz-ebrahim.growfet.com`, verified live HTTP 200 screenshot `public/Img/ramz-elshrq.webp`) across `projectsData.ts`, `curation.ts`, `caseStudies.ts`, `imageAssets.ts`, `supabase-public.ts`, `ProjectShowcase`, `Experience`, `Hero` (`10+` projects), and `CommandPalette`.
  - Opened `supabase.com/dashboard` in Chrome; stopped at Supabase authentication wall (`https://supabase.com/dashboard/sign-in?returnTo=%2Forganizations`). Requires user sign-in to sync `ADMIN_EMAIL` / `SUPABASE_SERVICE_ROLE_KEY` and push CMS writes into Supabase Postgres.
  - Final build/verification passed cleanly: `npx tsc --noEmit` (`0`), `npm run lint` (`0` errors), `npm run build` (`40/40` static/SSG routes), live Chrome verification (`hashLinks: []`, `hasHashAfterDirectVisit: false`, `overflowX: false`, `0` console errors).
- **Live Supabase Configuration & Database Synchronization (`2026-12-06`):**
  - Configured `ADMIN_EMAIL` (`himaamer937@gmail.com`) and `SUPABASE_SERVICE_ROLE_KEY` in local `.env.local` (never logged or committed) and granted `app_metadata.role = "admin"` + confirmed email on the `himaamer937@gmail.com` Supabase Auth account so `/dashboard` passes both local and Vercel auth checks.
  - Updated live Supabase tables (`hero_content` without `#` CTA links + `10+` metrics + `/Img/profile.webp`, `about_content`, `projects` upserting `ramz-elshrq`, `experiences` inserting `Growfet — Front-End Developer` `June 2026 - Present` & updating Mansoura University to `Bachelor of Computer Science and Engineering` `2022 - 2026 (Graduated)`, and `site_settings` metadata).
  - Updated [`Experience.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/sections/Experience.tsx) to read the DB `Growfet` entry dynamically for the Commercial Production banner while deduplicating it from Training rows.
  - Final Verification Passed (`tsc: 0`, `eslint: 0 errors`, `next build: 40/40 routes`, live Chrome verified all updated Supabase values, `hashLinks: []`, `overflowX: false`, `/dashboard/login` ready, `0` console errors).
- **Elevated Footer, Premium Brand Icons, Scroll Offset Fix & Live Growtech Hero Asset (`2026-12-06`):**
  - Replaced `public/Img/growtech.webp` with cache-busted [`public/Img/growtech-hero.webp`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/public/Img/growtech-hero.webp) (`1600×758`) captured live from `https://tech.growfet.com/` and updated [`caseStudies.ts`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/lib/cms/caseStudies.ts) + [`imageAssets.ts`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/lib/cms/imageAssets.ts).
  - Created [`BrandIcons.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/ui/BrandIcons.tsx) (`GitHubIcon`, `LinkedInIcon`, `MailDirectIcon`, `CvDownloadIcon`) shared cleanly across [`Footer.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/layout/Footer.tsx), [`Contact.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/sections/Contact.tsx), [`MobileNavigation.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/layout/MobileNavigation.tsx), and [`CommandPalette.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/ui/CommandPalette.tsx).
  - Redesigned [`Footer.tsx`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/layout/Footer.tsx) & [`Footer.module.css`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/components/layout/Footer.module.css) into a 3-column architectural command footer (brand lockup + status chips + CV 2026 CTA, hash-free `SectionNavTrigger` explore list, elevated social channel cards, and pill `BackToTopButton`) and updated [`sectionScroll.ts`](file:///c:/Users/pc/OneDrive/%D8%B3%D8%B7%D8%AD%20%D8%A7%D9%84%D9%85%D9%83%D8%AA%D8%A8/New%20Portfolio/src/lib/navigation/sectionScroll.ts) to use `window.scrollTo` with fixed header offset (`76px`).
  - Verified all Footer links (`GitHub: 200`, `tech.growfet.com: 200`, `EBRAHIM_ABDELMONEM_CV.pdf: 200`, `Selected Work -> 1109px`, `Contact -> 6934px`, cross-route navigation without `#`, Light/Dark visual parity, `overflowX: false`, `0` console errors) and `tsc` / `eslint` / `next build` (`40/40` routes).
