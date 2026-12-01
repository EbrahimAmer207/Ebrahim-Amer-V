# Phase 0 Gate Report & Exact Phase 1 Specification

**Date:** `2026-12-01`  
**Phase Status:** **Phase 0 Executed ONLY** — Verified read-only inspection + isolated scratch backup complete. **Phase 1 NOT started; awaiting explicit user approval.**  
**Strict Rule Compliance:** Zero edits to `src/`, `package.json`, `supabase/`, `.env*`, portfolio cards, visibility flags, Supabase data, DNS/domains, or external projects.

---

## 1. Current Baseline State & Measurements (`2026-12-01`)

### 1.1 Git & Codebase State
- **Workspace:** `c:\Users\pc\OneDrive\سطح المكتب\New Portfolio`
- **Git Branch & HEAD:** `main` @ `be35358af1a1b9022799fdc34847510a3974f146` (`refactor: migrate middleware to Next.js 16 proxy convention`)
- **Working Tree Status Before Phase 1:** Only planning artifacts added (`M AGENTS.md`, `?? .agents/`, `?? docs/`). All application files (`src/`, `public/`, `package.json`, `supabase/`) are clean at HEAD.
- **TypeScript (`npx tsc --noEmit`):** Exit `0` (`0` errors).
- **ESLint (`npm run lint`):** Exit `0` (`0` errors, `47` warnings across unused dashboard imports and `any` types in dashboard pages).

### 1.2 Live Runtime Baseline (`PORTFOLIO_AUDIT.md`)
- **LCP (Uncached Production SSR):** `11,354 ms` (driven by `cookies()` breaking ISR -> `7,402–9,610 ms` TTFB + `2,000 ms` `Loader.tsx` block).
- **Public Route Build Modes:** `/` and `/projects/[slug]` both render as `ƒ (Dynamic)` despite `revalidate = 60`.
- **Accessibility Score:** Lighthouse `92/100` (contrast `3.41:1` on footer label, mobile `5×5px` carousel touch targets, stripped `:focus-visible` outlines).
- **Broken Endpoints / 404s:** `/robots.txt` (`404`), `/sitemap.xml` (`404`), `/Files/Ebrahim_Amer_CV.pdf` (`404`; real file is `/Files/EBRAHIM_ABDELMONEM_CV.pdf`), DEPI/NTI certificate links (`404`).
- **Security Gaps:** Fail-open auth in `src/proxy.ts` and `src/lib/supabase/auth-guard.ts` when Supabase env vars are missing; hardcoded `REVALIDATION_SECRET` fallback in `/api/revalidate`; mass-assignment spread in `/api/admin/projects/[id]` `PATCH`; `image/svg+xml` upload allowed in `/api/admin/media`; admin email `himaamer937@gmail.com` hardcoded/exposed in `login/page.tsx`.

---

## 2. Backup Location & Verification Result

- **Backup Directory (Outside Workspace / Outside Git):**
  `C:\Users\pc\.gemini\antigravity\brain\6f5c439d-a522-43c9-acb7-9403e8543da4\scratch\phase0-backup-20261201\`
- **Included Scope:** Complete copy of `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `src/**`, `supabase/**`, `public/Files/**`, plus a full Git bundle (`repo-head-be35358.bundle`). **All `.env*` secret files were intentionally excluded.**
- **Verification Results (`2026-12-01`):**
  - **Files Backed Up:** `91` files verified line-for-line in `MANIFEST_SHA256.csv`
  - **SHA-256 Mismatches:** `0` (`100%` exact hash match)
  - **Git Bundle Verification (`git bundle verify`):** Passed (`be35358af1a1b9022799fdc34847510a3974f146 HEAD`, `refs/heads/main is okay`)

---

## 3. Exact Phase 1 Scope & File-Change List

Phase 1 targets **technical foundation, ISR/TTFB recovery, security hardening, `PortfolioRepository` decoupling, and broken link/asset hygiene**—*without* changing Supabase schemas, deleting project records, or altering the curation freeze unless separately requested.

