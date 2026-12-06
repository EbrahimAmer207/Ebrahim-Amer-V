# Phase 6.1 — SEO Integrity Report

**Status:** Batch 6.1 Complete & Verified *(awaiting explicit approval before Batch 6.2)*  
**Pre-Edit Audit Reference:** [PHASE_6_AUDIT.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_AUDIT.md)

---

## 1. Exact Audit Findings Addressed

1. **`SEO-01` (P1 — Canonical & Indexability Leakage):**
   - Removed root `alternates.canonical: "/"` from [src/app/layout.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/layout.tsx) so non-home routes no longer inherit the homepage canonical URL.
   - Added explicit homepage canonical (`alternates.canonical: siteUrl`) and index/follow directives on [src/app/page.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/page.tsx).
   - Added Server Component metadata wrapper [src/app/dashboard/login/layout.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/dashboard/login/layout.tsx) setting `title: "CMS Admin Login | Ebrahim Amer"` and `robots: { index: false, follow: false }`, preventing `/dashboard/login` from inheriting homepage canonical, title, or default indexability.
2. **`SEO-02` (P1 — CMS-Driven Homepage Metadata & Portrait JSON-LD):**
   - Added `export async function generateMetadata()` to [src/app/page.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/page.tsx) reading `settings.site_title`, `settings.meta_description`, and `resolveOptimizedAssetUrl(hero.profile_image_url, '/Img/profile.webp')`, unifying `<title>`, `<meta name="description">`, `og:title`, `og:description`, `og:image`, and `twitter:image`.
   - Updated homepage JSON-LD `Person.image` and `Person.description` to use resolved CMS data and unified root metadata wording (`Front-End Engineer`).
3. **`SEO-03` (P2 — Structured Data & Article Open Graph Polish):**
   - Added `locale: 'en_US'` across [src/app/layout.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/layout.tsx), [src/app/page.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/page.tsx), and [src/app/projects/[slug]/page.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/projects/%5Bslug%5D/page.tsx).
   - Unified `Person.jobTitle` as `"Front-End Engineer"` across `/` and case studies, linked `CreativeWork.author.@id` to `${siteUrl}/#person`, emitted verified `dateModified` from `projectRecord.updated_at`, added `openGraph.authors`, and added explicit `robots: { index: false, follow: false }` on the case study not-found metadata fallback.

### Bilingual / `hreflang` Scope Verification
- Public routes remain English-only (`/`, `/projects/[slug]`); future `/ar/*` localized routes are out of scope for Batch 6.1, so no synthetic `hreflang="ar"` tags pointing to non-existent 404 routes were added.

---

## 2. Exact Files Changed in Batch 6.1

- [src/app/layout.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/layout.tsx) *(modified)*
- [src/app/page.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/page.tsx) *(modified)*
- [src/app/projects/[slug]/page.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/projects/%5Bslug%5D/page.tsx) *(modified)*
- [src/app/dashboard/login/layout.tsx](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/app/dashboard/login/layout.tsx) *(created)*
- [docs/portfolio-rebuild/PHASE_6_AUDIT.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_AUDIT.md) *(created prior to Batch 6.1 edits)*
- [docs/portfolio-rebuild/PHASE_6_1_SEO_REPORT.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_6_1_SEO_REPORT.md) *(created)*
- [docs/NOTES.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/NOTES.md) *(updated)*

Zero changes were made to Supabase tables, RLS policies, API routes, `/api/admin/*`, `next.config.ts`, or performance/accessibility components queued for Batches 6.2–6.5.

---

## 3. Verification Results

### 3.1 Build, TypeScript & Lint Checks
- **`npx tsc --noEmit`:** Passed (`0` errors).
- **`npm run lint`:** Passed (`0` errors, `5` pre-existing warnings in untouched `scripts/`, `0` warnings in `src/`).
- **`npm run build`:** Passed (`39/39` routes built on Next.js `16.2.9`). Confirmed `/` remained `○` Static/ISR (`1m` / `1y`), all 9 `/projects/[slug]` routes remained `●` SSG/ISR (`1m` / `1y`), and `/dashboard/login` remained `○` Static.

