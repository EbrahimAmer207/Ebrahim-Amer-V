# Phased Implementation Roadmap

**Gate Policy:** **DO NOT START ANY PHASE WITHOUT EXPLICIT USER APPROVAL.**  
**Safety Policy:** Preserve all existing database records and local project directories (hide weak cards via `is_visible = false` rather than deleting rows). Verify every phase with typecheck, lint, build, and browser checks before advancing.

---

## Phase 0: Pre-Execution Gate & Baseline Freeze
- **Exact Scope:** Confirm decisions `TD-1` through `TD-7` in [TECHNICAL_DECISIONS.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/TECHNICAL_DECISIONS.md), tag baseline git state, and take a non-destructive read-only backup of Supabase tables + Storage assets.
- **Expected Deliverables:** Signed-off decision matrix (`TD-1` Supabase retain vs. Laravel API host/repo, `TD-3` `/en` vs `/`+`/ar`, `TD-5` canonical domain), git tag `baseline-v5-audit`, exported Supabase seed snapshot.
- **Files / Areas:** `docs/TECHNICAL_DECISIONS.md`, `docs/NOTES.md`, backup archive outside `src/`.
- **Dependencies:** User approval of architectural blueprint + decision selections.
- **Acceptance Criteria:** All 7 decisions answered (`TD-1`–`TD-7`); clean git working tree checkpoint tagged before modifying source files.
- **Testing & Rollback:** Verify backup checksum/readability; rollback is trivial (`git checkout baseline-v5-audit`).

---

## Phase 1: Architecture Foundation, Performance Stabilization & Security Hardening
- **Exact Scope:** Fix the `11.35s` LCP, broken ISR (`cookies()`), fail-open security handlers, and broken public links/SEO basics, and introduce the backend-agnostic `PortfolioRepository` contract (`src/lib/cms/`).
- **Expected Deliverables:**
  - Cookie-less public Supabase adapter (`src/lib/cms/adapters/supabase-public.ts`) restoring true `revalidate` / ISR caching on `/` and `/projects/[slug]`.
  - Blocking `Loader.tsx`, global `<Background3D />`, `CustomCursor.tsx`, unused `gsap`, `LighthouseMeter.tsx`, and fake `GithubActivity.tsx` decommissioned cleanly.
  - Hardened fail-closed `src/proxy.ts` and `src/lib/supabase/auth-guard.ts`, required `REVALIDATION_SECRET` (no hardcoded default), Zod field allow-list in `/api/admin/projects/[id]` `PATCH`, SVG blocked in `/api/admin/media`, removed admin email disclosure from `/dashboard/login`.
  - Fixed CV download link (`/Files/EBRAHIM_ABDELMONEM_CV.pdf`), `src/app/robots.ts`, `src/app/sitemap.ts`, and `package.json` metadata (`name`, `next/font` `preload: true`).
  - Public visibility flags updated (`is_visible = false`) to hide the 6 low-signal cards while preserving DB rows cleanly (`content_strategy` aligned).
