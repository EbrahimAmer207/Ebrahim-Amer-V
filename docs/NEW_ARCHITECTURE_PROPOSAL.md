# Target Technical Architecture Proposal: Laravel Backend + React Frontend

**Decision Summary:** Use **Laravel 11/12 (REST API + Sanctum + CMS Backend)** paired with **Next.js (App Router, TypeScript)** as the frontend consuming Laravel APIs via **ISR + On-Demand Cache Revalidation**.

---

## 1. Frontend Research & Comparison: React + Vite SPA vs. Next.js

Because the backend is moving to **Laravel**, two viable React frontend architectures exist:
- **Option A:** Pure **React + Vite SPA** (Client-Side Rendered) consuming Laravel JSON APIs.
- **Option B:** **Next.js (App Router)** consuming Laravel JSON APIs via Server Components, SSG/ISR, and on-demand webhook revalidation.

### Head-to-Head Technical Evaluation

| Criterion | Option A: React + Vite SPA | Option B: Next.js (App Router) + Laravel API | Winner |
|---|---|---|---|
| **SEO & Social Sharing** | Ships an empty `<div id="root"></div>` HTML shell. Dynamic routes like `/projects/rashet-etr` lack per-project `<title>`, `<meta>`, and Open Graph previews for LinkedIn/Slack/crawlers unless complex prerendering or Laravel SSR injection is added. | Native Server Components + `generateMetadata()`, `sitemap.ts`, `robots.ts`, and Schema.org JSON-LD rendered directly into static/ISR HTML per project slug. | **Next.js** |
| **Rendering & LCP Performance** | Waterfall on cold load: `Download HTML` -> `Download JS bundle` -> `Parse React` -> `Fetch Laravel /api/v1/portfolio` -> `Paint Hero`. Even fast APIs add 150–400ms client waterfall after JS execution. | **Zero client API waterfall on public visits.** HTML + Hero + Case Study prose are pre-rendered at build/ISR edge (`TTFB < 100ms`, `LCP < 1.2s`). Laravel isn't even hit on normal visitor traffic! | **Next.js** |
| **Image & Font Optimization** | Manual `<picture>` / WebP pipeline and manual `<link rel="preload">` font wiring. | Built-in `next/image` (AVIF/WebP, responsive `srcset`, CLS-safe `sizes`) and `next/font` (self-hosted zero-CLS subsetted fonts). | **Next.js** |
| **Professional Positioning** | Proves React + Vite (already shown in Growfet/Rashet Etr), but **drops Next.js from live production proof** on your own flagship portfolio. | **Directly showcases Next.js App Router, React 19, TypeScript, Server Components, and ISR**—the exact top-priority stack requested by recruiters. | **Next.js** |
| **Maintainability & Code Reuse** | Simpler mental model (pure CSR, single runtime), easy React Router setup. | Existing repository is **already Next.js 16 + TypeScript**. Reusing Next.js avoids rewriting routing/image/font infrastructure while cleanly replacing Supabase fetchers with a typed Laravel API client. | **Next.js** |
| **Deployment Complexity** | Static files hosted anywhere (Vercel, Cloudflare Pages, or served straight from Laravel's `public/`). | Two deployments: Next.js on Vercel (or Node host) + Laravel API on PHP host. Slightly more moving parts (CORS/webhook secret), easily automated. | **Vite SPA** *(marginally simpler)* |
| **Hosting Cost** | \$0 static frontend + PHP hosting for Laravel. | \$0 Next.js frontend on Vercel Hobby (or low-cost Node/VPS alongside Laravel) + PHP hosting for Laravel. | **Tie** *(effectively \$0 frontend)* |

### Recommendation
**Choose Option B: Next.js (App Router, TypeScript) consuming Laravel REST APIs.**  
**Why:** For a **developer portfolio** whose primary visitors are technical recruiters, engineering managers, and search crawlers—and whose core positioning targets **React.js + Next.js + TypeScript**—client-only Vite SPA introduces unnecessary SEO/LCP waterfalls and sacrifices live Next.js proof. Using Next.js with **ISR + Laravel Webhook Revalidation** delivers static-speed edge HTML while keeping Laravel cleanly decoupled as the CMS and persistence engine.

---

## 2. System Architecture & Data Flow

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    PUBLIC VISITOR / RECRUITER / CRAWLER                 │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ HTTPS (Edge Cached HTML, <100ms TTFB)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│              NEXT.JS APP ROUTER FRONTEND (Vercel / Edge CDN)            │
│                                                                         │
│  Public Routes (Server Components + ISR + Tag Revalidation):            │
│   ├── /                      (Portfolio Landing)                        │
│   ├── /projects/[slug]       (Deep Engineering Case Studies)            │
│   ├── /sitemap.xml & /robots.txt                                        │
│                                                                         │
│  Admin CMS Portal (/dashboard/* — Client SPA Island via Sanctum/BFF):   │
│   └── /dashboard/* -> Next.js BFF / Auth Cookie -> Laravel Admin APIs   │
└───────────────┬─────────────────────────────────────────▲───────────────┘
                │                                         │
                │ 1. Build / ISR Fetch (Public JSON)      │ 3. Webhook POST
                │    GET /api/v1/public/*                 │    /api/revalidate
                ▼                                         │    (HMAC/Secret)
┌─────────────────────────────────────────────────────────┴───────────────┐
│                  LARAVEL 11/12 API & CMS BACKEND (PHP 8.3+)             │
│                                                                         │
│  ├── /api/v1/public/*   (Read-only, ETag / Cache-Control, Rate-limited) │
│  ├── /api/v1/auth/*     (Sanctum Login/Logout/Me, Throttled)            │
│  ├── /api/v1/admin/*    (Sanctum + AdminPolicy + FormRequests)          │
│  ├── /api/v1/contact    (Validated + Honeypot + Rate-limited + Mail/DB) │
│  └── Storage Disk       (Public/S3-compatible Media + WebP Derivatives) │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
                      ┌──────────────────────────┐
                      │   PostgreSQL / MySQL DB  │
                      └──────────────────────────┘
```

### Key Boundary Rule (Public vs. Admin)
- **Public Visitor Traffic:** Next.js Server Components call `GET /api/v1/public/portfolio` and `GET /api/v1/public/projects/{slug}` using **Next.js `fetch(..., { next: { tags: ['portfolio', 'project:<slug>'], revalidate: 300 } })`** (no user cookies!). Visitor browsers **never** hit Laravel directly for portfolio content—only for `POST /api/v1/contact` (via a Next.js Route Handler proxy or direct CORS-protected endpoint).
- **Admin CMS Traffic:** Admin mutations in `/dashboard/*` authenticate via Laravel Sanctum (or Next.js BFF holding an HttpOnly session token) and call `/api/v1/admin/*`. Every successful Laravel CMS mutation dispatches an asynchronous/queued webhook to Next.js `POST /api/revalidate` (signed with HMAC/Bearer secret) to purge cache tags immediately.

---

## 3. Laravel Backend Architecture

### 3.1 Stack & Conventions
- **Framework:** Laravel 11.x or 12.x on PHP 8.3+.
- **API Style:** Strict RESTful JSON API versioned under `/api/v1`.
- **Database:** PostgreSQL (recommended for clean UUID/JSONB parity with Supabase) or MySQL 8.0+.
- **Authentication:** **Laravel Sanctum**
  - First-party SPA cookie auth (if hosted on shared parent domain e.g. `api.ebrahimamer.dev` + `ebrahimamer.dev`) **or** scoped Sanctum Personal Access Tokens proxied cleanly through Next.js HttpOnly cookies (recommended when frontend is on `*.vercel.app` and Laravel is on a separate origin—avoids third-party cookie rejections in Safari/Chrome!).
- **Authorization:** Dedicated `AdminOnly` middleware + `User` `is_admin` / role check (`Gate::define('access-cms', ...)`), failing closed (`401` unauthenticated, `403` non-admin).

### 3.2 RESTful API Endpoints (`/api/v1`)

#### Public Read Endpoints (No Auth, Cacheable, Throttled `120/min`)
- `GET /api/v1/public/bootstrap` — Aggregated payload for `/` (`hero`, `about`, `site_settings`, `featured_projects`, `skills`, `experiences`) in **1 HTTP roundtrip** instead of 7!
- `GET /api/v1/public/projects` — Published projects ordered by `display_order`.
- `GET /api/v1/public/projects/{slug}` — Full case study payload (`404` JSON if unpublished/missing).
- `POST /api/v1/public/contact` — Contact form submission (validated, honeypot field, rate-limited `5/15min` per IP, stores record + sends notification email via Laravel Mail/Queue).

#### Auth Endpoints (Throttled `5/min` on login)
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout` (`auth:sanctum`)
- `GET /api/v1/auth/me` (`auth:sanctum`)

#### Admin CMS Endpoints (`auth:sanctum` + `can:access-cms`)
- `GET /api/v1/admin/stats`
- `GET|PUT /api/v1/admin/hero`
- `GET|PUT /api/v1/admin/about`
- `GET|PUT /api/v1/admin/settings`
- `apiResource /api/v1/admin/projects` (`GET`, `POST`, `GET /{id}`, `PUT/PATCH /{id}`, `DELETE /{id}`) + `PATCH /api/v1/admin/projects/reorder`
- `apiResource /api/v1/admin/skills` (excluding `show`)
- `apiResource /api/v1/admin/experiences` (excluding `show`)
- `GET|POST|DELETE /api/v1/admin/media`
- `GET|PATCH /api/v1/admin/contact-messages` (read/archive incoming recruiter inquiries!)

### 3.3 Cross-Cutting Laravel Patterns
- **Validation:** Every write endpoint uses a dedicated `FormRequest` (e.g., `StoreProjectRequest`, `UpdateProjectRequest`, `UploadMediaRequest`) with explicit allowlisted fields and a custom `SafeUrl` validation rule (`https://`, `http://`, or relative `/...` only).
- **Serialization:** Every endpoint returns standardized `JsonResource` classes (`ProjectResource`, `ProjectSummaryResource`, `HeroResource`, etc.) inside a consistent envelope `{ "data": ..., "meta": ... }`.
- **Error Handling:** Central JSON exception rendering in `bootstrap/app.php` returning RFC-friendly error shapes (`{ "message": "...", "errors": {...} }`)—never exposing SQL traces in production (`APP_DEBUG=false`).
- **Media Storage:** Laravel Filesystem (`s3` / Cloudflare R2 / public disk symlink) storing validated JPEG/PNG/WebP/PDF files (max 5–8 MB; **no SVG uploads**). Images generate/serve optimized dimensions and track `width`, `height`, `mime_type`, `size_bytes` in `media_assets`.
- **Cache Revalidation:** An Eloquent Observer or Service triggers `RevalidateFrontendJob` on CMS save, posting `{ tags: [...] }` with `X-Revalidation-Signature` (HMAC-SHA256) to Next.js.
- **API Documentation:** OpenAPI 3.1 spec auto-generated or maintained via Scramble / Scribe (disabled or auth-gated in production if internal).

### 3.4 Recommended Laravel Folder Structure (`backend/`)
```text
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/V1/
│   │   │   ├── Public/ (PortfolioBootstrapController, ProjectController, ContactController)
│   │   │   ├── Auth/   (AuthController)
│   │   │   └── Admin/  (DashboardStatsController, ProjectController, HeroController, ...)
│   │   ├── Middleware/ (EnsureUserIsAdmin.php)
│   │   ├── Requests/   (StoreProjectRequest, UpdateProjectRequest, StoreContactRequest, ...)
│   │   └── Resources/  (ProjectResource, ProjectSummaryResource, ExperienceResource, ...)
│   ├── Models/         (User, Project, Skill, Experience, HeroContent, AboutContent, SiteSetting, MediaAsset, ContactMessage)
│   ├── Observers/      (CmsCacheInvalidationObserver)
│   ├── Jobs/           (TriggerFrontendRevalidation.php)
│   ├── Rules/          (SafeUrl.php)
│   └── Services/       (MediaUploadService.php, SlugService.php)
├── database/
│   ├── migrations/
│   └── seeders/
├── routes/
│   └── api.php
└── tests/
    └── Feature/Api/V1/ (PublicApiTest, AdminAuthTest, ProjectCrudTest, MediaUploadTest, ContactTest)
```

---

## 4. React / Next.js Frontend Architecture (`frontend/` or refactored `src/`)

### 4.1 Architectural Principles
- **Server-First Rendering:** Public pages (`/`, `/projects/[slug]`) are **Server Components**. Interactive controls (navigation drawer, theme toggle, `⌘K` palette, skill category filter, contact form) are small leaf Client Components (`'use client'`).
- **Feature-Based Modularity:**
```text
src/
├── app/
│   ├── layout.tsx               (Root metadata, fonts, theme script, zero heavy canvas)
│   ├── page.tsx                 (ISR Server Component calling getPortfolioBootstrap())
│   ├── projects/[slug]/page.tsx (SSG/ISR Case Study)
│   ├── robots.ts & sitemap.ts
│   ├── api/
│   │   ├── revalidate/route.ts  (HMAC-verified tag revalidation)
│   │   └── auth/[...]/route.ts  (Optional HttpOnly Sanctum token proxy for /dashboard)
│   └── dashboard/...            (Modular CMS Admin UI)
├── features/
│   ├── portfolio/               (Hero, ProjectsGrid, CaseStudyView, About, Experience, Skills, Contact)
│   ├── command-palette/         (Accessible ARIA listbox + focus trap)
│   ├── navigation/              (Header, MobileDrawer, Footer)
│   └── dashboard/               (Shared AdminDataTable, FormField, StatusToast, useAdminMutation)
├── components/ui/               (Design system primitives: Button, Badge, Card, Input, Modal, SectionHeader)
├── lib/
│   ├── api/                     (client.ts, endpoints.ts, portfolio.ts, admin.ts, errors.ts)
│   └── validation/              (Shared TS schemas)
├── styles/
│   ├── tokens.css               (Light + Dark semantic CSS variables)
│   └── globals.css              (Reset, typography, focus-visible, reduced-motion)
└── types/                       (Strict TypeScript interfaces matching Laravel JsonResources)
```
- **Centralized API Client (`src/lib/api/client.ts`):** Typed wrapper around `fetch` with base URL env validation (`LARAVEL_API_URL` server-side, `NEXT_PUBLIC_API_URL` if needed), timeout (`AbortSignal.timeout`), structured `ApiError` normalization, and Next.js cache tags (`next: { tags, revalidate }`).
- **Explicit UI States:** Every async CMS view and interactive form implements dedicated `Skeleton` loading, `EmptyState`, and inline `ErrorAlert` components (zero `window.alert()`).

---

## 5. Deployment & Hosting Comparison

| Layer | Recommended Hosting | Cost Tier | Justification |
|---|---|---|---|
| **Next.js Frontend** | **Vercel** | Hobby (\$0) / Pro | Zero-config Next.js 16 ISR, automatic AVIF/WebP image CDN, global edge caching, preview deployments per PR. |
| **Laravel API + DB** | **Railway / Render / DigitalOcean Droplet (Laravel Forge or Coolify) / Hostinger VPS** | ~\$5–\$12/mo | Managed PHP 8.3 + PostgreSQL/MySQL + Redis queue worker + cron scheduler on a single predictable container/VPS. |
| **Media Storage** | **Cloudflare R2** (S3-compatible) or Laravel local disk + CDN | \$0 (R2 10 GB free tier, zero egress) | Eliminates ephemeral container filesystem loss on redeploy; fast global delivery for `next/image`. |

*(Note: Never host Laravel on serverless Vercel PHP adapters for production CMS/queues—use a persistent PHP container/VPS.)*
