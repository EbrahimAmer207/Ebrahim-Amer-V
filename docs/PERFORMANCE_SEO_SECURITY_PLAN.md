# Performance, SEO, Accessibility & Security Plan

**Baseline Policy:** Targets below are **engineering goals to be measured and verified** via Chrome DevTools Trace, Lighthouse CLI/MCP, and automated test suites—never promised or displayed as static badges on the site without real measurement.

---

## 1. Performance Engineering

### 1.1 Measured Baseline vs. Verification Targets
| Metric | Measured Baseline (Current App) | Target Gate (To Verify After Build) | Primary Mechanism |
|---|---|---|---|
| **TTFB** | `7,402 ms` (Trace) / `7,831–9,610 ms` (SSR) | `< 150 ms` (ISR edge cached) | Cookie-less Next.js ISR (`revalidate = 300`) + single aggregated Laravel bootstrap endpoint + webhook revalidation. |
| **LCP** | `11,354 ms` | `< 1,200 ms` (Desktop) / `< 1,800 ms` (Mobile 4G) | Remove 2s `Loader`, render `<main>` in SSR, `next/image` `priority` + AVIF/WebP, `next/font` `preload: true`. |
| **CLS** | `0.00` | `0.00` | Fixed `aspect-ratio` containers, zero-FOUC inline theme script, self-hosted `next/font` metrics. |
| **INP** | Unmeasured under heavy `mousemove`/`canvas` | `< 100 ms` | Remove `useMousePosition` 60fps re-renders, remove `Background3D` O(N²) loop, Server Components + small Client Islands. |
| **JS / Image Weight** | `1,459.8 KB` chunks across app; `11.2 MB` PNGs | `< 150 KB` gzipped initial route JS; `< 1.2 MB` total WebP media | Remove `gsap`, split `PortfolioClient` monolith into RSC + `LazyMotion`, compress screenshots to WebP `< 150 KB`. |

### 1.2 Laravel API Response & Caching Strategy
- **Single Bootstrap Payload (`GET /api/v1/public/bootstrap`):** Combines `hero`, `about`, `settings`, `projects`, `skills`, and `experiences` in 1 query batch (eliminating 7 HTTP roundtrips), backed by Laravel `Cache::rememberForever('portfolio.bootstrap', ...)` invalidated on CMS writes.
- **HTTP Cache Headers:** Public endpoints emit `Cache-Control: public, s-maxage=300, stale-while-revalidate=600` + `ETag`.
- **On-Demand Webhook:** Laravel CMS mutations dispatch a queued job posting `{ tags }` with HMAC signature to Next.js `/api/revalidate`, updating ISR edge caches within seconds without slowing visitor requests.

---

## 2. Technical SEO Strategy

### 2.1 Fixing Current Gaps
| Gap | Target Implementation |
|---|---|
| `/robots.txt` (`404`) | `src/app/robots.ts`: `allow: '/'`, `disallow: ['/dashboard', '/api']`, sitemap pointer. |
| `/sitemap.xml` (`404`) | `src/app/sitemap.ts`: dynamically generated from published Laravel projects (`/` + `/projects/{slug}` with `lastModified`). |
| Missing `metadataBase` & Canonicals | Configure `metadataBase: new URL(SITE_URL)` and `alternates: { canonical }` in `layout.tsx` and `projects/[slug]/page.tsx`. |
| Unwired `site_settings` | `RootLayout` `generateMetadata()` reads cached `getSiteSettings()` (cookie-less) so CMS SEO edits take live effect. |
| No Open Graph Images | Generate or serve crisp `1200×630` OG/Twitter card images per route (`opengraph-image.tsx` or curated WebP). |
| No Structured Data | Inject Schema.org JSON-LD (`Person` + `WebSite` on `/`; `CreativeWork` + `BreadcrumbList` on `/projects/[slug]`). |
| Weak Crawl HTML | Ensure zero splash loader, semantic `<main>`/`<article>`/`<nav>`/`<footer>`, single `<h1>` per page, and logical `<h2>`–`<h3>` nesting. |

---

## 3. Accessibility (WCAG 2.1 AA)

### 3.1 Concrete Remediation Plan (Closing All Current Audit Failures)
1. **Color Contrast (`>= 4.5:1`):** Replace `#636369` (`3.41:1` Lighthouse failure on Footer `CONNECT`) with `--text-muted` (`#8B909E` Dark / `#63636D` Light -> `>= 5.7:1`).
2. **Focus Visibility:** Remove global `outline: none` in `globals.css`; enforce `:focus-visible { outline: 2px solid var(--border-focus); outline-offset: 2px; }`.
3. **Interactive Target Sizes (`>= 24×24px`, `44×44px` mobile):**
   - Eliminate `<a><button>` nesting on Hero CV download (use `ButtonLink` directly).
   - Remove `5×5px` `MobileCarousel` dots (replace carousel with vertical stack on mobile).
4. **Accessible Names & Labels:** Keep all UI copy 100% English (resolving `label-content-name-mismatch`).
5. **Keyboard & Screen Reader Semantics:**
   - Replace clickable `<div>` / `<li>` items in `Navigation` with `<a href>` / `<button>`.
   - Implement full ARIA `role="dialog"`, `role="listbox"`, `role="option"`, `aria-activedescendant`, and focus trapping in `CommandPalette` (and fix `z-index` layering above `MobileDrawer`).
   - Add `aria-live="polite"` inline status announcements for Contact Form submission & clipboard copy actions.
6. **Reduced Motion:** Wrap Framer Motion in `<MotionConfig reducedMotion="user">` and honor `@media (prefers-reduced-motion: reduce)`.

---

## 4. Security Architecture (Next.js + Laravel)

| Threat Area | Control & Verification |
|---|---|
| **Admin Authentication** | Fail-closed Laravel Sanctum auth (session cookies on shared apex domain, or Next.js HttpOnly token proxy when cross-origin). Zero unauthenticated preview bypass in production. Login throttled (`5 attempts / min / IP+email`). |
| **Authorization** | Laravel `EnsureUserIsAdmin` middleware + Policy checks on every `/api/v1/admin/*` route; return `401` unauthenticated, `403` non-admin. |
| **CSRF & CORS** | Sanctum SPA stateful domain verification (or Next.js Server/BFF origin check) + strict `CORS_ALLOWED_ORIGINS` allowlist (no wildcard `*` with credentials). |
| **Input Validation & Mass Assignment** | Dedicated Laravel `FormRequest` per endpoint; explicit `$fillable` allowlists; `SafeUrl` rule blocking `javascript:`, `data:`, `vbscript:` schemes. |
| **Upload Security** | Restrict `/api/v1/admin/media` to `image/jpeg`, `image/png`, `image/webp`, `application/pdf` (max 5–8 MB); verify magic-byte MIME via `finfo`, randomize stored filenames, **block `image/svg+xml`**, validate storage paths before deletion. |
| **Contact Form Abuse** | Server-side Laravel validation + honeypot trap + rate limit (`5 req / 15 min / IP`) replacing raw client-side `formsubmit.co`. |
| **Webhook & Secret Hygiene** | Require non-empty `REVALIDATION_SECRET` verified with `hash_equals` / `crypto.timingSafeEqual`; sanitize `.env.example`; never commit IDE token paths or admin emails in UI/scripts. |
| **Next.js Image Proxy** | Restrict `next.config.ts` `remotePatterns` strictly to the configured Laravel/R2 media host—never `hostname: '**'`. |
| **Security Headers** | Configure `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and strict CSP on Next.js responses. |
