# Portfolio Transformation Implementation Roadmap

**Constraint:** This roadmap guides future execution **after** explicit user approval. Follow phases sequentially; do not skip verification gates.

---

## Phase 1: Immediate Stabilization & Content Hygiene *(Current App Safety Net)*
- **Objectives:** Fix critical TTFB/LCP/security/404 defects in the existing repository before introducing Laravel, or execute directly as the baseline cleanup commit.
- **Tasks:**
  - `P1-PERF-01/02/03/04`: Cookie-less public Supabase client (or prepare API abstraction), remove blocking `Loader.tsx`, replace `useMousePosition` re-renders, enable `next/font` preload.
  - `P1-SEC-01/02/03`: Fail-closed `auth-guard.ts` & `proxy.ts`, remove admin email disclosure in `login/page.tsx`, require `REVALIDATION_SECRET`, fix `PATCH` mass assignment & SVG uploads.
  - `P1-CONT-01/02/03/04`: Remove `LighthouseMeter`, `GithubActivity`, 7 weak/template projects, `Laravel` skills/diploma, `gsap`, and dead assets; fix 404 CV/cert links; add `robots.ts` and `sitemap.ts`.
- **Acceptance Criteria:** `npx tsc --noEmit` & `npm run lint` pass with 0 errors/warnings; `next build` produces static/ISR `/` and `/projects/[slug]`; zero HTTP 404s; `LCP < 2.0s`.
- **Rollback Checkpoint:** Tag `pre-phase-1` git commit before starting.

---

## Phase 2: Laravel Backend & Database Foundation
- **Objectives:** Scaffold the decoupled Laravel 11/12 REST API & CMS persistence layer.
- **Tasks:**
  1. Initialize `backend/` Laravel project (PHP 8.3+, PostgreSQL/MySQL, Sanctum).
  2. Author migrations matching `DATABASE_AND_MIGRATION_PLAN.md` (`users`, `site_settings`, `hero_contents`, `about_contents`, `project_categories`, `projects`, `project_media`, `skills`, `experiences`, `media_assets`, `contact_submissions`).
  3. Implement `AdminOnly` middleware, Auth endpoints (`/api/v1/auth/*`), `FormRequest` validators + `SafeUrl` rule, `JsonResource` transformers, `MediaUploadService`, rate limiters, and `TriggerFrontendRevalidation` job.
  4. Write Pest/PHPUnit feature tests covering auth (`401`/`403`), CRUD validation, URL injection rejection, media upload MIME rejection, and contact rate-limiting.
- **Dependencies:** Hosting/DB choice confirmed (`OPEN_DECISIONS_AND_RISKS.md`).
- **Acceptance Criteria:** Full Pest/PHPUnit feature suite passes (`100%` green); `/api/v1/public/bootstrap` responds `< 50ms` cached.

---

## Phase 3: Data Migration & Content Verification
- **Objectives:** Migrate curated, authentic data from Supabase into Laravel cleanly with zero downtime to the live site.
- **Tasks:**
  1. Export full backup of Supabase tables and storage bucket.
  2. Convert kept project screenshots (`Growfet`, `Rashet Etr`, `Growfet Tech`, profile portrait) to optimized WebP assets (`< 150 KB` each).
  3. Run Laravel curated seeder/importer (`3` commercial projects + cleaned `skills` + cleaned `experiences` + `hero`/`about`/`settings`).
  4. Verify foreign keys, media HTTP `200`, and zero fabricated metrics/broken links.
- **Rollback Checkpoint:** Live production remains on existing Supabase-backed deployment until Phase 6 cutover.

---

## Phase 4: Design System & Next.js Frontend Architecture
- **Objectives:** Build the new token system, Light/Dark theme engine, reusable UI primitives, and typed Laravel API client.
- **Tasks:**
  1. Implement `src/styles/tokens.css` + clean `globals.css` (zero `!important` overrides, proper `:focus-visible`, zero-FOUC theme script).
  2. Build UI primitives (`Button`, `ButtonLink`, `Badge`, `Card`, `Input`, `SectionHeader`, `Modal`, `Skeleton`, `EmptyState`, `ErrorAlert`).
  3. Implement `src/lib/api/` typed Laravel client with ISR cache tags (`revalidate = 300`) and HMAC-verified `/api/revalidate` endpoint.
  4. Refactor `/dashboard/*` into modular features using shared `useAdminMutation` / form components and Sanctum BFF auth.
- **Dependencies:** Phase 2 & Phase 3 staging API live.
- **Acceptance Criteria:** Storybook/preview or isolated route verification of all UI primitives in both Light & Dark modes at `390px`, `768px`, `1440px`.

---

## Phase 5: Visual Redesign, Case Studies & Balanced Motion
- **Objectives:** Assemble the new 6-section portfolio experience and enriched real-project case studies.
- **Tasks:**
  1. Build redesigned `Navigation`, `MobileDrawer`, `Hero` (CTAs above fold on mobile), `ProjectsGrid`, `CapabilitiesAndStack`, `ExperienceAndAbout`, `Contact`, and `Footer`.
  2. Upgrade `CommandPalette` (ARIA listbox, focus trap, `z-index` above drawer).
  3. Expand **Growfet**, **Rashet Etr**, and **Growfet Tech** case studies with multi-screen WebP galleries and verified architecture narratives; integrate 1–2 verified open-source Next.js + TypeScript showcase projects if available.
  4. Apply `LazyMotion` + CSS transitions with `<MotionConfig reducedMotion="user">`.
- **Acceptance Criteria:** Visual QA across Light & Dark modes on `390×844`, `768×1024`, `1440×900` with zero clipping, wrapping, or `opacity: 0` traps.

---

## Phase 6: Performance, SEO, Accessibility, QA & Cutover
- **Objectives:** Validate production metrics and execute safe cutover.
- **Tasks:**
  1. Configure `robots.ts`, `sitemap.ts`, `metadataBase`, dynamic OG images, and Schema.org JSON-LD.
  2. Run automated checks: `tsc --noEmit`, `eslint`, `next build`, Vitest/Playwright E2E flows (navigation, theme persistence, `⌘K` palette, contact submission, case study routing, admin CRUD).
  3. Run live Lighthouse (Desktop & Mobile) and Chrome Performance Trace on staging production build—verify `LCP < 1.2–1.8s`, `CLS = 0.00`, `INP < 100ms`, `Accessibility = 100`, `SEO = 100`, `Best Practices = 100`.
  4. Cut over DNS / Vercel environment variables; verify production smoke tests.
- **Rollback Checkpoint:** Instant Vercel deployment rollback + Laravel DB snapshot restore if any anomaly occurs.
