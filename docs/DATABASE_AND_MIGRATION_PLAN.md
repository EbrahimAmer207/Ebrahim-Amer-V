# Database & Content Migration Plan (Supabase → Laravel)

**Goal:** Migrate verified portfolio data cleanly from the current Supabase PostgreSQL schema into a normalized Laravel schema—while **purging** fabricated metrics, broken links, beginner template projects, and Laravel/PHP public skill noise.

*(Planning only: No production database or Supabase tables are accessed or modified in this phase.)*

---

## 1. Current Supabase Schema Audit

Inspected from [20261012_init_portfolio_cms.sql](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/supabase/migrations/20261012_init_portfolio_cms.sql), [20261012_harden_admin_rls.sql](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/supabase/migrations/20261012_harden_admin_rls.sql), and [seed.sql](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/supabase/seed.sql):

| Supabase Table | Current Rows (`seed.sql`) | Current Structure | Issues Identified |
|---|---|---|---|
| `hero_content` | 1 | Singleton UUID + `proof_metrics` JSONB | `proof_metrics` claims `"9+ Projects Built"` (stale after project cleanup). |
| `about_content` | 1 | Singleton UUID + `focus_blocks` JSONB | Clean structure; copy needs light tightening in Phase 5. |
| `site_settings` | 1 | Singleton UUID (`email`, `phone`, `location`, `linkedin_url`, `github_url`, `site_title`, `meta_description`) | Not read by `layout.tsx` yet; needs `canonical_url`, `og_image_url`, `cv_url` centralization. |
| `projects` | 9 | Flat table with `JSONB` arrays (`tech`, `metrics`, `story`, `challenges`, `outcomes`, `screenshots`) | **6 of 9 rows are unverified/template/meta projects** (`luxe-ecommerce`, `aetheria-estate`, `apex-ecommerce`, `nexus-dashboard`, `nimbus-weather` with `pets-cmsq.vercel.app`, `supabase-portfolio`). |
| `skills` | 29 | Flat table (`category` check: `languages/frontend/backend/tools/ai`, `level`) | Contains `Laravel`, `PHP`, `MySQL`, `Bootstrap 5`, `Google Antigravity`, `ChatGPT` diluting Front-End focus. |
| `ai_tools` | 5 | Separate table (`Google Antigravity`, `ChatGPT`, etc.) | Unnecessary 5-card section that weakens senior Front-End perception. |
| `experiences` | 5 | Single table (`experience`, `education`, `certification`) | Contains `Laravel Backend Diploma` + **2 broken 404 `cert_url` paths** (`/Files/Ebrahim Abdelmonem Ebrahim*.pdf`). |
| `media_assets` | 0 | Tracks uploads in `portfolio-media` bucket | Missing `width`, `height`, `alt_text`, `disk` metadata. |
| `auth.users` | Admin user | Supabase Auth JWT (`app_metadata.role` / email) | Needs clean migration to Laravel `users` table (admin creates new password hash; never migrate raw tokens). |

---

## 2. Proposed Laravel Database Schema

Target database: **PostgreSQL 16** (or MySQL 8.0+ with native `JSON` columns).

### 2.1 Core Tables & Relationships

1. **`users`**
   - `id` (bigint PK / UUID), `name`, `email` (unique), `password` (bcrypt/argon2id), `is_admin` (boolean default `false`), `remember_token`, `timestamps`.
2. **`site_settings`** (Singleton, 1 row)
   - `id`, `site_name`, `site_title`, `meta_description`, `canonical_url`, `og_image_url`, `email`, `phone`, `location`, `github_url`, `linkedin_url`, `cv_asset_id` (nullable FK -> `media_assets`), `availability_status`, `timestamps`.
3. **`hero_contents`** (Singleton, 1 row)
   - `id`, `badge_text`, `title_line_1`, `title_line_2`, `title_line_3`, `description`, `primary_cta_label`, `primary_cta_target`, `secondary_cta_label`, `secondary_cta_target`, `profile_image_id` (nullable FK -> `media_assets`), `profile_image_url`, `proof_metrics` (JSON), `timestamps`.
