# Phase 6 — SEO, Performance, Accessibility, Security & Production Audit

**Audit Mode:** Strictly read-only pre-edit inspection of the live codebase and local production build (`npx next start -p 3099`, server stopped cleanly afterward).  
**Important Measurement Note:** Performance & Lighthouse data below were measured on the **local production build (`127.0.0.1:3099`)**, not Vercel Production field users (CrUX / Real User Monitoring).

---

## 1. SEO Status Summary

Inspected [layout.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/layout.tsx), [page.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/page.tsx), [projects/[slug]/page.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/projects/%5Bslug%5D/page.tsx), [robots.ts](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/robots.ts), [sitemap.ts](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/sitemap.ts), [manifest.ts](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/manifest.ts), [repository.ts](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/lib/cms/repository.ts), [caseStudies.ts](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/lib/cms/caseStudies.ts), and `public/Files/EBRAHIM_ABDELMONEM_CV.pdf`.

| Surface | Live SSR Status | Canonical & Robots | Open Graph / Twitter | JSON-LD |
| --- | --- | --- | --- | --- |
| `/` | `200 OK` | `https://ebrahim-amer-v.vercel.app` (inherited from `layout.tsx`), default index/follow | Present (`og:image` `profile.webp`); **title mismatch** (`Front-End Engineer` vs `og:title` `Front-End Developer`) | Valid (`@graph`: `Person` + `WebSite`), but **`Person.image` hardcoded** & ignores CMS `site_settings` / `hero_content` |
| `/projects/growfet`, `rashet-etr`, `growfet-tech` | `200 OK` | Self-canonical `/projects/[slug]`, `index, follow` | Route-specific title/desc/screenshot (`16:10` / CMS priority) | Valid (`BreadcrumbList` + `CreativeWork` + `sameAs`) |
| 6 Archived `/projects/[slug]` | `200 OK` | Self-canonical, `noindex, follow`, excluded from `sitemap.xml` | Route-specific preview & description | Valid (`BreadcrumbList` + `CreativeWork`) |
| `/dashboard/login` | `200 OK` | **Bug:** Inherits root canonical (`https://ebrahim-amer-v.vercel.app`) & homepage title/default indexability | Inherits `/` OG tags | `0` scripts |
| `/nonexistent-404` | `404` | Inherits root canonical; emits `noindex` | Inherits `/` OG tags | `0` scripts |
| `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/Files/EBRAHIM_ABDELMONEM_CV.pdf` | All `200 OK` | `Allow: /`, `Disallow: /dashboard/`, `/api/`; Sitemap lists `/` + 3 primary case studies | Manifest links EA icon suite cleanly | Valid XML sitemap |

### Bilingual / `hreflang` Verification
- Public routes currently exist strictly in English (`/`, `/projects/[slug]`), while bilingual Arabic (`RTL`) capabilities are featured inside documented commercial case studies (`growfet`, `rashet-etr`). Because no separate `/ar/*` Next.js locale routes exist yet, emitting `alternates.languages` (`hreflang="ar"`) now would point crawlers to non-existent 404 URLs and must remain deferred until `/ar/*` routes are implemented.

---

## 2. Performance Baseline (Local Production Build Only)

- **Environment:** `next start -p 3099` (Chromium Desktop/Mobile loopback, warm SSR/ISR):
  - **TTFB (`/`):** `103 ms` | **DOMContentLoaded:** `430 ms` | **Load:** `461 ms`
  - **Encoded JS transferred (`/`):** `177.2 KB` | **Images missing `alt` / broken:** `0` / `0`
  - **Lighthouse Navigation Audit (`chrome-devtools-mcp`):** Desktop & Mobile both scored `100` Accessibility, `100` Best Practices, `100` SEO, `100` Agentic Browsing (`56` passed, `0` failed; Performance numeric throttling score not emitted by this MCP audit preset).
  - **Console Errors:** `0` (`<no console messages found>` on `/`).
- **Observed Code-Level Efficiency Candidates:**
  - `package.json` still lists unused `framer-motion` (`^12.41.0`) and `gsap` (`^3.15.0`) (`0` imports in `src/`).
  - `next.config.ts` sets `images.formats: ["image/avif", "image/webp"]` (doubles image transform variants compared to `["image/webp"]`).
  - Browser console during Phase 4 noted 1 unused CSS `<link rel="preload">` chunk warning on cold navigation.

---

## 3. Accessibility Findings

- **Verified Healthy:** Clean semantic landmarks (`1` `<nav>`, `1` `<main>`, `1` `<footer>`), strict sequential heading hierarchy on `/` (`H1` -> `H2` -> `H3` -> `H4`), all `<img>` tags carry meaningful `alt` text (`0` missing, `0` broken), Light/Dark `:focus-visible` contrast passes Lighthouse `100` across both themes.
- **Minor Gaps Found (`P3`):**
  - `PortfolioClient.tsx` `<main>` lacks `id="main-content"`, and neither `/` nor `/projects/[slug]` provides a visually-hidden `"Skip to content"` anchor link for keyboard-only users.
  - `Footer.tsx` decorative SVG (`<LinkedinIcon />`) and Lucide icons inside labeled text links (`GitHub`, `Email`) lack `aria-hidden="true"`.

---

## 4. Security Regression Findings