| Action | File Path | Exact Change | Before → After Behavior |
|---|---|---|---|
| **Create** | `src/lib/cms/types.ts` & `src/lib/cms/repository.ts` | Define typed `PortfolioRepository` contract matching existing entities + fallback contract (`TD-1` Phased Hybrid abstraction). | Direct Supabase calls tightly coupled in UI/routes → Backend-agnostic repository ready for future separate Laravel API adapter. |
| **Create** | `src/lib/cms/adapters/supabase-public.ts` | Create **cookie-less** anon Supabase client (`@supabase/supabase-js` `createClient` without `cookies()` from `next/headers`). | Public SSR calls `cookies()` forcing `ƒ (Dynamic)` `7.4–9.6s` TTFB → True static/ISR caching (`revalidate = 60` / `revalidateTag`) with `< 200ms` cached TTFB. |
| **Modify** | `src/lib/supabase/data.ts` | Route `getPublic*` fetchers through `PortfolioRepository` / cookie-less `supabase-public.ts`; ensure existing exported signatures stay compatible. | Dynamic SSR on `/` & `/projects/[slug]` → Pre-rendered ISR HTML cleanly generated at build/revalidation. |
| **Modify** | `src/app/page.tsx`, `src/app/projects/[slug]/page.tsx` | Use `PortfolioRepository`, fix `openGraph.url` to `NEXT_PUBLIC_SITE_URL` (`fallback: https://ebrahim-amer-v.vercel.app`), keep `generateStaticParams` working cleanly without dynamic opt-out. | Dynamic render + stale `ebrahim-amer.vercel.app` OG metadata → ISR cached routes + canonical domain alignment (`TD-5`). |
| **Modify** | `src/app/layout.tsx` | Set `metadataBase`, `preload: true` on `Geist` & `Geist_Mono`, remove `<Background3D />` global WebGL/canvas mount (`TD-4`), clean OG/site URL via `NEXT_PUBLIC_SITE_URL`, fix stale `ebrahim-amer.vercel.app`. | Heavy O(N²) global canvas + unpreloaded fonts → `0` background canvas CPU loop + preloaded Google Fonts. |
| **Modify** | `src/components/layout/PortfolioClient.tsx` | Remove blocking `Loader.tsx` gate (`!loading && ...` delay) and `CustomCursor.tsx` mount so `<main>` & Hero render immediately in initial HTML. | `2,000ms` splash screen blocking `<main>` + custom cursor hijack → Instant SSR Hero render (`0ms` artificial LCP delay) + native pointer UX. |
| **Modify** | `src/components/sections/Hero.tsx` | Replace `useMousePosition` React state loop with CSS hover/lightweight CSS 3D depth or optional throttled `--mx`/`--my` CSS ref (zero state re-renders on mousemove); align default CV link to `/Files/EBRAHIM_ABDELMONEM_CV.pdf`. | `60fps` React re-render per cursor pixel → Zero React commits on mouse move. |
| **Modify** | `src/components/sections/About.tsx` | Remove `LighthouseMeter` and synthetic `GithubActivity` (`Math.sin` 476 commits); render honest static/factual Engineering Focus layout preserving clean visual structure. | Fabricated `100/100` Lighthouse & fake GitHub commit widgets → Authentic factual engineering summary. |
| **Modify** | `src/components/sections/Experience.tsx` | Remove broken `/Files/Ebrahim Abdelmonem Ebrahim*.pdf` `certUrl` 404 defaults cleanly (`undefined` unless valid file exists) and add `'use client'` directive if keeping `useScrollReveal`. *(Note: also remove/hide public Laravel diploma default if Positioning Phase 1 cleanup is included—confirm below.)* | Client hook call without `'use client'` + broken HTTP 404 cert links → Zero broken cert requests & valid component boundary. |
| **Modify** | `src/components/ui/CommandPalette.tsx` | Fix CV path from `/Files/Ebrahim_Amer_CV.pdf` (`404`) → `/Files/EBRAHIM_ABDELMONEM_CV.pdf`, update `launch-growtech` title (`Growtech`), add focus trap / clean `Escape` & `z-index` layering (`z-index` above `MobileNavigation`). | Dead `404` CV download + focus escaping modal → Valid `HTTP 200` CV download + accessible keyboard navigation. |
| **Modify** | `src/components/layout/Navigation.module.css`, `src/app/globals.css`, `src/components/layout/Footer.module.css`, `src/components/ui/MobileCarousel.tsx` | Restore `:focus-visible` outlines, fix footer muted contrast (`>= 4.5:1`), fix `.pulse-badge` `width: fit-content`, enforce `>= 44×44px` mobile dots/targets, remove `.reveal` permanent `opacity: 0` trap on jump-scroll & CSS `!important` section wildcards. | A11y `92` (contrast/target-size fails + invisible unvisited sections) → Compliant WCAG AA focus, contrast, touch sizes, and visible sections. |
| **Modify** | `src/proxy.ts`, `src/lib/supabase/auth-guard.ts` | **Fail closed** when Supabase env vars are missing (`redirect` / `503` in production rather than returning `authorized: true` or `NextResponse.next()`); differentiate `401` vs `403`; remove hardcoded fallback `himaamer937@gmail.com` literal (`require env ADMIN_EMAIL`). | Missing env vars grant unrestricted admin/API access → Strict fail-closed authentication guard. |
| **Modify** | `src/app/dashboard/login/page.tsx`, `src/app/api/revalidate/route.ts`, `src/app/api/admin/projects/[id]/route.ts`, `src/app/api/admin/media/route.ts`, `src/app/api/admin/**` | Remove preview bypass & hardcoded email from `login/page.tsx`; require `process.env.REVALIDATION_SECRET` (no hardcoded literal fallback); add explicit Zod field allow-list to `projects/[id]` `PATCH` (`403` when authenticated non-admin); remove `image/svg+xml` from `media/route.ts` allowed MIME types; wire `revalidateTag`. | Hardcoded secret fallback, raw JSON `PATCH` spread, SVG upload XSS vector → Strict validated endpoints & zero leaked literals. |
| **Create** | `src/app/robots.ts`, `src/app/sitemap.ts` | Generate valid `/robots.txt` and `/sitemap.xml` dynamically from `PortfolioRepository` + `NEXT_PUBLIC_SITE_URL`. | Both return HTTP `404` → Both return HTTP `200` with canonical URLs. |
| **Deprecate / Remove Dead Files** | `src/components/layout/Loader.tsx`, `src/components/ui/{Background3D,CustomCursor,LighthouseMeter,GithubActivity,BrowserFrame}.*`, `src/app/page.module.css`, `public/CSS/style.css`, unused root SVGs, `gsap` in `package.json` | Clean unused imports/files + update `package.json` `"name"` from `"temp-project"` (`npm uninstall gsap` if dependency cleanup approved for Phase 1). | Dead code & ~100KB unused CSS/package manifest clutter → Lean codebase with `0` dead dependencies. |
| **Note (Untouched by Default Unless Approved)** | `src/data/projectsData.ts` & Supabase `projects` / `skills` visibility | **Preserved unchanged per current rule** unless explicitly authorized to set `is_visible = false` / update Stage 1 defaults during Phase 1 or Phase 4. | Current 9 cards preserved in DB & fallback untouched until explicit visibility approval. |

