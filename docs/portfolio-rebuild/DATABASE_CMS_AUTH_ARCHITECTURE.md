# Database, CMS & Authentication Architecture (Supabase + Next.js)

> **Deliverable 3 (Phase 0.3 Authoritative Plan):** Documents the live Supabase PostgreSQL schema, storage bucket, RLS security boundaries, SSR authentication flow, connection pooling strategy, and **strict non-destructive preservation rules**.

---

## 1. Strict Supabase Safety Charter

The existing Supabase project (`NEXT_PUBLIC_SUPABASE_URL`) is the **active source of truth**:
- **DO NOT** drop, reset, truncate, or modify tables in production Supabase.
- **DO NOT** alter RLS policies (`20261012_harden_admin_rls.sql`) or authentication settings without explicit backup and approval.
- **DO NOT** delete, overwrite, or prune objects in the `portfolio-media` storage bucket.
- **DO NOT** assume production contains only `supabase/seed.sql` defaults—live edits or uploaded screenshots may exist in `projects`, `hero_content`, `media_assets`, and `portfolio-media`. Always export a read-only JSON/storage inventory snapshot before major CMS UI updates.
- **NEVER** commit credentials, `SUPABASE_SERVICE_ROLE_KEY`, tokens, cookies, or `REVALIDATION_SECRET` values into code, docs, or `docs/NOTES.md`.

---

## 2. Database Schema & Relationship Inventory

Defined in `supabase/migrations/20261012_init_portfolio_cms.sql` and `supabase/seed.sql`:

