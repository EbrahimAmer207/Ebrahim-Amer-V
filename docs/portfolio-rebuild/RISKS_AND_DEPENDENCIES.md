# Risks, Dependencies & Unresolved Decisions

> **Deliverable 8 (Phase 0.3 Authoritative Plan):** Platform, operational, security, and Supabase continuity risks with concrete mitigations.

---

## 1. Technical & Platform Risk Register

| ID | Risk | Evidence / Cause | Impact | Mitigation |
|---|---|---|---|---|
| **R-01** | **Vercel Function 4.5 MB Payload Limit Rejection (`HTTP 413`)** | `src/app/api/admin/media/route.ts:57` currently permits up to `8 MB`, exceeding Vercel Serverless default `4.5 MB` body cap. | Admin uploads between `4.5 MB` and `8 MB` crash with `HTTP 413` in production. | Lower API multipart cap to `<= 4 MB` in Phase 1 (or adopt Supabase signed direct uploads for larger assets). |
| **R-02** | **Vercel Image Transformation Quota Exhaustion (`HTTP 402`)** | Official Vercel Hobby quota is `5,000` transformations/month; `next.config.ts:5` emits both AVIF & WebP across preview branches. | Hitting quota breaks `/_next/image` across the entire site (`HTTP 402`, no auto-fallback). | Set `formats: ['image/webp']`, tighten `deviceSizes`, and set `unoptimized: process.env.VERCEL_ENV !== 'production'` in Phase 1. |
| **R-03** | **Wildcard `hostname: '**'` Image Proxy Exposure** | `next.config.ts:12-15` allows optimizing any external `https://` URL. | Third-party proxy abuse / surprise Image Transformation consumption. | Restrict `remotePatterns` strictly to `**.supabase.co`. |
| **R-04** | **Unvalidated Secondary Admin Endpoints** | Only `PATCH /api/admin/projects/[id]` uses `validateProjectPatchPayload()`; 6 other `/api/admin/*` handlers lack allow-list validation. | Bad JSON shapes, unsafe `javascript:` URLs, or malformed records saved by admin typo or replay. | Implement strict schema validators for all 8 entity endpoints in Phase 1. |
| **R-05** | **Client-Side Secret Example Exposure** | `src/app/dashboard/settings/page.tsx:256` embeds literal `REVALIDATION_SECRET=ebrahim-portfolio-cms-revalidate-secret-2026`. | Bad security hygiene / accidental reuse of sample token in production. | Remove literal values from JSX and `.env.example`; rotate real production `REVALIDATION_SECRET` in Vercel Dashboard. |
| **R-06** | **Live Supabase Production Divergence** | Production Supabase may hold live edits or uploaded media beyond `supabase/seed.sql` (including `ai_tools` row #2 `'Sparkles'` string). | Refactoring or UI changes accidentally overwrite or misrender live DB content. | Read-only snapshot export before UI work; preserve DB untampered; handle `'Sparkles' -> Cpu` defensively in UI icon mapper. |
| **R-07** | **Hero Mobile Height Trade-Off** | Fixing the `4:3` mobile crop (`43.7%` loss) by restoring portrait ratios (`4:5` / `3:4`) adds vertical height to the card. | Card sits lower on `360x800` if overly wide. | Bound card width (`clamp(230px, 68vw, 280px)`), center horizontally, and stack early at `<= 960px` to tighten overall hero vertical rhythm. |

---

## 2. External & Infrastructure Dependencies

1. **Vercel Project Settings:** Production & Preview environment variables (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, `REVALIDATION_SECRET`).
2. **Existing Supabase Project:** PostgreSQL schema (`8` tables + `is_admin()` RLS), Auth admin user (`app_metadata.role = 'admin'` or `ADMIN_EMAIL`), and `portfolio-media` public Storage bucket—preserved strictly read-only during planning/early phases.
3. **FormSubmit Service (`https://formsubmit.co/ajax/...`):** Continues handling Contact inquiries for `settings.email` cleanly.

---

## 3. Open Questions Requiring Confirmation Before Phase 1 Implementation

1. **Media Upload Cap Preference:** Confirm lowering `/api/admin/media` limit to **`4 MB`** directly (simplest, keeps `validateMediaUpload` server magic-byte check intact on Vercel) vs implementing **Supabase signed upload URLs** for files `> 4 MB`.
2. **Production Supabase Live Snapshot:** Confirm whether live Supabase currently contains custom CMS edits/uploads beyond `supabase/seed.sql` that need a read-only JSON export backup prior to Phase 1/4 work.
3. **Preview Branch DB Policy:** Confirm whether Vercel Preview deployments should connect read-only to production Supabase (omitting `SUPABASE_SERVICE_ROLE_KEY` on Preview) or target a separate staging Supabase project during rebuild testing.
4. **Domain Strategy:** Confirm whether production will continue on `ebrahim-amer-v.vercel.app` or bind a custom apex domain (`NEXT_PUBLIC_SITE_URL`) for canonicals/sitemap/OG URLs.