---

## 4. Baseline Measurements & Phase 1 Regression Test Plan

### 4.1 Baseline vs. Target Metrics
| Metric / Check | Observed Phase 0 Baseline | Phase 1 Verification Target | Verification Method |
|---|---|---|---|
| **TypeScript (`tsc --noEmit`)** | Exit `0` (`0` errors) | Exit `0` (`0` errors, zero `@ts-ignore` added) | CLI run after final edit |
| **ESLint (`npm run lint`)** | `0` errors, `47` warnings | `0` errors (`<= 15` or `0` warnings target) | CLI run after final edit |
| **Next Build (`npm run build`)** | `/` & `/projects/[slug]` marked `ƒ (Dynamic)` | `/` & `/projects/[slug]` marked ISR / Static (`●` / `○`) | Inspect `next build` route table |
| **Production SSR / LCP (`npm run start`)** | TTFB `7,402–9,610 ms`; LCP `11,354 ms` | TTFB `< 500 ms` local (`< 200 ms` edge); LCP `< 2.0 s` | Chrome DevTools trace + `browser-operator` |
| **Auth Security Guard Tests** | Fail-open when env unset; hardcoded secret works | Unauthenticated request -> `401`; non-admin -> `403`; unset `REVALIDATION_SECRET` -> `503`; unset Supabase env -> `503` / login redirect | Automated HTTP checks against `next start` (plus Vitest unit specs) |
| **404 / Asset & A11y Checks** | `/robots.txt`, `/sitemap.xml`, CV, certs `404`; A11y `92` | `0` `404` requests on `/` & `/projects/[slug]`; `/robots.txt` & `/sitemap.xml` `200`; Lighthouse A11y `>= 98` | Chrome network request audit + Lighthouse Desktop & Mobile (`390×844`, `768×1024`) |