| Table | PK & Constraints | Key Columns & JSONB Fields | Seed Baseline | Target Portfolio Role |
|---|---|---|---|---|
| `projects` | `UUID`, unique `slug`, index `(is_published, display_order)` | `slug`, `title`, `category`, `demo_url`, `code_url`, `is_private_code`, `brand_name_arabic`, `description`, `long_description`, JSONB: `tech`, `metrics`, `story`, `challenges`, `outcomes`, `screenshots`, `featured`, `is_published` | **9 projects** (`growfet`, `rashet-etr`, `growfet-tech` primary commercial + 6 archive) | Drives Homepage showcase + `/projects/[slug]` (merged safely with `PRIMARY_PROFILES` editorial content) |
| `skills` | `UUID`, `CHECK category`, `CHECK level`, index `(category, display_order)` | `name`, `category` (`languages`/`frontend`/`backend`/`tools`/`ai`), `level` (`Expert`/`Advanced`/`Intermediate`), `icon`, `is_visible` | **29 skills** | Drives Technical Expertise grouped skill matrix |
| `ai_tools` | `UUID`, index `(display_order)` | `name`, `tag`, `summary`, `details`, `icon_name`, `is_visible` | **5 AI tools** *(Note: seed row #2 `ChatGPT` has `icon_name = 'Sparkles'` — handle cleanly in UI mapper without mutating prod DB!)* | Drives AI-Assisted Engineering Workflow block |
| `experiences` | `UUID`, `CHECK type`, index `(type, display_order)` | `type` (`experience`/`education`/`certification`), `title`, `role_or_degree`, `institution`, `date_range`, `description`, `cert_url`, `is_visible` | **5 entries** (DEPI, NTI, Mansoura Univ., React Diploma, Laravel Diploma) | Drives Timeline & downloadable PDF certificate links |
| `hero_content` | `UUID` | `badge_text`, `title_line_1..3`, `description`, primary/secondary CTA labels & links, `cv_download_url`, `cv_download_filename`, `profile_image_url`, JSONB `proof_metrics` | **1 singleton row** | Drives Hero copy, CTAs, proof metrics & portrait path |
| `about_content` | `UUID` | `tag`, `title`, `paragraph_1`, `paragraph_2`, JSONB `focus_blocks` | **1 singleton row** | Drives Engineering Approach narrative |
| `site_settings` | `UUID` | `email`, `phone`, `location`, `linkedin_url`, `github_url`, `site_title`, `meta_description` | **1 singleton row** | Drives Contact details, social links & fallback metadata |
| `media_assets` | `UUID` | `filename`, `storage_path`, `public_url`, `size_bytes`, `mime_type` | `0` seeded (populated dynamically via uploads) | Tracks uploaded files alongside built-in `/Img/*` showcase gallery |

### Preserved CMS Adapter Rules (`Batch 6.3`)
- `src/lib/cms/caseStudies.ts` (`getCaseStudyPresentation`): Merges editorial `PRIMARY_PROFILES` fields cleanly while giving valid uploaded CMS `screenshots` priority over bundled `.webp` assets across homepage cards, case-study hero frames, `og:image` / `twitter:image`, and JSON-LD `CreativeWork.image`.
- `src/lib/supabase/fallback.ts`: Serves as offline resilient fallback only if Supabase is unconfigured or unreachable; update fallback `ai_tools` row #2 `'Sparkles'` icon string in code during Phase 2 while **also mapping `'Sparkles'` -> neutral technical icon cleanly at runtime** so live Supabase data stays untouched without displaying `Sparkles`.

---

## 3. Supabase Storage Structure (`portfolio-media`)

- **Bucket:** `portfolio-media` (`public = true` in `20261012_init_portfolio_cms.sql:271-273`).
- **Policies:** Public `SELECT`; authenticated admin `INSERT` / `UPDATE` / `DELETE` gated by `public.is_admin()` (`20261012_harden_admin_rls.sql:123-152`).
- **Paths:** Live uploads reside at `uploads/<timestamp>_<sanitizedFilename>` inside Supabase Storage; built-in seed/default assets reside statically under `public/Img/*.webp` and `public/Files/*.pdf`.
- **Upload Validation Boundary:** Keep strict verification (`validateMediaUpload()` in `src/lib/security/validation.ts`) supporting `.jpg`, `.jpeg`, `.png`, `.webp`, `.pdf`, verifying extension == MIME == leading magic bytes, and explicitly prohibiting `.svg` / `<svg` payloads.

---

## 4. Connection Strategy & Pooling on Vercel

| Access Path | Client Used | Protocol | Pooling Impact on Vercel |
|---|---|---|---|
| Public SSR / ISR (`/` & `/projects/[slug]`) | `createPublicSupabaseClient()` (`@supabase/supabase-js`) | **HTTPS PostgREST API (`/rest/v1`)** | **Zero direct TCP sockets.** PostgREST pools backend Postgres connections inside Supabase automatically; scales across Vercel serverless bursts safely with `persistSession: false`. |
| Authenticated Admin API (`/api/admin/*`) | `createClient()` (`@supabase/ssr`) | **HTTPS PostgREST + Auth + Storage API** | Runs via stateless HTTPS requests carrying user JWT cookie—immune to IPv4/IPv6 port `5432` exhaustion on Vercel. |
| Admin Bypass (`admin.ts`) *(if needed server-only)* | `createAdminClient()` (`SUPABASE_SERVICE_ROLE_KEY`) | **HTTPS PostgREST API** | Server-only, never exposed client-side; currently optional where RLS + user session already authorize `is_admin()`. |
| **Direct `pg` / ORM (NOT Used)** | *Avoided* | Port `6543` Supavisor Transaction Mode | Not needed unless direct raw SQL migrations/ORMs are ever introduced later; avoid unnecessary DB socket infrastructure. |

---

## 5. Authentication & Authorization Defense-in-Depth

Three independent verification layers protect CMS data:
1. **Next.js 16 Edge Gate (`src/proxy.ts`):** Intercepts `/dashboard/:path*` (except `/dashboard/login` & `/dashboard/auth`), calls `supabase.auth.getUser()` via `@supabase/ssr`, refreshes auth cookies safely, and redirects unauthenticated or non-admin users (`is_admin` check) back to `/dashboard/login`. **Fails closed (`auth_unavailable`)** if Supabase env vars are missing.
2. **Server Handler Guard (`src/lib/supabase/auth-guard.ts` -> `requireAdminUser()`):** Executed at the top of every `/api/admin/*` Route Handler (and any future Server Actions). Fails closed with HTTP `503` (unconfigured), `401` (no verified user via `getUser()`), or `403` (`!isUserAdmin(user)` checking `user.app_metadata?.role === 'admin'` or `ADMIN_EMAIL`).
3. **Database RLS (`20261012_harden_admin_rls.sql`):** PostgreSQL `SECURITY DEFINER` function `public.is_admin()` checks `auth.role() = 'authenticated'` and verifies `app_metadata.role = 'admin'` or the authorized admin email, enforcing write/storage protection directly inside Postgres even if called via client SDK.
