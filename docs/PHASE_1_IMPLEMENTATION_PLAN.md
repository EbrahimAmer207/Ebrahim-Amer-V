# Phase 1 Implementation Plan: Technical Foundation, Stabilization & Portfolio Strategy

**Parent Audit:** [PORTFOLIO_AUDIT.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/PORTFOLIO_AUDIT.md)  
**Target Scope:** Phase 1 — Technical Stabilization, Caching Architecture, Security Hardening, Integrity Fixes & Real-Project Content Strategy (Pre-Redesign)  
**Planning Date:** 2026-11-29  
**Execution Status:** **PLANNING ONLY — Awaiting approval. Zero files modified, zero dependencies changed.**

---

## 1. Phase 1 Objectives & Guardrails

Phase 1 is **not** the visual redesign (which belongs to Phases 2–3). The goal of Phase 1 is to stabilize the technical foundation so that before any new visual identity is built, the application is:

1. **Fast & Properly Cached:** Eliminate the measured **7.4–9.6s SSR TTFB** and **11.35s LCP** by fixing broken Next.js ISR and removing blocking startup delays.
2. **Secure by Default:** Close every fail-open authentication bypass, mass-assignment vulnerability, hardcoded secret, and email/token exposure across the CMS and API routes.
3. **100% Honest & Link-Safe:** Remove all fabricated metrics, synthetic activity graphs, broken 404 PDFs, dead code, and inaccurate/template project entries—both in TypeScript fallbacks and in Supabase (`supabase/seed.sql` + live database).
4. **Positioned Around Verified Real Work:** Establish a clear, truthful showcase strategy for **Growfet**, **Rashet Etr**, and **Growfet Tech** without inventing metrics or capabilities.

---

## 2. Systems & Components to Preserve vs. Refactor/Remove

Do **not** rebuild systems that are already architecturally sound:

### 2.1 Preserve (Keep Intact or Enhance Minimally)
| System / File | Why Preserve |
|---|---|
| **Next.js 16 App Router + Route Structure** (`src/app/page.tsx`, `src/app/projects/[slug]/page.tsx`, `src/app/dashboard/*`) | Clean route hierarchy, proper async `params` handling (`Promise<{ slug: string }>`), and working Turbopack build. |
| **Next.js 16 `src/proxy.ts` Auth Middleware Convention** | Correctly implements the Next.js 16 `proxy()` matcher for `/dashboard/:path*` (needs fail-closed hardening, not a rewrite). |
| **Graceful Fallback Pattern** (`src/lib/supabase/data.ts`) | The dual-mode fallback architecture ensures the site renders even if Supabase is unreachable or unconfigured. Only the underlying client factory (`cookies()` removal) and fallback content need updates. |
| **Supabase PostgreSQL Schema & Hardened RLS** (`supabase/migrations/20261012_init_portfolio_cms.sql`, `20261012_harden_admin_rls.sql`) | Well-structured relational + JSONB schema with `public.is_admin()` (`SECURITY DEFINER`, locked `search_path`, `REVOKE EXECUTE FROM PUBLIC`). |
| **CMS Dashboard Functional Modules** (`src/app/dashboard/*`, `/api/admin/*`) | The 8-module CMS (Projects, Hero, About, Skills, Experience, Media, Settings) is already functional and wired to `revalidatePath`. Harden and clean up warnings rather than rebuilding. |
| **CSS Modules Isolation Strategy** | Component-scoped `*.module.css` without heavy runtime CSS-in-JS libraries is ideal for Next.js performance (once global `!important` overrides in `globals.css` are cleaned up later). |
| **Core Case Study Route Concept** (`/projects/[slug]` + `CaseStudyClient.tsx`) | Problem → Solution → Outcome + Obstacles + Contributions is the right narrative skeleton for technical hiring managers (needs guardrails for empty `demoUrl` and stronger technical artifacts). |
| **Reduced-Motion Baseline** (`@media (prefers-reduced-motion: reduce)` in `globals.css`) | Solid accessibility baseline to keep and expand to JS-driven animations (`Background3D`, `Framer Motion`). |

### 2.2 Remove or Replace in Phase 1
- `src/components/layout/Loader.tsx` & loading gate in `PortfolioClient.tsx` (**Remove** — blocks SSR & adds ~4s to LCP).
- `src/components/ui/LighthouseMeter.tsx` (**Remove** — hardcoded fake `100` scores).
- `src/components/ui/GithubActivity.tsx` (**Remove** — synthetic `Math.sin()` commit matrix).
- `gsap` in `package.json`, `src/components/ui/BrowserFrame.tsx` + `.module.css`, `src/app/page.module.css`, `public/CSS/style.css`, and unused starter SVGs in `public/` (**Remove** — verified dead code).
- Non-commercial template/student projects & broken archive entries in `src/data/projectsData.ts`, `src/components/sections/ProjectShowcase.tsx`, and `supabase/seed.sql` (**Remove/De-publish** — see Section 6).

---

## 3. Supabase SSR & Caching Architecture Investigation

