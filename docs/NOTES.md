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
Review the updated Phase 1 review fixes on branch `phase-1-stabilization`, commit & approve merging to `main` (and set `ADMIN_EMAIL` if using email allow-listing) before starting **Phase 2**.
