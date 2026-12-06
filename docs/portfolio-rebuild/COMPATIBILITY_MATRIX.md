# Technology & Dependency Compatibility Matrix

> **Deliverable 2 (Phase 0.3 Authoritative Plan):** Verified against `package.json`, `node_modules/next/dist/docs/`, `next.config.ts`, and official Vercel + Next.js 16 + Supabase documentation.

---

## 1. Core Runtime & Package Matrix

| Package / Platform | Current Observed Version | Role in Target Architecture | Compatibility & Modernization Notes |
|---|---|---|---|
| **Next.js** | `16.2.9` | Core App Router SSR/ISR framework, Metadata API, Image Optimization (`/_next/image`), Route Handlers | Uses Next 16 `src/proxy.ts` (`export async function proxy()`) instead of legacy `middleware.ts` (`node_modules/next/dist/docs/.../16-proxy.md`). Fully compatible with Vercel Node/Fluid Compute runtime. |
| **React & React DOM** | `19.2.4` | UI rendering (`@types/react: ^19`) | Stable with Next 16 App Router Server & Client Components. Keep `lucide-react` and `framer-motion` aligned cleanly with React 19 peer dependencies. |
| **TypeScript** | `^5` | Strict static typing | Keep strict mode without `@ts-ignore` or `any` suppressions (`tsc --noEmit`). |
| **@supabase/supabase-js** | `^2.49.1` | Cookie-less public read client (`supabase-public.ts`) + server service client (`admin.ts`) | Communicates via PostgREST HTTPS API; no manual PostgreSQL TCP pooling needed on Vercel. |
| **@supabase/ssr** | `^0.6.1` | Cookie-based SSR Auth session client (`server.ts`, `proxy.ts`, browser client) | Must keep `cookies()` awaited cleanly in Next 16 async dynamic APIs (`const cookieStore = await cookies()`). |
| **framer-motion** | `^12.41.0` | Balanced reveal, hover, and page transitions | Audit bundle impact during rebuild; ensure `LazyMotion` / compositor-only transforms + `prefers-reduced-motion` parity. |
| **lucide-react** | `^1.21.0` | Technical & UI iconography | **Action Required:** Remove **every** `Sparkles` import cleanly; retain functional UI icons (`ArrowRight`, `ExternalLink`, `Cpu`, `Layers`, etc.). |
| **gsap** | `^3.15.0` | **UNUSED (0 imports in `src/`)** | **Recommended Removal Candidate** during rebuild Phase 5 cleanup (already flagged in Batch 6.3 audit) to eliminate dead package weight (~`gsap` dependency bloat). |
| **eslint / eslint-config-next** | `^9` / `16.2.9` | Static code & Next.js rule enforcement | Preserves ESLint 9 flat config cleanly (`eslint.config.mjs`). |

---

## 2. Next.js 16 Specific Conventions Verified in Local Docs

From `node_modules/next/dist/docs/01-app/01-getting-started/`:
- **Proxy (`16-proxy.md`):** Next 16 replaces `middleware.ts` with `src/proxy.ts`. `export const config = { matcher: ['/dashboard/:path*'] }` runs ONLY on admin dashboard navigation (`proxy.ts:76-78`), keeping public routes static/ISR without unnecessary edge middleware execution on every public page hit. Remember: `fetch` cache options have no effect inside `proxy.ts`, and `proxy.ts` must perform fast session validation while API handlers enforce `requireAdminUser()`.
- **Async Request APIs (`cookies()`, `params`):** Server Components and Route Handlers cleanly `await params` (`projects/[slug]/page.tsx:44,93`) and `await cookies()` (`server.ts:11`).
- **Cookie-less ISR (`08-caching.md`, `09-revalidating.md`):** Public pages (`src/app/page.tsx`, `src/app/projects/[slug]/page.tsx`) MUST NOT touch `cookies()` or `headers()`. Continuing to isolate public queries in `createPublicSupabaseClient()` preserves `export const revalidate = 60` + `revalidatePath()` cleanly on Vercel CDN!

---

## 3. Hosting & Platform Compatibility Summary

| Capability | Provider | Mechanism | Status |
|---|---|---|---|
| SSR / ISR / Route Handlers | Vercel | Fluid Compute / Node.js Serverless (`maxDuration` default `300s`, `4.5 MB` default request payload) | Verified compatible |
| Static Assets & CDN | Vercel Edge Network | Immutable hashed JS/CSS chunks + CDN caching for public `/` & `/projects/[slug]` | Verified compatible |
| Database & Auth | Supabase | Hosted PostgreSQL 15+ (`8` CMS tables + `is_admin()` RLS) + GoTrue JWT cookie sessions | Verified untouched & compatible |
| Media Object Storage | Supabase Storage | `portfolio-media` public bucket (`uploads/*`) + static repo assets (`public/Img/*`, `public/Files/*`) | Needs `<= 4 MB` or signed upload alignment (see Vercel guide) |
| Contact Inquiry Delivery | FormSubmit AJAX | Direct browser HTTPS `POST` via `src/lib/cms/contact.ts` verified `{ success }` handling | Preserved intact |