- **Likely Files / Areas:** `package.json`, `next.config.ts`, `src/proxy.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/auth-guard.ts`, `src/lib/supabase/data.ts` -> `src/lib/cms/*`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/api/admin/**`, `src/app/api/revalidate/route.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/components/layout/Loader.tsx`, `src/components/ui/{Background3D,CustomCursor,LighthouseMeter,GithubActivity}.tsx`.
- **Dependencies:** Phase 0 sign-off (`TD-1`, `TD-5`, `TD-7`).
- **Acceptance Criteria:** `npx tsc --noEmit` & `npm run lint` (`0` errors), `next build` shows static/ISR routes (`●` / `○`) instead of `ƒ (Dynamic)` for public routes, `LCP < 2.0s`, zero `404` requests on landing page, fail-closed `401`/`403`/`503` behavior verified.
- **Testing & Rollback:** Test auth guards with unset env vars & unauthenticated callers; run Chrome trace on `npm run start`. Rollback via `git revert` or branch isolation (`stabilize-v5`).

---

## Phase 2: Backend & CMS Target Execution *(Per `TD-1` & `TD-2`)*
- **Exact Scope:**
  - *If `TD-1` selects Option B/C (Laravel 11/12 API):* Scaffold `backend/` Laravel 11/12 REST API + Sanctum auth, bilingual PostgreSQL migrations (`hero_contents`, `about_contents`, `projects`, `project_media`, `skills`, `experiences`, `media_assets`, `contact_submissions`, `site_settings`), FormRequest `SafeUrl` validation, `MediaUploadService` (WebP + R2/public disk), `/api/v1/public/bootstrap` cached endpoint (`Cache::rememberForever`), HMAC `/api/revalidate` trigger, BFF Next.js auth proxy (`/api/auth/*`), and non-destructive Supabase-to-Laravel seed/import script.
  - *If `TD-1` selects Option A (Retain Supabase):* Apply non-destructive Postgres migration adding bilingual `_en` / `_ar` (or JSONB) columns and `contact_submissions` table while preserving existing rows.
- **Expected Deliverables:** Working bilingual CMS persistence API + verified media upload pipeline + BFF cookie auth + Pest/PHPUnit feature suite (`if Laravel`) or SQL migration + TypeScript contract tests (`if Supabase`).
- **Likely Files / Areas:** `backend/**` *(if Laravel)*, `supabase/migrations/**` *(if Postgres/Supabase extension)*, `src/lib/cms/adapters/laravel-api.ts`, `src/app/api/auth/**`, `src/app/api/contact/route.ts`, `src/lib/cms/types.ts`.
- **Dependencies:** Phase 1 complete + hosting credentials/environment configured (`TD-2A`/`TD-2B`).
- **Acceptance Criteria:** Auth (`401`/`403`), validation rejection, MIME sanitization, contact rate limiting, and webhook cache invalidation pass automated tests; `/api/v1/public/bootstrap` or Supabase public fetch responds cleanly with fallback safety.
- **Testing & Rollback:** Pest/PHPUnit / Vitest API contract tests; keep `SupabaseDataSource` adapter intact until Phase 7 cutover so adapter fallback via env var restores previous CMS instantly.

---

## Phase 3: Design System, Bilingual RTL/LTR Engine & Core Shell
- **Exact Scope:** Implement "Editorial Systems Craft" tokens, dual-theme parity, bilingual `/en` (`/` root per `TD-3`) and `/ar/*` server routing, preloaded bilingual fonts (`Geist Sans`, `Geist Mono`, `IBM Plex Sans Arabic`), and core shell components.
- **Expected Deliverables:**
  - `src/styles/tokens.css` & clean `src/styles/globals.css` (CSS Logical Properties, zero `!important` section wildcards, accessible `:focus-visible`, Light/Dark palette, zero-FOUC `<head>` script).
  - Server-side `src/app/[locale]/layout.tsx` (or `/layout.tsx` + `/ar/layout.tsx`) setting `<html lang dir>` cleanly with `hreflang` alternates.
  - Core UI primitives (`src/components/ui/{Button,Badge,Card,Input,Modal,Skeleton,EmptyState}`) & shell features (`Navigation`, `MobileDrawer`, `ThemeToggle`, `LocaleSwitcher`, accessible `CommandPalette` at `--z-modal: 80` with focus trap & ARIA listbox, `Footer`).
  - `/dashboard/layout.tsx` mobile sidebar toggle enabled (`<= 1024px`).
- **Likely Files / Areas:** `src/styles/*`, `src/app/layout.tsx`, `src/app/[locale]/**` or `/ar/**`, `src/features/navigation/**`, `src/features/admin/**`, `src/components/ui/**`, `src/lib/i18n/**`.
- **Dependencies:** Phase 1 & Phase 2 schemas finalized (`TD-3` routing decision).
- **Acceptance Criteria:** Zero FOUC on theme load; Light (`#FAF9F7`) & Dark (`#0B0C0F`) contrast passes WCAG AA (`>= 4.5:1`); `390px`, `768px`, and `1440px` show zero horizontal overflow and zero nav/brand collision in both `EN (LTR)` and `AR (RTL)`.
- **Testing & Rollback:** Playwright layout/RTL/theme checks across viewports + keyboard-only `CommandPalette` & focus-ring smoke test; isolate UI rebuild under feature branch until complete.

---

## Phase 4: Core Public Sections, Tier A Case Studies & Contact Flow
- **Exact Scope:** Replace monolithic `PortfolioClient.tsx` with composable Server Components + scoped client islands across the 6 homepage sections and localized case-study pages (`/projects/[slug]`), populated strictly with verified Stage 1 commercial projects (**Growfet**, **Rashet Etr**, **Growtech**), honest Front-End skills, and accurate experience/education (`Clinica` team framing inside DEPI).
- **Expected Deliverables:**
  - `Hero`, `ProjectsGrid` (with category filters, `16/10` WebP cover frames, zero fake traffic lights), `CapabilitiesAndStack`, `ExperienceAndAbout` (zero fake scorecards), `Contact` (rate-limited server action/API + accessible inline feedback), and `CaseStudyView` (`Context -> Architecture -> Challenges -> Outcomes`).
  - Optimized WebP (`< 150 KB`) screenshots of Growfet, Rashet Etr, and Growtech in EN/AR + desktop/mobile.
  - Selective 3D spatial depth (`perspective`/rAF CSS highlight per `TD-4`; lazy desktop-only island if Option B approved).
  - Clean modularized `/dashboard/*` CMS editing supporting bilingual (`EN` / `AR`) content fields.
- **Likely Files / Areas:** `src/features/{hero,projects,case-study,about-experience,contact,admin}/**`, `src/app/[locale]/page.tsx`, `src/app/[locale]/projects/[slug]/page.tsx`, `public/Img/*.webp`.
- **Dependencies:** Phase 3 design system & shell ready.
- **Acceptance Criteria:** Homepage desktop vertical height fits cleanly (`~4,500–5,500 px`), Hero CTAs sit above fold at `390×844`, `0` unverified metrics or placeholder projects visible, all CV/social/demo URLs resolve `HTTP 200` (with Growtech linked to `https://tech.growfet.com/`).
- **Testing & Rollback:** Vitest unit tests for data adapters/validators + visual QA across Light/Dark & EN/AR; existing DB rows preserved so hiding/showing entries requires only single flag flip.

---

## Phase 5: Tier B Demo Preparation & Conditional Project Promotion
- **Exact Scope:** Execute external project readiness tasks *in their own respective repositories* sequentially—never blocking the core portfolio launch—and promote each to public visibility **only after** its hosted demo verifies `HTTP 200` cleanly:
  1. **Business Buddy *(Priority #1)*:** Short-circuit `/store` offline `127.0.0.1:8000` fetch when `NEXT_PUBLIC_API_URL` is unset, deploy `apps/web` to Vercel clearly framed as an Interactive Demo Sandbox, normalize Git author metadata, publish case study in portfolio CMS (`is_visible = true`).
  2. **Ahmed & Akram Atelier *(Option #2)*:** Initialize `.git`, swap `12` external Unsplash URLs for local WebP assets, reconcile `waheedClient`/`sartorialApi` endpoints, deploy Vite demo preview, publish only if clean.
  3. **Dash / `V8-Dashboard` *(Option #3 — Conditional)*:** Strip Bootstrap CSS imports, add read-only demo snapshot fallback in `<ProtectedRoute>`/`useDashboardLive()`, scrub placeholder URLs, deploy & review visual bar before deciding inclusion.
  4. **Ramz Elshrq *(Pending Host)*:** Promote only if `https://ramzelshrq.com/` resolves `HTTP 200` cleanly (or client approves standalone demo deploy).
- **Likely Files / Areas:** Separate external workspaces (`Desktop\Business Buddy`, `Desktop\Ahmed&Akram`, `Desktop\Dash`, `Desktop\Ramz-Elshrq`) + portfolio CMS entries only after verified URLs exist.
- **Dependencies:** Phase 4 complete + explicit user approval per external repo before touching external files.
- **Acceptance Criteria:** Every promoted card has a verified `HTTP 200` live demo URL (`0` fatal console errors, verified EN/AR & mobile layout) and honest contribution framing.
- **Testing & Rollback:** Browser audit (`browser-operator`) per newly deployed demo; un-promoting any card is reversible via `is_published = false` in CMS without data loss.

---

## Phase 6: Performance, SEO, Accessibility & Automated QA Gate
- **Exact Scope:** End-to-end automated & manual production verification across Desktop & Mobile, Light & Dark, EN & AR before live cutover.
- **Expected Deliverables:**
  - Passing **Vitest** unit test suite + **Playwright** E2E suite (locale switch EN↔AR, Light↔Dark toggle persistence, `⌘K` Command Palette keyboard navigation, Project Filter, Contact validation, `/dashboard` auth protection & mobile drawer).
  - Lighthouse production audits (`npm run build && npm run start` / staging deploy): **Performance `>= 95`**, **Accessibility `>= 98`**, **Best Practices `>= 95`**, **SEO `100`**, `LCP < 1.5s`, `CLS <= 0.02`, `TTFB < 200ms`.
  - Validated `sitemap.xml`, `robots.txt`, canonical `metadataBase`, `hreflang` pairs, Open Graph previews, and JSON-LD Schema.org validation.
- **Likely Files / Areas:** `tests/unit/**`, `tests/e2e/**`, `playwright.config.ts`, `vitest.config.ts`, `src/lib/seo/**`, `src/app/{sitemap,robots}.ts`.
- **Dependencies:** Phases 1–4 (and any Tier B items included from Phase 5).
- **Acceptance Criteria:** `0` TS errors (`tsc --noEmit`), `0` ESLint errors/warnings, `100%` Playwright/Vitest pass rate, zero broken links/images/404s, Lighthouse & CWV targets met across desktop and mobile.
- **Testing & Rollback:** Gate failure blocks Phase 7 production cutover until remediated.

---

## Phase 7: Production Deployment, DNS/Canonical Reconciliation & Post-Deploy Smoke Check
- **Exact Scope:** Ship validated production build to chosen canonical domain (`TD-5`), align/redirect legacy `https://ebrahim-amer.vercel.app/` v4 deployment so zero duplicate portfolio versions linger, verify Growtech canonical alignment (`TD-6` inside Growtech repo if authorized), configure production env secrets cleanly, and run final live browser verification.
- **Expected Deliverables:** Live verified production portfolio (`HTTP 200`), webhook revalidation smoke-tested via CMS edit, verified Contact email/submission pipeline, live Chromium inspection report (`desktop + mobile`, `EN + AR`, `Light + Dark`).
- **Dependencies:** Clean Phase 6 pass + domain/hosting credentials active.
- **Acceptance Criteria:** Public canonical URL resolves cleanly (`HTTP 200`), `/robots.txt` & `/sitemap.xml` `200`, `0` console errors, ISR warm response `< 200ms`.
- **Rollback Strategy:** Retain Vercel instant deployment rollback + pre-cutover DB snapshot/backup so production reverts in `< 60 seconds` if any regression appears post-release.
