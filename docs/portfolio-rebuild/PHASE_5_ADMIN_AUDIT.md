# Phase 5 — Admin Dashboard & CMS Audit (Pre-Edit Baseline)

**Audit Scope:** Strictly read-only architectural, UX, responsive, accessibility, data-integrity, and security inspection of all `/dashboard/*` pages and `/api/admin/*` contracts before making any code modifications.
**Data Protection Baseline:** Production Supabase database and `portfolio-media` Storage are treated as **read-only**. As established in [PHASE_1_1_FINAL_VERIFICATION.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/PHASE_1_1_FINAL_VERIFICATION.md), `scratch/supabase-readonly-snapshot-20261205.json` is a partial public-data export (`used_service_role: false`) and not a standalone restorable backup.

---

## 1. Existing Admin Architecture

- **Route Tree (`src/app/dashboard/`):**
  - Shell: `layout.tsx` (`'use client'`) + `dashboard.module.css` wrapped by root `AppProvider` (`src/context/AppContext.tsx`).
  - Public auth entry: `login/page.tsx` (excluded from sidebar shell and edge auth redirect).
  - Protected views:
    - `/dashboard` (`page.tsx`) — Overview & quick navigation
    - `/dashboard/projects` (`projects/page.tsx`) — Projects CRUD & publish/feature controls
    - `/dashboard/hero` (`hero/page.tsx`) — Hero headlines, CTAs, CV & portrait settings
    - `/dashboard/about` (`about/page.tsx`) — Engineering approach narrative & focus blocks
    - `/dashboard/skills` (`skills/page.tsx`) — Two-tab Technical Skills + AI Tools CRUD
    - `/dashboard/experience` (`experience/page.tsx`) — Experience, Education & Certifications CRUD
    - `/dashboard/media` (`media/page.tsx`) — Media asset listing, upload (`<= 4 MB` multipart / `4–8 MB` signed direct), URL copy, delete
    - `/dashboard/settings` (`settings/page.tsx`) — Contact links, global SEO title/description & Supabase setup guide

---

## 2. Preserved Security Boundaries & API Contracts

Verified intact (`GET /dashboard` -> `307 /dashboard/login?redirect=%2Fdashboard`; `/api/admin/projects` & `/api/admin/stats` -> `401`):

1. **Edge Route Gate ([src/proxy.ts](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/proxy.ts)):** Matches `/dashboard/:path*` (excluding `/dashboard/login` and `/dashboard/auth`). Fails closed when Supabase env vars are missing (`error=auth_unavailable`), verifies `supabase.auth.getUser()`, and checks `app_metadata?.role === 'admin'` or `ADMIN_EMAIL` match (`error=unauthorized_account`).
2. **Server Handler Guard ([src/lib/supabase/auth-guard.ts](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/lib/supabase/auth-guard.ts)):** `requireAdminUser()` (`503` unconfigured, `401` unauthenticated, `403` non-admin); mutating methods pass `{ write: true }` enforcing `isPreviewWriteBlocked()` (`VERCEL_ENV === 'preview' && ALLOW_PREVIEW_CMS_WRITES !== 'true'`).
3. **API Request/Response Contracts (`/api/admin/*` — Preserved Unchanged):**
   - `GET /api/admin/stats` -> `{ data: { totalProjects, publishedProjects, draftProjects, totalSkills, totalExperiences, totalCertifications, totalEducation, isConfigured, recentUpdates } }`
   - `GET/POST /api/admin/projects`, `GET/PATCH/DELETE /api/admin/projects/[id]` (`validateProjectUpsertPayload`, `validateProjectPatchPayload`, `revalidatePath('/')` + `/projects/[slug]`)
   - `GET/POST/DELETE /api/admin/skills` (`validateSkillPayload`, `validateDeleteIdPayload`)
   - `GET/POST/DELETE /api/admin/ai-tools` (`validateAIToolPayload`, disallowing `'Sparkles'`)
   - `GET/POST/DELETE /api/admin/experiences` (`validateExperiencePayload`, `validateDeleteIdPayload`)
   - `GET/POST /api/admin/hero` (`validateHeroPayload`, preserves `proof_metrics` & `cv_download_filename`)
   - `GET/POST /api/admin/about` (`validateAboutPayload`)
   - `GET/POST /api/admin/settings` (`validateSettingsPayload`)
   - `GET/POST/DELETE /api/admin/media`, `POST /api/admin/media/sign`, `POST /api/admin/media/complete` (`4 MB` multipart vs `4–8 MB` direct signed upload + server `Range: bytes=0-511` signature check, `.jpg/.jpeg/.png/.webp/.pdf` only, `svg` blocked)