### 4.2 Regression Test Suites to Introduce in Phase 1
1. **Unit Tests (Vitest — additive devDependency if approved, or pure Node assertions first):**
   - `PortfolioRepository` fallback parity (`supabase-public` returns valid typed arrays cleanly when env absent without throwing).
   - `auth-guard.ts` fails closed (`authorized: false`) when env vars missing, user null, or non-admin user.
   - `projects/[id]` `PATCH` allow-list strips disallowed properties (`id`, `created_at`, arbitrary keys).
   - `media/route.ts` rejects `image/svg+xml`.
2. **Route & Smoke Verification (`next build` + `next start` + `browser-operator`):**
   - Load `/`, `/projects/growfet`, `/projects/rashet-etr`, `/projects/growfet-tech`, `/dashboard` (verifying redirect to `/dashboard/login`!).
   - Verify `⌘K` Command Palette CV link triggers `/Files/EBRAHIM_ABDELMONEM_CV.pdf` (`HTTP 200`), zero `console.error`, zero `404` network calls, and `overflowX === false` across `390×844`, `768×1024`, `1440×900`.

---

## 5. Confirmed Rollback Instructions

If any Phase 1 change causes an unexpected issue:
1. **Git Rollback (Cleanest):**
   - Before editing Phase 1 code, create branch `phase-1-stabilization` from `be35358af1a1b9022799fdc34847510a3974f146`.
   - Instant rollback at any point: `git checkout main` (zero impact to `main`), or `git reset --hard be35358af1a1b9022799fdc34847510a3974f146` if on a single branch.
2. **Verified File/Bundle Backup Restore (Independent of Working Repo):**
   - Restore source bundle: `git clone "C:\Users\pc\.gemini\antigravity\brain\6f5c439d-a522-43c9-acb7-9403e8543da4\scratch\phase0-backup-20261201\repo-head-be35358.bundle" restore-dir`
   - Or restore any individual file cleanly from `C:\Users\pc\.gemini\antigravity\brain\6f5c439d-a522-43c9-acb7-9403e8543da4\scratch\phase0-backup-20261201\` and verify hash against `MANIFEST_SHA256.csv`.
3. **Database Rollback:** Zero Supabase schema or row modifications occur in Phase 0 or Phase 1 by default, so no DB restore is needed.

---

## 6. Remaining Blockers & Input Needed Before Approving Phase 1

1. **`gsap` Uninstall & `vitest` Test Runner Install Approval:** Phase 1 proposes removing unused `gsap` from `package.json` and adding `vitest` (devDependency) for security/adapter regression tests—confirm whether dependency changes (`npm uninstall gsap`, `npm install -D vitest`) are permitted inside Phase 1.
2. **Project Visibility Timing (`src/data/projectsData.ts` vs. Stage 1 Curation):** Currently you instructed not to hide/modify any portfolio cards yet. Confirm whether Phase 1 should **strictly stay infrastructure/security/performance only** (keeping all 9 cards unchanged until Phase 4 Content Curation), OR also hide the 6 low-signal default entries (`is_visible = false` in public view while preserving data).
3. **DEPI / NTI Certificate Files & Experience Filtering:** `public/Files/` only contains `EBRAHIM_ABDELMONEM_CV.pdf`. Unless you provide real PDF certificates for DEPI/NTI (`certUrl`), Phase 1 will omit those broken `certUrl` 404 links cleanly. Confirm also whether the `Laravel Backend Diploma` entry in `Experience.tsx` fallback should wait for Phase 4 content rewrite or be hidden in Phase 1.
4. **Local Env Requirements During Testing:** After removing fail-open bypasses in `auth-guard.ts` / `proxy.ts` and hardcoded secret in `/api/revalidate`, local `/dashboard` login and `/api/revalidate` tests require real `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `ADMIN_EMAIL`, and `REVALIDATION_SECRET` set in `.env.local` (public pages `/` and `/projects/[slug]` will still render via built-in typed fallbacks even if Supabase env vars are absent).