### 3.1 Root Cause of 7.4–9.6s TTFB & Broken ISR
During the audit, `npm run build` produced:
```text
┌ ƒ /
└ ƒ /projects/[slug]
```
Even though both [src/app/page.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/page.tsx#L13) and [src/app/projects/[slug]/page.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/projects/[slug]/page.tsx#L11-L18) declare `export const revalidate = 60;` and `generateStaticParams()`, Next.js forced **both routes to `ƒ (Dynamic)`**.

**Exact Architectural Chain Causing This:**
1. `Home()` and `CaseStudyPage()` call public read functions in `src/lib/supabase/data.ts` (`getPublicProjects()`, `getPublicHeroContent()`, `getPublicAboutContent()`, `getPublicSkills()`, `getPublicAITools()`, `getPublicExperiences()`, `getPublicSiteSettings()`, `getPublicProjectBySlug()`).
2. Every one of those functions calls `createClient()` from [src/lib/supabase/server.ts](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/lib/supabase/server.ts#L10-L12).
3. `createClient()` calls `const cookieStore = await cookies();` from `next/headers`.
4. **Next.js App Router Rule:** Calling `cookies()` during a Server Component render opts the entire route out of Full Route Cache / Static Generation / ISR and forces dynamic per-request server rendering.
5. Consequently, **every single visit to `/` executes 7 live uncached Supabase HTTP queries** over the network before sending the first byte—measured at **7,831 ms** via `Invoke-WebRequest` and **7,402 ms TTFB** in Chrome Performance Trace (**9,610 ms** on `/projects/growfet`).

### 3.2 Secondary Caching & Metadata Defects
1. **Unwired `site_settings` Metadata:** `/dashboard/settings` persists `site_title` and `meta_description` to Supabase (`site_settings` table) and calls `revalidatePath('/')`, **but** [src/app/layout.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/layout.tsx#L22-L34) exports static `metadata` and never reads `getPublicSiteSettings()`. Editing SEO settings in the dashboard currently has zero effect.
2. **Incomplete Cache Invalidation Across Admin Routes:**
   - `src/app/api/admin/projects/[id]/route.ts` (`PATCH` / `DELETE`) revalidates `/` and `/projects/${slug}`, but if `slug` is modified via `PATCH`, the **old slug path** remains stale, and `/sitemap.xml` (once added) is not revalidated.
   - All CMS mutations use `revalidatePath('/')` rather than granular cache tags (`revalidateTag`), and public queries are not wrapped in `unstable_cache` / Next.js `'use cache'` or static ISR with cookie-less clients.
3. **Client Auth Client vs. Public Anon Client Confusion:**
   - `createServerClient` with `cookies()` is **only needed** for authenticated routes (`/api/admin/*`, `/dashboard/*`, and `auth-guard.ts`).
   - Public read queries (`projects` where `is_published = true`, `hero_content`, etc.) rely on anonymous RLS `SELECT` policies (`USING (true)` / `USING (is_published = true)`), so they require **no user cookies**.

### 3.3 Target Supabase & Next.js Caching Architecture
Split `src/lib/supabase/server.ts` cleanly into two clients:
- **`createPublicClient()`**: Uses `createClient` from `@supabase/supabase-js` with `NEXT_PUBLIC_SUPABASE_URL` + publishable/anon key and `{ auth: { persistSession: false, autoRefreshToken: false } }` — **zero `cookies()` calls**.
- **`createAuthServerClient()`** (or keep `createClient()` name for authenticated routes): Uses `@supabase/ssr` + `cookies()` strictly inside `/api/admin/*` and `auth-guard.ts`.
- **Result:** `Home` (`/`) and `CaseStudyPage` (`/projects/[slug]`) immediately compile as **Static / ISR (`revalidate = 60` + `generateStaticParams()`)** while `/api/admin/*` still triggers instant on-demand `revalidatePath()` updates upon CMS edits!

---

## 4. Security Issues Inventory (Dashboard, API Routes & Scripts)

| ID | Severity | Vulnerability & Exact Location | Evidence / Risk |
|---|---|---|---|
| **SEC-01** | **CRITICAL** | **Fail-Open Admin Auth Guard & Proxy** — `src/lib/supabase/auth-guard.ts:19-23`, `src/proxy.ts:21-24` | When `NEXT_PUBLIC_SUPABASE_URL` or anon key is missing/invalid, `requireAdminUser()` returns `{ authorized: true, user: null }` and `proxy.ts` returns `NextResponse.next()`, granting full unauthenticated access to `/dashboard/*` and all 10 `/api/admin/*` endpoints. |
| **SEC-02** | **CRITICAL** | **Hardcoded Revalidation Secret & Committed Credentials Example** — `src/app/api/revalidate/route.ts:8`, `.env.example:6,18` | `REVALIDATION_SECRET` falls back to `'ebrahim-portfolio-cms-revalidate-secret-2026'` in source code and `.env.example` (allowing anyone to trigger cache invalidation if the env var is omitted). `.env.example` also contains the live Supabase URL. |
| **SEC-03** | **HIGH** | **Mass Assignment on `PATCH /api/admin/projects/[id]`** — `src/app/api/admin/projects/[id]/route.ts:98,108` | Raw `req.json()` is spread directly (`{ ...updates, updated_at: ... }`) into `.update()` without schema validation or field allowlisting—allowing modification of `id`, `created_at`, or unexpected fields. |
| **SEC-04** | **HIGH** | **Public Disclosure of Admin Email & Client-Side Auth Bypass Surface** — `src/app/dashboard/login/page.tsx:57,183,252`, `src/proxy.ts:63`, `src/lib/supabase/auth-guard.ts:13` | `login/page.tsx:252` renders `Registered Administrator: himaamer937@gmail.com` publicly on the unauthenticated login page and pre-populates it as placeholder. Line `57` hardcodes the email client-side instead of relying purely on server-verified `app_metadata.role` / server-side env config. |
| **SEC-05** | **MEDIUM** | **SVG Upload XSS Vector & Unchecked Delete** — `src/app/api/admin/media/route.ts:62,155-160` | `allowedTypes` permits `image/svg+xml`, which can execute embedded JavaScript if opened directly on the storage origin. Also, `DELETE` ignores errors from `supabase.storage.remove()` and `supabase.from('media_assets').delete()` and does not validate `storage_path` prefix (`uploads/`). |
| **SEC-06** | **MEDIUM** | **Incorrect HTTP `401` vs `403` & Missing Input Validation Across Admin Routes** — `src/app/api/admin/*/route.ts` | Authenticated non-admin callers receive `401` instead of `403`. `hero`, `about`, `settings`, `skills`, `ai-tools`, `experiences` POST handlers lack URL scheme validation (e.g., `javascript:` URIs in `demo_url`, `cert_url`, `linkedin_url`, `github_url`, `cv_download_url`) and type/length bounds. |
| **SEC-07** | **MEDIUM** | **Overly Permissive `next.config.ts` Remote Image Wildcard** — `next.config.ts:10-13` | `hostname: '**'` allows Next.js `/_next/image` optimization proxy to fetch arbitrary external HTTPS hosts (SSRF / bandwidth abuse surface). Should restrict to `**.supabase.co` (and specific needed hosts). |
| **SEC-08** | **MEDIUM** | **Script Reading Local IDE OAuth Token File** — `scripts/supabase-mcp-client.js:4-17` | Hardcodes `C:/Users/pc/.gemini/antigravity-ide/mcp_oauth_tokens.json` and `PROJECT_ID = 'argaewhbcqwsqdaaynmw'` in version-controlled code. |
| **SEC-09** | **LOW** | **Unauthenticated Third-Party Form Endpoint & Missing Rate Limit** — `src/components/sections/Contact.tsx:56` | Posts directly from browser to `formsubmit.co/ajax/${email}`, exposing owner email and lacking server-side validation/anti-spam throttling. (Can be replaced via Next.js API route in Phase 1 or Phase 5.) |

---

## 5. Complete Inventory: Broken Links, Missing Assets & Incorrect / Fabricated Data

### 5.1 Broken Links & Missing Assets (HTTP Verified)
| Location | Target URL / Asset | Verified HTTP / FS Status | Required Action |
|---|---|---|---|
| `src/components/ui/CommandPalette.tsx:143` | `/Files/Ebrahim_Amer_CV.pdf` | **HTTP 404** (File does not exist) | Point to `/Files/EBRAHIM_ABDELMONEM_CV.pdf` (verified **HTTP 200**) or unify CV filename and reuse from single config/settings source. |
| `src/components/sections/Experience.tsx:23` & `src/lib/supabase/data.ts:156` & `supabase/seed.sql:375` | `/Files/Ebrahim Abdelmonem Ebrahim.pdf` (DEPI Certificate) | **HTTP 404** (Missing from `public/Files/`) | Supply actual certificate PDF/URL or omit `cert_url` until verified asset exists in `public/Files/` or Supabase Storage. |
| `src/components/sections/Experience.tsx:30` & `src/lib/supabase/data.ts:168` & `supabase/seed.sql:387` | `/Files/Ebrahim Abdelmonem Ebrahim Ebrahim.pdf` (NTI Certificate) | **HTTP 404** (Missing from `public/Files/`) | Supply actual certificate PDF/URL or omit `cert_url` until verified asset exists. |
| `src/app/projects/[slug]/CaseStudyClient.tsx:80,240` (`luxe-ecommerce`) | `demoUrl: ""` | Opens current page in new tab (`href=""`) | Guard CTA rendering (`{project.demoUrl && ...}`); remove `luxe-ecommerce` from showcase. |
| `/robots.txt` (missing `src/app/robots.ts`) | `http://localhost:3100/robots.txt` | **HTTP 404** | Add `src/app/robots.ts` (Phase 1 or Phase 5 SEO). |
| `/sitemap.xml` (missing `src/app/sitemap.ts`) | `http://localhost:3100/sitemap.xml` | **HTTP 404** | Add `src/app/sitemap.ts` (Phase 1 or Phase 5 SEO). |

### 5.2 Incorrect Project Information & Mismatched Assets
| Item | File(s) | Exact Discrepancy |
|---|---|---|
| **Nimbus Weather `demoUrl`** | `src/data/projectsData.ts:340`, `supabase/seed.sql:230` | Points to `https://pets-cmsq.vercel.app/` (unrelated app URL). |
| **LUXE E-Commerce Screenshot & Label** | `public/Img/luxe-ecommerce.png`, `projectsData.ts:190-223`, `CaseStudyClient.tsx:95` | Screenshot shows **"ASTER"** branding (*"Fashion built like a premium brand, not a template"*); `demoUrl` and `codeUrl` are empty, causing `CaseStudyClient` to falsely label it *"Commercial Proprietary Codebase"*. |
| **Aetheria Estate Screenshot & URL** | `public/Img/4.png`, `projectsData.ts:229`, `ProjectShowcase.tsx:43` | Screenshot displays **"Make Success for future"** with Lorem Ipsum placeholder text; card chrome fakes `aetheria-estate.vercel.app` while `demoUrl` is `final-project-jzo2jpzib-ebrahim-amer207s-projects.vercel.app/`. |
| **Apex E-commerce Display URL** | `ProjectShowcase.tsx:44`, `projectsData.ts:266` | Card chrome displays `fake-store.vercel.app` while `demoUrl` is `fake-store-sigma-virid.vercel.app`. |
| **Portfolio Domain & Version Drift** | `layout.tsx:30`, `README.md:1,12`, `Loader.tsx:49`, `package.json:2` | `layout.tsx` uses `https://ebrahim-amer.vercel.app/`, `README.md` uses `https://ebrahim-amer-v.vercel.app/` and `"Portfolio V5"`, `Loader.tsx` says `"PORTFOLIO v2"`, `package.json` says `"temp-project"`. |
| **Hero Proof Metric `"9+ Projects Built"`** | `Hero.tsx:59`, `data.ts:30`, `seed.sql` | Based on the inflated 9+ project list (once weak/template projects are removed, update copy to an accurate, defensible metric such as `"3 Production Platforms"` or `"Live Commercial Apps"`). |
| **Mixed Arabic/English Button Text** | `src/components/sections/ProjectShowcase.tsx:250,257-267` | Hardcodes Arabic strings (`عرض المزيد من المشاريع`, `عرض أقل`, Arabic hint text) inside an English-only (`lang="en"`) portfolio, also triggering Lighthouse `label-content-name-mismatch`. |

### 5.3 Fabricated / Unverified Metrics & Widgets Inventory
| Component / Record | Exact Fabricated / Unverified Claims | Phase 1 Action |
|---|---|---|
| `src/components/ui/LighthouseMeter.tsx` | Hardcoded `100` for Performance, Accessibility, Best Practices, SEO (`Production-build audit report for desktop devices`). Real desktop/mobile A11y is `92`, LCP is `11.35s`. | **Remove component** from `About.tsx` (and delete file). |
| `src/components/ui/GithubActivity.tsx` | Synthetic `Math.sin()` commit grid reporting `476 commits in past 4 months` for `@EbrahimAmer207`. | **Remove component** (or replace later with real server-fetched GitHub GraphQL/REST API data). |
| `luxe-ecommerce` (`projectsData.ts`, `seed.sql`) | Claims `95+ Lighthouse`, `100/100 SEO`, `< 25ms Filter latency`, `< 1.5s Load Time`, `0.01 CLS`. | **Remove / Unpublish project**. |
| `aetheria-estate` (`projectsData.ts`, `seed.sql`) | Claims `< 15ms Filter latency`, `42% Asset size reduction`, `100/100 SEO`, `98% Lighthouse Performance`. | **Remove / Unpublish project**. |
| `apex-ecommerce` (`projectsData.ts`, `seed.sql`) | Claims `1.1s Time to Interactive`, `0.00 CLS`, `99/100 Accessibility`. | **Remove / Unpublish project**. |
| `nexus-dashboard` (`projectsData.ts`, `seed.sql`) | Claims `0ms CRUD delay`, `12ms FID`, `24kb CSS Weight`. | **Remove / Unpublish project**. |
| `nimbus-weather` (`projectsData.ts`, `seed.sql`) | Claims `180ms API response`, `15kb Initial size`, `100% Best Practices`, `A+ Performance`. | **Remove / Unpublish project**. |
| `supabase-portfolio` (`projectsData.ts`, `seed.sql`) | Claims `< 8ms Database sync latency`, `< 10ms Command response time`, `24kb CSS bundle size`. | **Remove / Unpublish project**. |

---

## 6. Strategy for Showcasing Real Professional Projects

Rather than padding the portfolio with 9–12 mixed-quality cards, Phase 1 resets the showcase to **3 verified, live commercial React applications** (`Growfet`, `Rashet Etr`, `Growfet Tech`) and cleans the database/fallback data so only real, defensible work is displayed. (In Phase 4, 1–2 open-source Next.js + TypeScript projects with public GitHub source code can be added alongside them.)

### Verified Facts & Positioning Plan (Strictly Grounded in Existing Repo Evidence — Zero Invented Claims)

#### 1. Growfet — EdTech Academy Platform (`https://www.growfet.com/`)
- **Role / Positioning:** Production Front-End Architecture & Migration (`React 19`, `JavaScript ES6+`, `Vite`, `React Router`, `TanStack Query`, `CSS Modules`).
- **Verified Engineering Highlights to Emphasize:**
  - Migration of a legacy website to a modular **React 19 + Vite** feature-based architecture.
  - **Bilingual Arabic/English localization** with bidirectional **RTL/LTR routing** and language-aware navigation.
  - Asynchronous state synchronization and caching with **TanStack Query**.
  - Interactive trainee/graduate showcases, searchable profiles, reusable detail modals, and front-end administrative dashboard interfaces (forms, status controls, image previews).
  - Dynamic SEO metadata and structured data support for localized routes.
- **Phase 1 Content Upgrades (No Design Overhaul Yet):**
  - Fix card/case-study metric pills so they state **verified architectural facts** (e.g., `React 19 + Vite`, `RTL / LTR Bilingual`, `TanStack Query`, `Production Live`) rather than synthetic benchmark numbers.
  - Because `isPrivateCode: true` (proprietary codebase), plan to capture clean multi-view screenshots (`public/Img/` converted to WebP) showing the bilingual landing view, trainee directory/modal, and RTL switch—giving recruiters visual proof of depth.

#### 2. Rashet Etr — Luxury Fragrance E-Commerce (`https://rashet-etr.growfet.com/`)
- **Role / Positioning:** Client-Side Data Persistence & Arabic RTL Storefront Engineering (`React 19`, `Vite`, `SQLite WASM`, `IndexedDB`, `Swiper`, `CSS Modules`).
- **Verified Engineering Highlights to Emphasize:**
  - Migration from legacy Vanilla JavaScript to modular **React 19 + Vite**.
  - **In-browser SQLite WebAssembly (`SQLite WASM`)** paired with **IndexedDB** persistence for local product querying and shopping cart retention across refreshes and network drops.
  - Offline network-status feedback and multi-step checkout flow.
  - **Arabic RTL-first** interface with touch-friendly **Swiper** carousels and localized typography/currency presentation.
- **Phase 1 Content Upgrades:**
  - Highlight `SQLite WASM + IndexedDB` prominently in the summary and case study—this is Ebrahim's strongest technical differentiator for browser-engineering depth.
  - Document the real data-flow architecture (Browser UI → React State → SQLite WASM → IndexedDB) in the case study narrative without inventing benchmark timings.

#### 3. Growfet Tech — Digital Services Platform (`https://tech.growfet.com/`)
- **Role / Positioning:** Type-Safe UI Engineering & Design System Architecture (`React 19`, `TypeScript`, `Vite`, `CSS Modules`, `CSS Design Tokens`, `GA4`).
- **Verified Engineering Highlights to Emphasize:**
  - Built with **React 19 + TypeScript** and custom **CSS Design Tokens** + CSS Modules without relying on third-party UI component frameworks.
  - Power-user keyboard navigation via a **Command Palette**, project showcase modals, and an interactive **Project Cost Estimator**.
  - Integrated **Google Analytics 4**, dynamic SEO metadata, and WhatsApp lead capture.
- **Phase 1 Content Upgrades:**
  - Foreground **TypeScript + Zero-Framework Design Tokens + Interactive Cost Estimator**—this directly maps to the target Front-End Engineer job requirements (`TypeScript`, `UI Engineering`, `Design Systems`).

---

## 7. Detailed Phase 1 Stabilization Tasks

Tasks are grouped strictly by domain: **Performance & Caching**, **Security Hardening**, and **Content, Links & Code Hygiene**.

---

### Track A: Performance & Caching Stabilization (Highest User-Facing Impact)

#### Task P1-PERF-01: Decouple Public Data Fetching from `cookies()` to Restore Next.js ISR
- **Exact Problem:** All public homepage and case-study data fetchers call `createClient()` in `src/lib/supabase/server.ts`, which awaits `cookies()`. This disables Static Generation & ISR (`revalidate = 60` and `generateStaticParams()`), forcing dynamic SSR on every request with 7 concurrent DB queries.
- **Evidence from Audit:** `next build` marks `/` and `/projects/[slug]` as `ƒ (Dynamic)`; measured TTFB is **7,831 ms** (`/`) and **9,610 ms** (`/projects/growfet`); Chrome Performance Trace **TTFB = 7,402 ms**, **LCP = 11,354 ms**.
- **Relevant Files:**
  - `src/lib/supabase/server.ts`
  - `src/lib/supabase/data.ts`
  - `src/app/page.tsx`
  - `src/app/projects/[slug]/page.tsx`
- **Recommended Solution:**
  1. Export a cookie-less `createPublicClient()` (or `createAnonClient()`) in `src/lib/supabase/server.ts` using `createClient` from `@supabase/supabase-js` with `{ auth: { persistSession: false, autoRefreshToken: false } }`.
  2. Switch all `getPublic*()` functions in `src/lib/supabase/data.ts` to use `createPublicClient()` (keeping `cookies()`-based `createClient()` strictly for `/api/admin/*` and `auth-guard.ts`).
  3. Add a short query timeout (`AbortSignal.timeout(3000)`) on public Supabase fetches so if Supabase is ever slow during ISR background revalidation, fallback data serves reliably without hanging builds/requests.
- **Dependencies:** None.
- **Risk Level:** Low (public tables already allow anonymous `SELECT` via RLS policies in `20261012_init_portfolio_cms.sql`).
- **Priority:** **P0 — Critical**.
- **Verification Method:**
  1. Run `npm run build` and verify `/` is marked ISR/Static (not `ƒ (Dynamic)`) and `/projects/[slug]` shows prerendered SSG/ISR routes (`●`).
  2. Measure `Invoke-WebRequest http://localhost:3000/` response time (`TotalMilliseconds` should drop from ~7,800 ms to `< 100 ms`).
  3. Verify `POST /api/admin/*` `revalidatePath('/')` still updates rendered content on the next request.
- **Expected Outcome:** Eliminates ~7.3+ seconds from TTFB and LCP; prevents 10s browser navigation timeouts.

#### Task P1-PERF-02: Remove the Artificial 2-Second Blocking `Loader` Gate
- **Exact Problem:** `PortfolioClient` initializes `loading = true` and hides the entire `<main>` tree, `<Navigation>`, `<Footer>`, and `<Hero>` behind `<Loader>` (`1,600ms + 400ms` timer + `800ms` exit animation), rendering `<h1>0%</h1>` in SSR HTML.
- **Evidence from Audit:** `src/components/layout/PortfolioClient.tsx:42,58-62`, `src/components/layout/Loader.tsx:11-19`; Chrome Performance Trace measured **2,270 ms Load Delay + 1,676 ms Render Delay** on LCP image; DOM snapshot briefly contained two `<h1>` elements (`"100%"` and `"Building Digital..."`).
- **Relevant Files:**
  - `src/components/layout/PortfolioClient.tsx`
  - `src/components/layout/Loader.tsx`
- **Recommended Solution:** Remove the `loading` state gate and `<Loader>` from `PortfolioClient.tsx` so `<Navigation>`, `<main>`, `<Hero>`, all sections, and `<Footer>` render immediately in SSR HTML and hydrate in-place. Delete `src/components/layout/Loader.tsx`.
- **Dependencies:** None (coordinate with `P1-PERF-01`).
- **Risk Level:** Low.
- **Priority:** **P0 — Critical**.
- **Verification Method:**
  1. Inspect raw SSR HTML (`curl http://localhost:3000/`) and confirm `<h1>Building Digital...</h1>` and `<main>` are present in initial HTML.
  2. Re-run Chrome Performance Trace (`performance_start_trace`) and verify Load Delay & Render Delay drop below ~300 ms and total LCP drops below `2,000 ms` (target `< 1,200 ms`).
- **Expected Outcome:** Immediate first paint of Hero content, ~3.5–4.0s LCP reduction, single `<h1>` per page, and full SSR crawlability for search engines.

#### Task P1-PERF-03: Eliminate 60fps React State Re-renders in `Hero` & Reduce Global `Background3D` Overhead
- **Exact Problem:** `Hero` calls `useMousePosition()`, triggering `setState` + `getBoundingClientRect()` on every `mousemove` event (60–120 full `Hero` re-renders/sec). Meanwhile, `Background3D` runs an O(N²) 160-particle canvas loop (`12,720` distance checks + gradient creations/frame) in `RootLayout` across all routes (even `/dashboard`), ignoring `prefers-reduced-motion`, tab visibility, and `devicePixelRatio`.
- **Evidence from Audit:** `src/components/sections/Hero.tsx:31-39`, `src/hooks/useMousePosition.ts`, `src/components/ui/Background3D.tsx`, `src/app/layout.tsx:44`.
- **Relevant Files:**
  - `src/components/sections/Hero.tsx`
  - `src/hooks/useMousePosition.ts`
  - `src/components/ui/Background3D.tsx`
  - `src/app/layout.tsx`
- **Recommended Solution:**
  1. Replace `useMousePosition()` in `Hero.tsx` with a ref-only `onMouseMove` handler throttled via `requestAnimationFrame` (updating `--mouse-x`/`--mouse-y` CSS variables directly on the DOM node without React state, and skipping on `(pointer: coarse)`). Remove unused `useMousePosition.ts` if no other consumers exist.
  2. For Phase 1 stabilization of `Background3D.tsx` (before visual redesign in Phase 3): move `<Background3D />` out of `RootLayout` (so `/dashboard` never runs it), pause `requestAnimationFrame` when `document.hidden` is true or `prefers-reduced-motion: reduce` matches, and avoid calling `createLinearGradient` inside the O(N²) inner edge loop.
- **Dependencies:** None.
- **Risk Level:** Low.
- **Priority:** **P1 — High**.
- **Verification Method:** Record Chrome DevTools Performance trace while moving the cursor over the Hero and switching tabs; verify zero React re-render commits on `mousemove` and 0% canvas CPU when tab is hidden or `prefers-reduced-motion: reduce` is emulated.
- **Expected Outcome:** Eliminates main-thread jank, improves INP, and stops idle battery/GPU drain on `/dashboard`.

#### Task P1-PERF-04: Enable `next/font` Preloading & Wire Dynamic `site_settings` Metadata
- **Exact Problem:** `Geist` and `Geist_Mono` set `preload: false` in `src/app/layout.tsx`, delaying webfont fetch. Simultaneously, `layout.tsx` exports static `metadata` ignoring `site_settings` in Supabase, making `/dashboard/settings` SEO edits dead UI.
- **Evidence from Audit:** `src/app/layout.tsx:8-34`, `src/app/api/admin/settings/route.ts:45-46`.
- **Relevant Files:**
  - `src/app/layout.tsx`
  - `src/lib/supabase/data.ts`
- **Recommended Solution:**
  1. Remove `preload: false` (default `true`) on `Geist` and `Geist_Mono` in `src/app/layout.tsx`.
  2. Convert static `export const metadata` to `export async function generateMetadata()` reading `getPublicSiteSettings()` (using cookie-less `P1-PERF-01` client so ISR stays intact!), and add `metadataBase` + canonical URL alignment.
- **Dependencies:** `P1-PERF-01` (must be cookie-less first so `RootLayout` doesn't force dynamic rendering!).
- **Risk Level:** Low.
- **Priority:** **P1 — High**.
- **Verification Method:** Check rendered `<head>` for font `<link rel="preload">` tags and confirm updating `site_title` in `/dashboard/settings` updates `<title>` on `/`.
- **Expected Outcome:** Faster font paint and working CMS SEO metadata.

#### Task P1-PERF-05: Fix `CaseStudyClient` Image Preload & `next.config.ts` Image Host Hardening
- **Exact Problem:** `next.config.ts` allows `hostname: '**'` for remote images, and `public/Img/` holds ~11.2 MB of unoptimized PNGs (`1.png` 2.4 MB, `2.png` 2.8 MB, `pato.png` 1.36 MB).
- **Evidence from Audit:** `next.config.ts:10-14`, `Get-ChildItem public\Img` file size output.
- **Relevant Files:**
  - `next.config.ts`
  - `public/Img/*` (unused PNG cleanup in `P1-CONT-02`)
- **Recommended Solution:** Remove the wildcard `{ protocol: 'https', hostname: '**' }` entry in `next.config.ts` (keep `**.supabase.co`), and configure `formats: ['image/avif', 'image/webp']` in `nextConfig.images`.
- **Dependencies:** `P1-CONT-02` (ensure no remaining projects rely on non-Supabase external image URLs).
- **Risk Level:** Low.
- **Priority:** **P2 — Medium**.
- **Verification Method:** `npm run build` and verify `/_next/image` serves `image/webp` or `image/avif` for local `/Img/*` assets with zero broken images.
- **Expected Outcome:** Eliminates SSRF image-proxy surface and ensures modern image compression.

---

### Track B: Security Hardening (Admin Dashboard, API Routes & Scripts)

#### Task P1-SEC-01: Enforce Fail-Closed Authentication in `auth-guard.ts`, `proxy.ts`, and `login/page.tsx`
- **Exact Problem:** Both `requireAdminUser()` and `proxy()` return authorized/next when Supabase env vars are missing, exposing `/dashboard/*` and `/api/admin/*` without auth. Additionally, `login/page.tsx` publicly prints `Registered Administrator: himaamer937@gmail.com` and hardcodes the email client-side.
- **Evidence from Audit:** `src/lib/supabase/auth-guard.ts:13,19-23`, `src/proxy.ts:21-24,63`, `src/app/dashboard/login/page.tsx:57,183,252`.
- **Relevant Files:**
  - `src/lib/supabase/auth-guard.ts`
  - `src/proxy.ts`
  - `src/app/dashboard/login/page.tsx`
  - `src/app/api/admin/*/route.ts`
- **Recommended Solution:**
  1. In `auth-guard.ts` and `proxy.ts`: fail **closed** (`401` / redirect to `/dashboard/login?error=config_missing`) whenever Supabase server env vars are unconfigured—unless explicitly opted into local dev preview (`process.env.NODE_ENV === 'development' && process.env.ALLOW_LOCAL_CMS_PREVIEW === 'true'`).
  2. Remove hardcoded `'himaamer937@gmail.com'` fallback in `auth-guard.ts` and `proxy.ts` (require `app_metadata.role === 'admin'` OR explicit `process.env.ADMIN_EMAIL` env var).
  3. Return HTTP `401` for unauthenticated requests and HTTP `403` for authenticated non-admin requests (propagate `status: 401 | 403` from `requireAdminUser()` across all `/api/admin/*` routes).
  4. In `dashboard/login/page.tsx`: remove the `Registered Administrator` info box (line 240-253), change placeholder to generic `admin@example.com`, and verify admin authorization via a server endpoint or `app_metadata?.role === 'admin'` instead of a hardcoded client email string.
- **Dependencies:** Ensure `ADMIN_EMAIL` (or `app_metadata.role = 'admin'`) is set in `.env.local` and Vercel env settings before deploying.
- **Risk Level:** Medium (will block dashboard access if `ADMIN_EMAIL` / `app_metadata.role` is not set—must document env requirement).
- **Priority:** **P0 — Critical**.
- **Verification Method:**
  1. Unset Supabase env vars temporarily in a test run → verify `GET /api/admin/projects` returns `401` and `/dashboard` redirects/blocks.
  2. Authenticate as a non-admin test user → verify `/api/admin/projects` returns `403`.
  3. Inspect `/dashboard/login` rendered HTML and confirm admin email does not appear anywhere in the DOM or client JS bundle.
- **Expected Outcome:** Zero unauthenticated admin bypasses and zero admin email leakage.

#### Task P1-SEC-02: Remove Hardcoded Revalidation Secret & Clean `.env.example` / `scripts/`
- **Exact Problem:** `src/app/api/revalidate/route.ts:8` falls back to `'ebrahim-portfolio-cms-revalidate-secret-2026'`, which is committed in `.env.example:18`. Additionally, `scripts/supabase-mcp-client.js` reads an absolute user-local IDE OAuth token path and hardcodes `PROJECT_ID`.
- **Evidence from Audit:** `src/app/api/revalidate/route.ts:8`, `.env.example:6,18`, `scripts/supabase-mcp-client.js:4-17`.
- **Relevant Files:**
  - `src/app/api/revalidate/route.ts`
  - `.env.example`
  - `scripts/supabase-mcp-client.js`
- **Recommended Solution:**
  1. In `src/app/api/revalidate/route.ts`: require `process.env.REVALIDATION_SECRET` (return `500` if unconfigured) and use constant-time comparison (`crypto.timingSafeEqual`). Validate `path` starts with `/` and matches an allowlisted prefix (`/` or `/projects/`).
  2. Sanitize `.env.example` with placeholder values (`https://your-project-id.supabase.co`, `your-random-32-char-secret`) and add `ADMIN_EMAIL=`.
  3. Update `scripts/supabase-mcp-client.js` to read `SUPABASE_ACCESS_TOKEN` and `SUPABASE_PROJECT_ID` from environment variables instead of a hardcoded local filesystem path.
- **Dependencies:** Rotate `REVALIDATION_SECRET` in `.env.local` and Vercel.
- **Risk Level:** Low.
- **Priority:** **P0 — Critical**.
- **Verification Method:** Call `POST /api/revalidate` with the old hardcoded secret → verify `401`; call with env secret and invalid path (`http://evil.com`) → verify `400`.
- **Expected Outcome:** Eliminates predictable cache-invalidation secret and local credential path coupling.

#### Task P1-SEC-03: Fix Mass Assignment in `PATCH /api/admin/projects/[id]` & Harden All Admin API Input Validation
- **Exact Problem:** `PATCH /api/admin/projects/[id]` spreads raw `req.json()` directly into `.update()`, allowing arbitrary column updates. Other admin POST routes do not sanitize URL protocols (`javascript:` / `data:` XSS in `demo_url`, `cert_url`, `linkedin_url`, `cv_download_url`), and `media/route.ts` allows `image/svg+xml` uploads.
- **Evidence from Audit:** `src/app/api/admin/projects/[id]/route.ts:98,108`, `src/app/api/admin/media/route.ts:62,155-160`, `src/app/api/admin/*/route.ts`.
- **Relevant Files:**
  - `src/app/api/admin/projects/[id]/route.ts`
  - `src/app/api/admin/projects/route.ts`
  - `src/app/api/admin/media/route.ts`
  - `src/app/api/admin/hero/route.ts`
  - `src/app/api/admin/experiences/route.ts`
  - `src/app/api/admin/settings/route.ts`
  - New helper: `src/lib/validation/admin-schemas.ts` (zero extra deps—pure TypeScript validators)
- **Recommended Solution:**
  1. Create a lightweight validation/sanitization module (`sanitizeSafeUrl()` allowing only `https://`, `http://`, or relative `/...` paths; rejecting `javascript:`/`data:`) and explicit field allowlists for every `POST`/`PATCH` payload (especially `PATCH /api/admin/projects/[id]`).
  2. When updating a project slug, fetch the old slug first and call `revalidatePath` on both old and new `/projects/[slug]` paths.
  3. Remove `image/svg+xml` from `allowedTypes` in `src/app/api/admin/media/route.ts` (keep `jpeg`, `png`, `webp`, `pdf`), enforce `storage_path.startsWith('uploads/')` before `storage.remove()`, and check errors on both storage and DB deletion.
- **Dependencies:** None.
- **Risk Level:** Low.
- **Priority:** **P1 — High**.
- **Verification Method:** Send `PATCH /api/admin/projects/[id]` with `{ "id": "hacked", "demo_url": "javascript:alert(1)" }` → verify `id` is ignored/rejected and invalid URL returns `400`. Upload `.svg` to `/api/admin/media` → verify `400`.
- **Expected Outcome:** Eliminates mass assignment, stored XSS via SVG/URL injection, and stale slug caches.

---

### Track C: Content Integrity, Broken Links, Dead Code & Positioning Cleanup

#### Task P1-CONT-01: Fix All Broken 404 PDF Links & Empty `demoUrl` Handling
- **Exact Problem:**
  - `CommandPalette.tsx:143` points to `/Files/Ebrahim_Amer_CV.pdf` (**404**).
  - `Experience.tsx:23,30`, `data.ts:156,168`, and `seed.sql:375,387` point to two nonexistent certificate PDFs (**404**).
  - `CaseStudyClient.tsx:80,240` renders `<a href={project.demoUrl}>` even when `demoUrl` is empty (`""`).
- **Evidence from Audit:** Verified HTTP 404 checks on `http://localhost:3100`; `public/Files/` directory listing contains only `EBRAHIM_ABDELMONEM_CV.pdf`.
- **Relevant Files:**
  - `src/components/ui/CommandPalette.tsx`
  - `src/components/sections/Experience.tsx`
  - `src/lib/supabase/data.ts`
  - `src/app/projects/[slug]/CaseStudyClient.tsx`
  - `supabase/seed.sql` (+ live DB update script/SQL)
- **Recommended Solution:**
  1. Update `CommandPalette.tsx` CV path to `/Files/EBRAHIM_ABDELMONEM_CV.pdf` (or pass `settings` / `hero.cv_download_url` into `CommandPalette` so Hero and Command Palette share a single source of truth).
  2. Remove broken `cert_url` strings (`/Files/Ebrahim Abdelmonem Ebrahim*.pdf`) from `Experience.tsx`, `data.ts`, and `seed.sql` (set to `''` until the user supplies the real verified PDF files in `public/Files/`).
  3. In `CaseStudyClient.tsx`, conditionally render the `"Launch Live Platform"` and bottom `"Visit Live Site"` buttons only when `Boolean(project.demoUrl)`, and distinguish `project.isPrivateCode` from missing `codeUrl`.
- **Dependencies:** User confirmation if real DEPI/NTI certificate PDFs should be added to `public/Files/` or kept omitted.
- **Risk Level:** Low.
- **Priority:** **P0 — Critical**.
- **Verification Method:** Click every CV and Experience link in the rendered DOM and Command Palette; verify zero HTTP 404 responses in network panel and link checker.
- **Expected Outcome:** Zero dead 404 links across the entire site.

#### Task P1-CONT-02: Remove Fabricated Widgets, Fake Metrics, Weak Projects & Diluted Positioning
- **Exact Problem:**
  - `LighthouseMeter.tsx` and `GithubActivity.tsx` display fabricated scores/commits.
  - 6 projects in `projectsData.ts` + `seed.sql` (`luxe-ecommerce`, `aetheria-estate`, `apex-ecommerce`, `nexus-dashboard`, `nimbus-weather`, `supabase-portfolio`) and 3 archive cards in `ProjectShowcase.tsx` (`Pato`, `Doctor`, `57357`) contain unverified metrics, Lorem Ipsum (`4.png`), mismatched branding (`ASTER`), wrong URL (`pets-cmsq.vercel.app`), or beginner HTML/Bootstrap exercises.
  - `InteractiveSkills.tsx`, `Experience.tsx`, `data.ts`, and `seed.sql` dilute Front-End positioning with `Laravel`, `PHP`, `MySQL`, `jQuery`, `Laravel Backend Diploma`, and 5 large `ChatGPT`/`Prompt Engineering` AI cards.
  - `ProjectShowcase.tsx` contains mixed Arabic button text on an English site (causing Lighthouse `label-content-name-mismatch`).
- **Evidence from Audit:** Audit Sections 4, 5, 8; `desktop_more_projects.png`; `desktop_about.png`; Lighthouse report.
- **Relevant Files:**
  - `src/components/ui/LighthouseMeter.tsx` & `.module.css` (Delete)
  - `src/components/ui/GithubActivity.tsx` & `.module.css` (Delete)
  - `src/components/sections/About.tsx` (Update right column / layout until Phase 3 redesign)
  - `src/data/projectsData.ts`
  - `src/components/sections/ProjectShowcase.tsx`
  - `src/components/sections/InteractiveSkills.tsx`
  - `src/components/sections/Experience.tsx`
  - `src/lib/supabase/data.ts`
  - `supabase/seed.sql` (+ live DB sync migration/cleanup)
  - `public/Img/` (remove `1.png`, `2.png`, `4.png`, `fake.png`, `we.png`, `Dash.png`, `luxe-ecommerce.png`, `pato.png`, `port.png`—totaling ~9.2 MB)
- **Recommended Solution:**
  1. Remove `LighthouseMeter` and `GithubActivity` from `About.tsx` and delete their files.
  2. Clean `projectsData.ts`, `ProjectShowcase.tsx`, and `supabase/seed.sql` to retain **only** the 3 verified production platforms (`growfet`, `rashet-etr`, `growfet-tech`) with honest, non-fabricated metric badges, and remove the 3 static Bootstrap archive cards + mixed Arabic toggle button. (Keep `ProjectShowcase` structured cleanly to accept 1–2 future open-source Next.js + TS projects in Phase 4.)
  3. Update `Hero` default `proof_metrics` (`"9+ Projects Built"` → `"3 Production Apps"` or verified count) and align `domain` metadata (`ebrahim-amer.vercel.app` vs `ebrahim-amer-v.vercel.app`—confirm canonical URL with user).
  4. Trim `fallbackSkills`, `InteractiveSkills.tsx`, `fallbackExperiences`, and `Experience.tsx` to emphasize **React 19, Next.js, TypeScript, Modern JS, CSS Architecture, TanStack Query, Redux Toolkit, SQLite WASM / IndexedDB, REST APIs, Git**—removing `Laravel Backend Diploma`, `Laravel`, `PHP`, `jQuery`, and the 5-card `AI Tools` subsection.
  5. Author a one-time Supabase cleanup SQL migration (or run via admin API) so the live PostgreSQL tables match the cleaned dataset instead of serving stale seeded rows!
- **Dependencies:** User approval of canonical URL and confirmation on live Supabase DB cleanup.
- **Risk Level:** Medium (changes visible content in live Supabase DB if applied there—must back up/export DB rows or keep `seed.sql` reversible).
- **Priority:** **P0 — Critical**.
- **Verification Method:** Inspect `/` and `/projects/growfet`, `/projects/rashet-etr`, `/projects/growfet-tech` in live browser; confirm zero fake metrics, zero `Laravel`/`ChatGPT` cards, zero Lorem Ipsum, and Lighthouse `label-content-name-mismatch` resolved.
- **Expected Outcome:** Sharp, credible React/Next.js/TypeScript positioning anchored on real production work, plus ~9.2 MB of dead screenshots removed.

#### Task P1-CONT-03: Remove Dead Dependencies, Unused Files & Code Hygiene Bugs
- **Exact Problem:** `gsap` (`^3.15.0`) is unused; `BrowserFrame.tsx`/`.module.css`, `src/app/page.module.css`, `public/CSS/style.css` (77.6 KB), and 5 Next starter SVGs in `public/` are dead code; `PageTransition.tsx` mutates state during render; `Expertise.tsx` and `Experience.tsx` lack `'use client'`; `package.json` is named `"temp-project"`; `eslint` has 47 warnings with weakened rules; `dashboard/layout.tsx:116` hides the mobile sidebar button inline.
- **Evidence from Audit:** `Select-String` dead-code scan, `npm run lint` (47 warnings), `eslint.config.mjs`, `src/app/dashboard/layout.tsx:116`, `src/components/layout/PageTransition.tsx:13-16`.
- **Relevant Files:**
  - `package.json`
  - `eslint.config.mjs`
  - `src/components/layout/PageTransition.tsx`
  - `src/components/sections/Expertise.tsx`
  - `src/components/sections/Experience.tsx`
  - `src/app/dashboard/layout.tsx`
  - Dead files to delete: `src/components/ui/BrowserFrame.tsx`, `src/components/ui/BrowserFrame.module.css`, `src/app/page.module.css`, `public/CSS/style.css`, `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`
- **Recommended Solution:**
  1. Remove unused `gsap` from `package.json` (in Phase 1 execution, regenerate lockfile via `npm uninstall gsap` only after approval).
  2. Delete verified dead CSS/SVG/component files.
  3. Rename `"name"` in `package.json` from `"temp-project"` to `"ebrahim-amer-portfolio"`.
  4. Fix `PageTransition.tsx` using `useEffect` + `useRef` (instead of render-time `setState`) or CSS route transition, add `'use client'` to `Expertise.tsx`/`Experience.tsx` (or convert them to Server Components without `useScrollReveal` once `.reveal` is addressed in Phase 2/3), remove `style={{ display: 'none' }}` in `dashboard/layout.tsx:116` (control visibility via `dashboard.module.css` media query under `900px`), and fix all 47 ESLint unused-var/`any` warnings so `no-unused-vars` and `no-explicit-any` can be restored to `"error"`.
- **Dependencies:** User approval for `npm uninstall gsap` (lockfile update).
- **Risk Level:** Low.
- **Priority:** **P1 — High**.
- **Verification Method:** `npm run lint` (0 errors, 0 warnings), `npx tsc --noEmit` (0 errors), `npm run build` (clean build), and test `/dashboard` at `390px` width to confirm sidebar toggle works.
- **Expected Outcome:** Clean, maintainable, warning-free codebase ready for Phase 2 Design System & Phase 3 Visual Redesign.

#### Task P1-CONT-04: Fix Immediate Technical SEO Gaps (`robots.ts`, `sitemap.ts`, Canonical URLs)
- **Exact Problem:** `/robots.txt` and `/sitemap.xml` return 404; `layout.tsx` has no `metadataBase` or canonical link, and `CaseStudyPage` hardcodes `https://ebrahim-amer.vercel.app`.
- **Evidence from Audit:** HTTP `404` checks on `/robots.txt` and `/sitemap.xml`; `src/app/layout.tsx:22-34`, `src/app/projects/[slug]/page.tsx:37`.
- **Relevant Files:**
  - `src/app/robots.ts` (New)
  - `src/app/sitemap.ts` (New)
  - `src/app/layout.tsx`
  - `src/app/projects/[slug]/page.tsx`
- **Recommended Solution:**
  1. Define a central `SITE_URL` constant (`process.env.NEXT_PUBLIC_SITE_URL || 'https://ebrahim-amer.vercel.app'`).
  2. Create `src/app/robots.ts` allowing `/` and disallowing `/dashboard/` and `/api/`.
  3. Create `src/app/sitemap.ts` using `getPublicProjects()` (`createPublicClient()`) to list `/` and all published `/projects/[slug]` routes.
  4. Add `metadataBase: new URL(SITE_URL)` and `alternates: { canonical: ... }` to root and case-study metadata.
- **Dependencies:** `P1-PERF-01` (cookie-less `getPublicProjects()`), `P1-CONT-02` (clean project slugs so weak slugs aren't indexed), user confirmation of canonical domain.
- **Risk Level:** Low.
- **Priority:** **P1 — High**.
- **Verification Method:** Request `GET /robots.txt` and `GET /sitemap.xml` → verify HTTP `200`, valid directives (excluding `/dashboard`), and only the 3 clean project URLs listed.
- **Expected Outcome:** Valid search-engine crawl directives and clean URL indexing.

---

## 8. Phase 1 Execution Order & Verification Gate

```text
Step 1 (Security & Config):   P1-SEC-01 ──▶ P1-SEC-02 ──▶ P1-SEC-03
Step 2 (SSR & LCP Core):      P1-PERF-01 ──▶ P1-PERF-02 ──▶ P1-PERF-04
Step 3 (Content & Links):     P1-CONT-01 ──▶ P1-CONT-02 ──▶ P1-CONT-04
Step 4 (Runtime & Hygiene):   P1-PERF-03 ──▶ P1-PERF-05 ──▶ P1-CONT-03
```

### Phase 1 Exit Criteria (Definition of Done Before Phase 2 Begins)
1. **Build & Types:** `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors, 0 warnings), `npm run build` shows `/` and `/projects/[slug]` as **ISR/Static** (NOT `ƒ Dynamic`).
2. **Performance Telemetry:** Re-run `performance_start_trace` on production build (`npm run start`) — verify **TTFB < 200 ms**, **LCP < 2,000 ms** (down from `11,354 ms`), and zero React re-renders on Hero `mousemove`.
3. **Security Checks:** Confirm `/api/admin/*` returns `401` unauthenticated and `403` for non-admin, fails closed without Supabase env vars, `/api/revalidate` rejects old fallback secret, and `/dashboard/login` contains no admin email in DOM/bundle.
4. **Content & Links:** Zero HTTP `404`s on `/robots.txt`, `/sitemap.xml`, CV download, and navigation; zero fabricated meters (`LighthouseMeter`, `GithubActivity`); only verified production builds (`Growfet`, `Rashet Etr`, `Growfet Tech`) showcased.

---

## 9. Decisions Needed From You Before Implementation Starts

1. **Canonical Production URL:** Is the live production domain `https://ebrahim-amer.vercel.app` (as in `layout.tsx`) or `https://ebrahim-amer-v.vercel.app` (as in `README.md`)?
2. **Certificates (DEPI & NTI):** Do you have the actual PDF files for the DEPI and NTI certificates to place in `public/Files/`, or should we remove the `"View Certificate"` links for now?
3. **Live Supabase Database Cleanup:** Once Phase 1 is approved, do you want me to clean/unpublish the legacy projects (`luxe-ecommerce`, `aetheria-estate`, etc.), `ai_tools`, and `Laravel`/`PHP` skills in your live Supabase database as well (in addition to `seed.sql` and fallback data)?
4. **`gsap` Removal:** Confirm approval to run `npm uninstall gsap` during Phase 1 cleanup (`P1-CONT-03`).