---

## 3. Baseline Findings (Visual, Usability, Data-Integrity, Responsive & Lint)

Observed across source inspection and baseline Chrome captures (`scratch/phase5/before-*.png` on `1440×900` & `360×800`, Dark & Light modes):

1. **[Critical] Broken Light Mode & Off-Brand Neon Styling (`dashboard.module.css`, `login/page.tsx`, all pages):**
   - `dashboard.module.css` and inline styles hardcode dark backgrounds (`#060609`, `#09090f`, `#0d0d14`, `#12121c`), hardcoded white/slate text, and legacy `#00D4FF` cyan glow instead of [tokens.css](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/src/styles/tokens.css) semantic variables.
   - `before-login-1440-light.png` renders a pitch-dark `#0b0b12` card on the `#FAF9F7` light page; `before-overview-1440-light.png` remains stuck at `rgb(6, 6, 9)`; Dashboard header lacks a theme toggle button (despite `useApp().toggleTheme` already wrapping `/dashboard`).
2. **[Critical] Mobile Overflow, Topbar Clipping & Broken Drawer (`360×800` & `<= 900px`):**
   - In `before-overview-360.png`, `.topBar` reaches **`right: 424px`** on a `360px` viewport (clipping `"Live Site"` and `"Preview Portfolio"` off-screen), `.content` uses `padding: 2rem`, and Overview's secondary grid uses `minmax(360px, 1fr)`, forcing horizontal overflow inside `<main>`.
   - Mobile sidebar drawer lacks a backdrop scrim, `Escape` key handler, scroll lock, or internal close button, and its `40×40px` menu button sits under `44×44px` (`mobileMenuBtn` has `border: none`).
   - All multi-column form grids (`hero`, `about`, `settings`, `experience`, `skills`, `projects`) hardcode `grid-template-columns: 1fr 1fr`, squeezing fields on `360px`/`390px` screens.
3. **[High] Silent Data Loss Risk When Editing Existing Records (`projects/page.tsx`, `skills/page.tsx`):**
   - `projects/page.tsx` (`handleSave`) builds a partial payload omitting `brand_name_arabic`, `metrics`, `story`, `challenges`, `outcomes`, and secondary `screenshots[1..]`, causing `POST /api/admin/projects` (`metrics: input.metrics ?? []`, etc.) to **wipe existing case study details** whenever a project is saved in the Dashboard UI.
   - `skills/page.tsx` (`handleSaveAI`) hardcodes `icon_name: 'Terminal'`, overwriting existing icon names (`'Cpu'`), and the Skill Category `<select>` omits the `'ai'` option even though schema allows it.
   - `about/page.tsx` only surfaces `focus_blocks[0..1]`, dropping extra focus pillars (`focus_blocks[2..n]`) if saved.
4. **[High] Overview Fabricated / Hardcoded Display Values (`page.tsx`):**
   - Uses fallback literals (`stats?.totalProjects || 9`, `stats?.totalSkills || 28`, `(stats?.totalExperiences || 2) + (stats?.totalCertifications || 2)`) that mask zero counts or API errors.
   - Displays a static decorative `"System Security: Active"` card and a hardcoded 3-item `"Verified Commercial Platforms"` HTML block while ignoring `stats.recentUpdates` returned by `/api/admin/stats` and omitting error + retry states.
