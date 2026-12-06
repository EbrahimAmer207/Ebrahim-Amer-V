# Security & Performance Plan

> **Deliverable 6 (Phase 0.3 Authoritative Plan):** Hardening gaps discovered in current admin API routes, image configuration, secret hygiene, and Core Web Vitals optimization targets.

---

## 1. Security Hardening Plan

### 1.1 Auth & Session Integrity (Preserved + Verified)
- Retain fail-closed checks across both edge routing (`src/proxy.ts`) and API execution (`requireAdminUser()` in `src/lib/supabase/auth-guard.ts`), backed by PostgreSQL `public.is_admin()` RLS (`20261012_harden_admin_rls.sql`).
- Use `supabase.auth.getUser()` exclusively on server boundaries (never trust raw client cookies/`getSession()` alone). Admin privilege resolves strictly via tamper-proof `app_metadata.role === 'admin'` or `ADMIN_EMAIL` env match.

### 1.2 Expand Strict Payload Validation Across All Admin Endpoints
Currently `src/lib/security/validation.ts` (`validateProjectPatchPayload`) protects `PATCH /api/admin/projects/[id]`, whereas the remaining 6 write endpoints pass request body properties directly without full allow-listing or length/protocol checks:

| Route Handler | Current Gap | Target Remediation |
|---|---|---|
| `/api/admin/projects` (`POST`) | Minimal field validation compared to `PATCH /projects/[id]` | Reuse shared strict allow-listed `validateProjectCreatePayload()` matching `ALLOWED_PROJECT_PATCH_FIELDS` + `isSafePublicUrl()` |
| `/api/admin/hero` (`POST`) | Accepts unvalidated strings & `proof_metrics` JSON | Enforce `validateHeroPayload()`: length bounds, `isSafePublicUrl()` for `primary_cta_link` / `secondary_cta_link` / `cv_download_url` / `profile_image_url`, capped `proof_metrics` array |
| `/api/admin/about` (`POST`) | Accepts unvalidated `focus_blocks` JSON | Enforce `validateAboutPayload()` on string bounds and `{label, text}` array schema |
| `/api/admin/settings` (`POST`) | Trusts URL fields raw | Enforce `isSafePublicUrl()` on `linkedin_url` / `github_url`, email format verification, string caps |
| `/api/admin/skills` (`POST/DELETE`) | Checks only `name` & `category` presence | Enforce `category` & `level` enums matching PostgreSQL `CHECK` constraints + UUID format validation on `id` |
| `/api/admin/ai-tools` (`POST/DELETE`) | Checks only `name` & `summary` presence | Enforce length caps, sanitized icon string allowlist (forbidding `'Sparkles'`), UUID validation on `id` |
| `/api/admin/experiences` (`POST/DELETE`) | Checks only `title` & `date_range` presence | Enforce `type` enum (`experience`/`education`/`certification`), `isSafePublicUrl()` on `cert_url`, UUID check on `id` |

### 1.3 Media Upload & Secrets Remediation
1. **Align Upload Cap to Vercel (`src/app/api/admin/media/route.ts:57`):**
   - Lower multipart API cap from `8 MB` -> **`4 MB`** (`<= 4.5 MB` Vercel Function payload limit) so oversized files receive crisp client/HTTP `400` validation instead of platform `HTTP 413`. Retain extension + `finfo`/MIME + magic-byte checks (`FF D8 FF`, `89 50 4E 47`, `RIFF....WEBP`, `%PDF-`), explicit SVG rejection (`validateMediaUpload()`), and path traversal validation (`validateMediaDeletePath()`).
2. **Eliminate Exposed Secret Literals:**
   - Remove the literal `REVALIDATION_SECRET=ebrahim-portfolio-cms-revalidate-secret-2026` sample text rendered inside client JSX at `src/app/dashboard/settings/page.tsx:256` and replace `.env.example:18` with a non-secret placeholder (e.g., `REVALIDATION_SECRET=replace-with-32-byte-random-secret`). Never display or echo production project URLs/keys unnecessarily inside dashboard UI code.
3. **Tighten `next.config.ts` Image Allow-List & Response Headers:**
   - Remove `{ protocol: 'https', hostname: '**' }` wildcard from `next.config.ts:12-15` to block SSRF / `/_next/image` third-party billing abuse; retain `**.supabase.co` cleanly.
   - Add baseline security headers via `next.config.ts` `headers()` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and tested CSP supporting Supabase + FormSubmit + Google/self-hosted fonts).

---

## 2. Performance & Core Web Vitals Plan

- **Zero CLS (`0.00` Target):** Explicit aspect ratios on Hero portrait (`3/4` desktop/tablet, `4/5`–`3/4` mobile—no `4:3` distortion), `16:10` / known intrinsic dimensions on `ProjectShowcase` & `CaseStudyClient` images, and synchronous `THEME_INIT_SCRIPT`.
- **LCP (`< 1.2s` Target):** Cookie-less ISR (`revalidate = 60`), `priority` on Hero portrait with accurate `sizes="(max-width: 640px) 280px, (max-width: 1100px) 320px, 380px"`, `formats: ['image/webp']` reducing Vercel variant count by 50%, and self-hosted font swapping.
- **Bundle & Motion Discipline:**
  - Remove unused `gsap` (`package.json:13`).
  - Keep `CommandPalette` lazy-loaded (`CommandPaletteLoader.tsx`).
  - Restrict `framer-motion` animations strictly to GPU-composited `transform` and `opacity` properties, respecting `prefers-reduced-motion`.