4. **`about_contents`** (Singleton, 1 row)
   - `id`, `eyebrow`, `title`, `summary_lead`, `paragraph_1`, `paragraph_2`, `focus_blocks` (JSON), `timestamps`.
5. **`project_categories`** *(New — optional lightweight lookup for filtering & clean taxonomy)*
   - `id`, `slug` (unique), `name`, `display_order`, `timestamps`.
6. **`projects`**
   - `id` (UUID or bigIncrements), `category_id` (nullable FK -> `project_categories`), `slug` (unique, indexed), `title`, `category_label`, `brand_name_arabic` (nullable), `tagline`, `description`, `long_description`, `role_summary`, `demo_url` (nullable), `code_url` (nullable), `is_private_code` (boolean), `project_type` (`enum: commercial, open_source`), `tech_stack` (JSON array), `highlights` (JSON array), `story` (JSON `{ context, challenge, architecture, outcome }`), `challenges` (JSON), `contributions` (JSON), `seo_title` (nullable), `seo_description` (nullable), `featured` (boolean, indexed), `is_published` (boolean, indexed), `display_order` (integer, indexed), `published_at` (timestamp nullable), `timestamps`, `softDeletes`.
7. **`project_media`** *(Normalized pivot replacing brittle `screenshots` JSON paths — `projects` `hasMany` via ordered pivot)*
   - `id`, `project_id` (FK cascade), `media_asset_id` (FK cascade), `caption`, `alt_text`, `is_cover` (boolean), `display_order`, `timestamps`.
8. **`skills`**
   - `id`, `name`, `category` (`languages`, `frontend`, `ui_systems`, `state_data`, `tooling_perf` — removing `backend`/`ai` bloat or keeping `apis_storage`), `proficiency` (`core`, `working`), `icon_key`, `display_order`, `is_visible` (boolean), `timestamps`.
9. **`experiences`**
   - `id`, `type` (`experience`, `education`, `credential`), `title`, `role_or_degree`, `organization`, `date_range`, `description`, `credential_url` (nullable), `display_order`, `is_visible` (boolean), `timestamps`.
10. **`media_assets`**
    - `id`, `filename`, `disk` (`r2` / `public`), `storage_path`, `public_url`, `mime_type`, `size_bytes`, `width` (nullable), `height` (nullable), `alt_text` (nullable), `timestamps`.
11. **`contact_submissions`** *(New — stores validated inquiries alongside email alerts so recruiter messages are never lost)*
    - `id`, `sender_name`, `sender_email`, `message`, `status` (`new`, `read`, `archived`), `ip_hash` (privacy-safe hash for audit), `timestamps`.

---

## 3. Supabase → Laravel Data Mapping & Content Curation Rules

### 3.1 Projects Migration Disposition (Strict Anti-Fabrication Filter)

