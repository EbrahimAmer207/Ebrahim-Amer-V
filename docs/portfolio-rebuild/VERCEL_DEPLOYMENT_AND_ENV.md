# Vercel Deployment, Quotas & Environment Strategy

> **Deliverable 5 (Phase 0.3 Authoritative Plan):** Verified deployment, Serverless/Fluid Compute limits, Image Optimization quotas, ISR caching, and Preview vs Production environment controls for Next.js 16 + Supabase on Vercel.

---

## 1. Vercel Functions & Runtime Limits (Audited Against Codebase)

According to official Vercel documentation for Next.js App Router on Vercel Fluid Compute / Serverless:

| Limit / Parameter | Hobby Plan | Pro Plan | Codebase Impact & Action |
|---|---|---|---|
| **Max Execution Duration** | Up to `300s` (5 min) | Default `300s`, configurable up to `800s` | Standard `/api/admin/*` CRUD and `/api/revalidate` complete in `< 2s`. Keep Node.js runtime (`proxy.ts` matches `/dashboard/:path*` only). |
| **Default Request Payload Size** | **`4.5 MB`** | **`4.5 MB`** *(20 MiB requires beta flag + 4GB func memory)* | **CRITICAL FINDING:** Current `src/app/api/admin/media/route.ts:57` allows `MAX_SIZE = 8 * 1024 * 1024` (**8 MB**), which **hits `HTTP 413 Payload Too Large` on Vercel** between `4.5 MB` and `8 MB`! Align `/api/admin/media` cap to `4 MB` (`4 * 1024 * 1024`) **OR** switch files `> 4 MB` to Supabase Storage signed upload URLs (`createSignedUploadUrl`). |
| **Deployment Bundle Size** | `250 MB` uncompressed | `250 MB` uncompressed | Removing unused `gsap` (`package.json:13`) trims dependency weight cleanly. |

---

## 2. Image Optimization, `next.config.ts` & Preview Quota Protection

Official Vercel Image Optimization documentation highlights three critical production considerations:

1. **Global Shared Cache & Monthly Transformation Quotas:**
   - Optimized images at `/_next/image` live in Vercel's persistent CDN cache (not flushed per deployment), **but** every unique `(src, width, quality, format)` combination counts toward the monthly **Image Transformations** quota (`5,000/mo` on Hobby). Exhausting quota returns **`HTTP 402`** instead of falling back gracefully!
2. **Audit Findings in Current `next.config.ts`:**
   - Currently configures **both** `formats: ['image/avif', 'image/webp']` (doubling variant count for every image!) and **`{ protocol: 'https', hostname: '**' }`** (`next.config.ts:12-15`—an overly permissive wildcard allowing proxy optimization of arbitrary third-party HTTPS domains).
3. **Target `next.config.ts` Hardening:**
   - **Restrict `remotePatterns`:** Remove `hostname: '**'`; permit **only** `**.supabase.co` (and any explicit verified CMS host if ever added).
   - **Reduce Variant Explosion:** Standardize `formats: ['image/webp']` (halving transformations while keeping crisp compression alongside static `.webp` sources), keep `minimumCacheTTL: 2678400` (`31` days), and define tight explicit `deviceSizes` / `imageSizes`.
   - **Preview Environment Guard:** Disable on-the-fly Vercel Image Optimization in non-production preview branches (`unoptimized: process.env.VERCEL_ENV !== 'production'`) so PR/branch QA and automated Chrome checks never burn production transformation quotas.

---

## 3. Caching & On-Demand Revalidation Strategy

- **Static / ISR Caching:** Public `/` and `/projects/[slug]` use `export const revalidate = 60` paired with cookie-less `createPublicSupabaseClient()` (`supabase-public.ts:35-51`). No `cookies()` or `headers()` calls occur on public renders, ensuring Vercel CDN caches HTML & RSC payloads reliably.
- **Immediate CMS Freshness (`POST /api/revalidate` & Admin Mutations):**
  - Every `/api/admin/*` mutation route already invokes `revalidatePath('/')` (and `/projects/[slug]` for project changes). Ensure `hero`, `about`, `settings`, `skills`, `ai-tools`, `experiences`, and `projects` consistently call `revalidatePath('/', 'layout')` / `revalidatePath('/projects/[slug]')` cleanly after successful DB commits.
  - Keep `POST /api/revalidate` gated by timing-safe `REVALIDATION_SECRET` (`crypto.timingSafeEqual` in `src/app/api/revalidate/route.ts:5-10`).

---

## 4. Environment Variables Matrix (Preview vs Production)

Never copy live secret literals into client components (`dashboard/settings/page.tsx:256`) or repository files (`.env.example:18` should use non-secret placeholders cleanly).

| Variable Name | Visibility | Scope (`Vercel`) | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | Production (`https://ebrahim-amer-v.vercel.app` or custom domain); Preview (`https://$VERCEL_URL` fallback or explicit staging domain) | Canonical `<link>`, `og:url`, JSON-LD `@id`, `sitemap.xml`, `robots.txt` |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Production & Preview *(prefer read-only or staging verification so previews do not mutate live content)* | Supabase HTTPS project endpoint |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` *(or `ANON_KEY`)* | Public | Production & Preview | Supabase client & public PostgREST key (RLS-bounded) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server Secret** | Production only *(omit on untrusted PR previews)* | Server-only admin bypass (`src/lib/supabase/admin.ts`) |
| `ADMIN_EMAIL` | **Server Secret** | Production & Preview (`Admin` tests) | Secondary email gate matching `is_admin()` (`auth-guard.ts:13`, `proxy.ts:61`) |
| `REVALIDATION_SECRET` | **Server Secret** | Production & Preview | Timing-safe bearer secret for `/api/revalidate` |

---

## 5. Preview vs Production Deployment Strategy

1. **Preview Deployments (Feature Branches / PRs):**
   - Automatically built by Vercel per push; run Chrome/Lighthouse/a11y verification safely against preview URLs (`VERCEL_ENV=preview`).
   - Protect live CMS data: Do **not** test destructive admin writes on previews wired to the production Supabase instance (`SUPABASE_SERVICE_ROLE_KEY` omitted on Preview if read-only verification suffices).
2. **Production Deployment (`main`):**
   - Requires passing CI checks (`npx tsc --noEmit`, `npm run lint`, `npm run build`), verified `sitemap.xml` / `robots.txt`, non-primary `noindex` checks, and multi-viewport Chrome visual parity before merging.
   - Instant rollback stays one click away via Vercel Deployment promotion if a release regresses.