### 3.2 Before vs. After SSR & Chrome Verification (`http://127.0.0.1:3099/`, server stopped afterward)

| Route | Before Batch 6.1 | After Batch 6.1 |
| --- | --- | --- |
| `/` (`200 OK`) | Static `<title>`, ignored CMS `site_title`/`meta_description`, `ogTitle` mismatch (`Developer`), hardcoded `Person.image` (`profile.webp`), `jobTitle: Front-End Developer` | Dynamic CMS `<title>` (`Ebrahim Amer \| Premium Front-End Engineer & React Developer`), matching `og:title`, `og:locale: en_US`, `robots: index, follow`, canonical `https://ebrahim-amer-v.vercel.app`, JSON-LD `Person(Front-End Engineer)` + `WebSite` |
| `/projects/growfet`, `/projects/rashet-etr`, `/projects/growfet-tech` (`200 OK`) | Self-canonical, `index, follow`, `BreadcrumbList` + `CreativeWork` without `dateModified` or `#person` `@id` | Self-canonical, `index, follow`, `og:locale: en_US`, `BreadcrumbList` + `CreativeWork` (`dateModified` + `author.@id`) + verified `sameAs` |
| 6 Archived `/projects/[slug]` (`200 OK`) | Self-canonical, `noindex, follow` | Self-canonical, `noindex, follow`, excluded from `sitemap.xml`, valid JSON-LD `BreadcrumbList` + `CreativeWork` (`dateModified`) |
| `/dashboard/login` (`200 OK`) | Homepage title + `canonical: https://ebrahim-amer-v.vercel.app` + default indexability | `title: CMS Admin Login \| Ebrahim Amer`, `canonical: NONE`, `robots: noindex, nofollow` |
| `/nonexistent-404` (`404`) | Emitted `canonical: https://ebrahim-amer-v.vercel.app`, `robots: noindex` | `canonical: NONE`, `robots: noindex` |
| `/robots.txt` (`200`), `/sitemap.xml` (`200`), `/Files/EBRAHIM_ABDELMONEM_CV.pdf` (`200`) | All `200 OK` | `robots.txt` (`Allow: /`, `Disallow: /dashboard/`, `/api/`), `sitemap.xml` (`/` + `growfet`, `rashet-etr`, `growfet-tech`), CV PDF `200 OK` |

- **Chrome Browser Inspection (`/`, `/projects/growfet`, `/dashboard/login` at `1440×900`):** Visually inspected `batch6_1-home-1440.png` and `batch6_1-growfet-1440.png`; verified runtime `document.title`, canonical link, robots meta, valid JSON-LD parsing, and **`0` console errors/warnings** (`<no console messages found>`).

---

## 4. Remaining Deferred Issues (Out of Scope for Batch 6.1)

- `PERF-01` (unused `framer-motion`/`gsap` dependencies, `avif`+`webp` config, preload chunk warning) -> Queued for **Batch 6.2**.
- `A11Y-01` (skip-to-content link, `#main-content` on `PortfolioClient`, footer decorative icon `aria-hidden="true"`) -> Queued for **Batch 6.3**.
- Responsive/theme cross-route check -> Queued for **Batch 6.4**.
- `SEC-01` (`HSTS` & Phase 1.1 upload-ticket backlog) & `PROD-01` (live Vercel/Supabase production checklist) -> Queued for **Batch 6.5**.
- `5` pre-existing unused-variable ESLint warnings in `scripts/test-rls-simulated.js` and `scripts/test-storage-rendering.js`.

**Next Step:** Stopped after Batch 6.1 awaiting explicit user approval before starting **Batch 6.2 (Performance & Core Web Vitals)**.