| Supabase `slug` | Disposition | Target Laravel `project_type` / Action |
|---|---|---|
| `growfet` | **MIGRATE (Featured #1)** | `commercial`, `is_published = true`, `featured = true`. Preserve verified facts (React 19, Vite, RTL/LTR bilingual routing, TanStack Query, trainee showcase & admin interfaces). Replace generic `"Production Live"` pills if needed with verified architecture tags. |
| `rashet-etr` | **MIGRATE (Featured #2)** | `commercial`, `is_published = true`, `featured = true`. Preserve verified facts (React 19, Vite, SQLite WASM, IndexedDB persistence, Swiper, Arabic RTL checkout). |
| `growfet-tech` | **MIGRATE (Featured #3)** | `commercial`, `is_published = true`, `featured = true`. Preserve verified facts (React 19, TypeScript, CSS Modules, CSS Design Tokens, Command Palette, Cost Estimator, GA4). |
| `luxe-ecommerce` | **DO NOT MIGRATE** *(Archive/Drop)* | Empty URLs, `ASTER` screenshot, unverified Lighthouse/CLS claims. Replace later with a real open-source Next.js + TS project. |
| `aetheria-estate` | **DO NOT MIGRATE** | Contains Lorem Ipsum screenshot + inflated metrics. |
| `apex-ecommerce` | **DO NOT MIGRATE** | Vanilla JS FakeStoreAPI student exercise. |
| `nexus-dashboard` | **DO NOT MIGRATE** | Vanilla JS + Bootstrap mock. Replace later with real open-source Next.js + TS dashboard. |
| `nimbus-weather` | **DO NOT MIGRATE** | Broken `pets-cmsq.vercel.app` link + tutorial app. |
| `supabase-portfolio` | **DO NOT MIGRATE** | Redundant meta-project (older version of this portfolio). |

### 3.2 Skills, AI Tools & Experience Mapping
- **`ai_tools` table:** **Retire (`0` rows migrated)**. Do not create an `ai_tools` table in Laravel; keep focus on Front-End Engineering.
- **`skills` table:** Migrate only Front-End relevant & CS-core skills (`JavaScript ES6+`, `TypeScript`, `React.js (v19)`, `Next.js (App Router)`, `HTML5 & CSS3`, `CSS Modules / Design Tokens`, `Tailwind CSS`, `TanStack Query`, `Redux Toolkit`, `Context API`, `SQLite WASM`, `IndexedDB`, `RESTful APIs`, `Vite`, `Git & GitHub`, `Web Performance & A11y`, `Data Structures & Algorithms`). **Exclude:** `Laravel`, `PHP`, `MySQL`, `Bootstrap 5`, `jQuery`, `Google Antigravity`, `ChatGPT`.
- **`experiences` table:**
  - Keep `Egypt Digital Pioneers Initiative (DEPI)` and `NTI Creativa Initiative` (set `credential_url = NULL` unless real PDFs are provided).
  - Keep `Mansoura University (B.Sc. Computer Science, 2022–2026)` and `React.js Advanced Diploma (T-Square Academy)`.
  - **Exclude** `Laravel Backend Diploma` from public `experiences` (to avoid Laravel developer positioning).
- **`hero_contents`:** Update `proof_metrics` from `"9+ Projects Built"` to verified factual anchors (e.g., `"3 Live Commercial Apps"`, `"CS '26 Mansoura Univ."`, `"React · Next.js · TS"`).

---

## 4. Migration Order, Backups & Rollback Strategy

### Step-by-Step Execution Order
1. **Backup Current State:**
   - Export full Supabase PostgreSQL dump (`pg_dump` / JSON export of all 8 tables) and copy `public/Img/` + `public/Files/` + `portfolio-media` bucket objects into an encrypted/offline backup folder before touching anything.
2. **Provision Laravel Schema & Seeders:**
   - Run Laravel migrations (`php artisan migrate`).
   - Run `AdminUserSeeder` (creates admin user via env-configured email & hashed password—never hardcoded in git).
3. **Transform & Import Curated Data:**
   - Run a deterministic `ImportCuratedPortfolioCommand` reading a sanitized JSON export (from Supabase or `seed.sql`) filtered by the exact curation rules in Section 3.
   - Convert kept screenshots (`image copy.png`, `image.png`, `image copy 2.png`, `profile.jpg`) to clean named WebP assets (`growfet-cover.webp`, `rashet-etr-cover.webp`, `growfet-tech-cover.webp`, `ebrahim-profile.webp`) and register them in `media_assets` + `project_media`.
4. **Integrity Verification Checks:**
   - Row-count assertions: `hero_contents == 1`, `about_contents == 1`, `site_settings == 1`, `projects == 3` (prior to adding new open-source builds), all `project_media` foreign keys valid, every `public_url` returns HTTP `200`, zero URLs contain `pets-cmsq` or `404` PDF paths, zero `Laravel`/`ChatGPT` rows visible publicly.
5. **Cutover & Rollback Strategy:**
   - Keep the existing Next.js + Supabase deployment live on a fallback branch/environment during Laravel staging validation.
   - Switch Next.js `DATA_SOURCE` / `LARAVEL_API_URL` environment variables only after staging passes full E2E checks.
   - **Rollback:** Point DNS / Vercel env back to the prior Supabase-backed Next.js deployment tag within `< 2 minutes`; restore database from the Step 1 snapshot if needed. Zero destructive writes occur on Supabase during cutover.