5. **[Moderate] Missing Accessibility, Feedback States & `38` ESLint Warnings:**
   - Modals across `projects`, `skills`, and `experience` use inline overlays with `zIndex: 1000`, lack `role="dialog" aria-modal="true"`, lack `Escape` key closing & focus restoration, and `layout.tsx` always renders static `<h1>Admin Dashboard</h1>` regardless of route + lacks `aria-current="page"`.
   - Forms largely omit explicit `htmlFor` / `id` label bindings; `projects/page.tsx`, `skills/page.tsx`, `experience/page.tsx`, and `media/page.tsx` leave `loading` / `statusMsg` unused or fail silently on `DELETE` / fetch errors (accounting for `38` pre-existing ESLint warnings inside `src/app/dashboard/*`).
   - Delete confirmations use raw browser `confirm()` in `skills`, `experience`, and `media` rather than consistent accessible confirmation dialogs, and Media Library gives no "in-use" reference warning or direct `4 MB` vs `4–8 MB` tier clarity.

---

## 4. Phased Implementation Plan & Files Expected to Change

- **Batch 5.1 — Shell, Theme Parity, Login & Overview:**
  - `src/app/dashboard/dashboard.module.css` (tokenized Light/Dark layout, responsive `topBar` & forms, modal/drawer classes, table/mobile utility styles, reduced motion)
  - `src/app/dashboard/layout.tsx` (theme toggle, `<BrandMark />` without hardcoded neon/PRO clutter, route-aware page title, `aria-current="page"`, accessible mobile drawer backdrop + `Escape`)
  - `src/app/dashboard/login/page.tsx` (`<BrandMark />`, Light/Dark tokenized card, accessible form states)
  - `src/app/dashboard/page.tsx` (remove hardcoded metrics/decorative security card/static platform block; derive strictly from `/api/admin/stats` + live `/api/admin/projects` summary, explicit loading/error/retry/fallback notices)
- **Batch 5.2 — Shared Admin UI & Projects CMS:**
  - Small focused components under `src/components/dashboard/`: `AdminDialog.tsx`, `ConfirmDialog.tsx`, `StatusBanner.tsx`, `AssetPreview.tsx` (shared styles cleanly via tokens / CSS module)
  - `src/app/dashboard/projects/page.tsx` (preserve all fields `brand_name_arabic`, `metrics`, `story`, `challenges`, `outcomes`, full `screenshots[]` gallery editor + Media Library picker modal, validation & error handling, mobile card/table ergonomics, `htmlFor` labels)
- **Batch 5.3 — Skills & AI Tools, Experiences, Hero, About, Settings:**
  - `src/app/dashboard/skills/page.tsx` (add `'ai'` category option, preserve & allow selecting allowed AI `icon_name`, show loading/empty/error/status states, `ConfirmDialog`, eliminate `any` & ESLint warnings)
  - `src/app/dashboard/experience/page.tsx` (show loading/empty/error/status states, `ConfirmDialog`, accessible modal, eliminate `any` & ESLint warnings)
  - `src/app/dashboard/hero/page.tsx` (live `3:4` portrait preview card + aspect guidance, inline `proof_metrics` editor, Media Library picker, responsive `htmlFor` fields)
  - `src/app/dashboard/about/page.tsx` (support dynamic/all existing `focus_blocks`, responsive layout, error states)
  - `src/app/dashboard/settings/page.tsx` (tokenized integration guide card, responsive `1fr 1fr` stacking, clean validation & env-var naming)
- **Batch 5.4 — Media Management UI & Mobile Polish:**
  - `src/app/dashboard/media/page.tsx` (preserve strict `4 MB` / `4–8 MB` signed flow + validation; add loading/empty/error states, cross-referenced "In use" badges from projects/hero before delete, accessible `ConfirmDialog`, `copyTimerRef` cleanup, file size/MIME badge)
- **Batch 5.5 — Full Validation & Final Report:**
  - Verify `npx tsc --noEmit`, `npm run lint`, `npm run build`, live unauthenticated auth/API/preview-write guards on `:3099`, mocked fixture UI checks across all 8 routes & all 7 viewports in Light & Dark modes, and write `docs/portfolio-rebuild/PHASE_5_FINAL_REPORT.md` + update `docs/NOTES.md`.