- **Verified Intact (Unmodified):**
  - `src/proxy.ts`: `HTTP 307` redirect to `/dashboard/login?redirect=...` across all 8 protected `/dashboard/*` routes.
  - `requireAdminUser()` + `isPreviewWriteBlocked()`: `HTTP 401` across all 16 unauthenticated `/api/admin/*` and `/api/revalidate` calls; `7/7` security/preview-write unit tests pass.
  - `next.config.ts`: Scoped image `remotePatterns`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and strict CSP verified cleanly without browser violations.
- **Previously Audited Backlog (`Phase 1.1`):** `M-01` (HMAC upload ticket between `/sign` & `/complete`), `M-02` (strict `206` + `Content-Type` header check in `/complete`), `M-03` (explicit `Strict-Transport-Security` header in `next.config.ts`), `L-01` (`DELETE /api/admin/media` DB path lookup). All remain behind `requireAdminUser` admin gates.

---

## 5. Prioritized Findings Register (P0 – P3)

| ID | Severity | Area | Finding & Impact | Target Files | Target Batch |
| --- | --- | --- | --- | --- | --- |
| **SEO-01** | **P1 (High)** | SEO | Root `src/app/layout.tsx` sets `alternates.canonical: "/"`, causing non-home routes (`/dashboard/login`, `/nonexistent-404`) to emit homepage canonical URLs; `/dashboard/login` also inherits homepage title & indexable metadata without a route-level `noindex` segment metadata layout. | `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/dashboard/login/layout.tsx` | **Batch 6.1** |
| **SEO-02** | **P1 (High)** | SEO | Homepage `src/app/page.tsx` lacks dynamic `generateMetadata()` driven by CMS `site_settings` (`site_title`, `meta_description`) & `hero_content` (`profile_image_url`), and hardcodes `${siteUrl}/Img/profile.webp` in JSON-LD `Person.image` instead of resolving CMS portrait asset dynamically. Also `layout.tsx` mixes `"Front-End Engineer"` (`title`) and `"Front-End Developer"` (`og:title` / `twitter:title`). | `src/app/page.tsx`, `src/app/layout.tsx` | **Batch 6.1** |
| **SEO-03** | **P2 (Medium)** | SEO | Minor structured-data & Open Graph alignment: add `openGraph.locale: 'en_US'`, align `Person` `jobTitle` (`Front-End Engineer` across `/` and `/projects/[slug]`), include verified `dateModified` on `CreativeWork` JSON-LD when `updated_at` exists, add explicit `robots: { index: false, follow: false }` on `projects/[slug]` not-found metadata, and include `/Files/EBRAHIM_ABDELMONEM_CV.pdf` cleanly with accurate `hero.cv_download_url` normalization in metadata/links. | `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/projects/[slug]/page.tsx` | **Batch 6.1** |
| **PERF-01** | **P2 (Medium)** | Performance | Unused `framer-motion` and `gsap` packages remain in `package.json`, `next.config.ts` emits both `image/avif` + `image/webp`, and preloaded unused CSS chunk triggers browser warning. | `package.json`, `next.config.ts`, `src/components/ui/Card.tsx` | **Batch 6.2** |
| **A11Y-01** | **P3 (Low)** | Accessibility | Public `/` & `/projects/[slug]` lack a keyboard `"Skip to main content"` link and `#main-content` on `PortfolioClient` `<main>`; `Footer.tsx` SVGs/icons lack `aria-hidden="true"`. | `src/components/layout/PortfolioClient.tsx`, `src/components/layout/Footer.tsx`, `src/app/globals.css` | **Batch 6.3** |
| **SEC-01** | **P2 (Medium)** | Security | Hardening backlog from Phase 1.1 (`HSTS` header + `sign`/`complete` HMAC upload ticket + strict `206`/`content-type` validation + `DELETE` DB lookup). *(Requires verification without altering auth privilege checks).* | `next.config.ts`, `src/app/api/admin/media/*` | **Batch 6.5** |
| **PROD-01** | **P2 (Medium)** | Production | Live Vercel Preview/Production deployment URL (`https://ebrahim-amer-v.vercel.app/`), remote env vars (`NEXT_PUBLIC_SITE_URL`, `ADMIN_EMAIL`, `SUPABASE_SERVICE_ROLE_KEY`, `REVALIDATION_SECRET`), real Supabase Postgres live rows, and full `pg_dump` backup not yet verified in live cloud environment. | Deployment Checklist / Ops | **Batch 6.5** |

*Note:* `P0 (Critical)` blockers = **0** found across live SEO, Security, Theme, or Core functionality.

---

## 6. Recommended Execution Sequence

1. **Batch 6.1 (Next — Execute Now Only):** SEO Integrity (`SEO-01`, `SEO-02`, `SEO-03`) -> Verify & write `docs/portfolio-rebuild/PHASE_6_1_SEO_REPORT.md` -> **STOP for approval**.
2. **Batch 6.2 (Future):** Performance & Core Web Vitals (`PERF-01`, bundle/image config review).
3. **Batch 6.3 (Future):** Accessibility (`A11Y-01`, keyboard skip-link, icon ARIA audit, focus/contrast sweep).
4. **Batch 6.4 (Future):** Responsive & Light/Dark cross-route regression across `/`, all `/projects/[slug]`, `not-found`, and `/dashboard/*`.
5. **Batch 6.5 (Future):** Security regression (`SEC-01`) & Production readiness checklist (`PROD-01`).
