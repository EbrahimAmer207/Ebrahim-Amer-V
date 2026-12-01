# Project Map — Current Codebase Architecture & Boundaries

**Purpose:** Reusable, token-efficient map of the existing repository so agents do not need to scan the full workspace before making targeted changes.  
**Last Verified:** 2026-11-29 (via source inspection, `npm run build`, `npx tsc --noEmit`, `npm run lint`, and live runtime inspection).

---

## 1. Tech Stack & Root Configuration

| File | Role | Key Facts |
|---|---|---|
| `package.json` | Manifest (`"name": "temp-project"`) | Next.js `16.2.9`, React `19.2.4`, TypeScript `^5`, Framer Motion `^12.41.0`, Lucide React `^1.21.0`, `@supabase/supabase-js` `^2.49.1`, `@supabase/ssr` `^0.6.1`, unused `gsap` `^3.15.0`. |
| `next.config.ts` | Next.js configuration | `images.remotePatterns` permits `**.supabase.co` and wildcard `https://**`. |
| `tsconfig.json` | TypeScript config | `strict: true`, `@/* -> ./src/*`, `jsx: react-jsx`. |
| `eslint.config.mjs` | ESLint 9 flat config | Uses `nextVitals` + `nextTs`; downgrades `no-explicit-any` and `no-unused-vars` to `warn`; disables `react-hooks/set-state-in-effect`. |
| `.env.local` | Local environment (gitignored) | Variable names present: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `REVALIDATION_SECRET`. |
| `.env.example` | Env template | Contains project Supabase URL and default `REVALIDATION_SECRET` string. |
| `AGENTS.md` / `CLAUDE.md` | Agent instructions | `AGENTS.md` preserves Next.js 16 warning block + points to `.agents/` & `docs/NOTES.md`. `CLAUDE.md` imports `@AGENTS.md`. |

---

## 2. Entry Points & Routing Map

### 2.1 Request Proxy
- `src/proxy.ts` (`matcher: ['/dashboard/:path*']`): Next.js 16 middleware replacement. Checks Supabase auth session via `createServerClient`, skips `/dashboard/login` and `/dashboard/auth`, validates admin claim or email (`ADMIN_EMAIL` fallback `'himaamer937@gmail.com'`), **but currently fails open** (`NextResponse.next()`) if Supabase env vars are unconfigured.

### 2.2 Public Routes
| Route | File | Build Type | Notes |
|---|---|---|---|
| `/` | `src/app/page.tsx` | `ƒ (Dynamic)` *(bug: `revalidate = 60` broken by `cookies()`)* | Fetches 7 datasets in parallel (`getPublic*`) and passes `initialData` to `PortfolioClient`. |
| `/projects/[slug]` | `src/app/projects/[slug]/page.tsx` | `ƒ (Dynamic)` *(bug: `generateStaticParams` broken by `cookies()`)* | Fetches single project via `getPublicProjectBySlug(slug)` and renders `CaseStudyClient`. |
| `/robots.txt` | *Missing* | `404` | No `src/app/robots.ts`. |
| `/sitemap.xml` | *Missing* | `404` | No `src/app/sitemap.ts`. |

### 2.3 Admin Dashboard Routes (`/dashboard/*` — Client-Rendered)
- `src/app/dashboard/layout.tsx`: Fixed sidebar + top bar shell (`dashboard.module.css`). Mobile menu toggle has inline `display: 'none'`.
- `src/app/dashboard/login/page.tsx`: Email/password Supabase Auth login (exposes admin email publicly in UI + hardcoded client check).
- `src/app/dashboard/page.tsx`: Overview stats (`GET /api/admin/stats`).
- `src/app/dashboard/projects/page.tsx`: 689-line project CRUD UI.
- `src/app/dashboard/hero/page.tsx`: Hero text, CTAs, CV URL, profile photo, proof metrics.
- `src/app/dashboard/about/page.tsx`: Bio paragraphs and focus blocks.
- `src/app/dashboard/skills/page.tsx`: Skills + AI tools CRUD.
- `src/app/dashboard/experience/page.tsx`: Experiences, education, certifications CRUD.
- `src/app/dashboard/media/page.tsx`: Upload/delete files to Supabase `portfolio-media` bucket + built-in `/Img/*` list.
- `src/app/dashboard/settings/page.tsx`: Contact info, social URLs, `site_title`, `meta_description` (note: `layout.tsx` does not read `site_settings` yet).

### 2.4 API Routes (`src/app/api/*`)
All `/api/admin/*` routes call `requireAdminUser()` (`src/lib/supabase/auth-guard.ts`), which currently **fails open** if Supabase env vars are missing and returns `401` for both `401` and `403` cases.

| Endpoint | Methods | Purpose / Key Risk |
|---|---|---|
| `/api/admin/projects` | `GET`, `POST` | List/create/update projects; sanitizes slug; revalidates `/` and `/projects/[slug]`. |
| `/api/admin/projects/[id]` | `GET`, `DELETE`, `PATCH` | `PATCH` spreads raw `req.json()` directly into `.update()` (mass assignment risk). |
| `/api/admin/hero` | `GET`, `POST` | Singleton upsert on `hero_content`; revalidates `/`. |
| `/api/admin/about` | `GET`, `POST` | Singleton upsert on `about_content`; revalidates `/`. |
| `/api/admin/skills` | `GET`, `POST`, `DELETE` | CRUD on `skills`; revalidates `/`. |
| `/api/admin/ai-tools` | `GET`, `POST`, `DELETE` | CRUD on `ai_tools`; revalidates `/`. |
| `/api/admin/experiences` | `GET`, `POST`, `DELETE` | CRUD on `experiences`; revalidates `/`. |
| `/api/admin/settings` | `GET`, `POST` | Singleton upsert on `site_settings`; revalidates `/`. |
| `/api/admin/media` | `GET`, `POST`, `DELETE` | Upload/delete in Supabase `portfolio-media` bucket (8 MB limit; currently permits `image/svg+xml`). |
| `/api/admin/stats` | `GET` | Aggregated counts for dashboard overview. |
| `/api/revalidate` | `POST` | On-demand `revalidatePath(path)` with hardcoded fallback secret `'ebrahim-portfolio-cms-revalidate-secret-2026'`. |

---

## 3. Data Flow & Application Component Tree

```text
RootLayout (src/app/layout.tsx)
 ├── <Background3D />          (Global fixed <canvas> O(N^2) loop across ALL routes)
 └── <AppProvider>             (src/context/AppContext.tsx: theme, Ctrl+K state)
      └── <PageTransition>     (Render-time state mutation curtain overlay)
           └── Home (src/app/page.tsx - Server Component)
                └── getPublic* (src/lib/supabase/data.ts -> server.ts cookies() -> Supabase or fallback*)
                └── <PortfolioClient> ('use client' monolith)
                     ├── <Loader />           (Blocks <main> for 2,000ms + 800ms exit)
                     ├── <CustomCursor />     (Desktop only, sets cursor: none !important)
                     ├── <CommandPalette />   (Ctrl+K modal; z-index 999 < MobileNav 9999)
                     ├── <Navigation />       (+ <MobileNavigation />)
                     ├── <main>
                     │    ├── <Hero />                 (useMousePosition -> 60fps re-renders)
                     │    ├── <ProjectShowcase />      (3 featured + View More 6 + 3 archive)
                     │    ├── <Expertise />            (Uses useScrollReveal without 'use client')
                     │    ├── <Process />
                     │    ├── <About />                (Renders fake LighthouseMeter + GithubActivity)
                     │    ├── <Experience />           (Uses useScrollReveal; 404 cert links)
                     │    ├── <InteractiveSkills />    (Dual marquee + 5 AI Tool cards)
                     │    ├── <Availability />
                     │    └── <Contact />              (Posts to formsubmit.co; uses alert())
                     └── <Footer />
```

---

## 4. Database Schema & External Services

### 4.1 Supabase PostgreSQL Tables (`supabase/migrations/20261012_init_portfolio_cms.sql`)
- `hero_content` (singleton, 1 seeded row)
- `about_content` (singleton, 1 seeded row)
- `site_settings` (singleton, 1 seeded row)
- `projects` (9 seeded rows; `tech`, `metrics`, `story`, `challenges`, `outcomes`, `screenshots` stored as `JSONB`)
- `skills` (29 seeded rows; categories: `languages`, `frontend`, `backend`, `tools`, `ai`)
- `ai_tools` (5 seeded rows)
- `experiences` (5 seeded rows; types: `experience`, `education`, `certification`)
- `media_assets` (0 seeded rows; tracks files in Storage bucket `portfolio-media`)
- **RLS (`20261012_harden_admin_rls.sql`):** Public `SELECT` on published/visible rows; `public.is_admin()` (`SECURITY DEFINER`) restricts `ALL` writes and `storage.objects` mutations to admin JWT (`app_metadata.role = 'admin'` or admin email).

### 4.2 External Integrations
- **Supabase:** PostgreSQL, Auth, Storage (`portfolio-media`).
- **FormSubmit (`https://formsubmit.co/ajax/<email>`):** Client-side contact form submission in `Contact.tsx`.
- **Google Fonts (`next/font/google`):** `Geist`, `Geist_Mono` (currently `preload: false`).
- **Vercel:** Target frontend hosting (`ebrahim-amer.vercel.app` in `layout.tsx`, `ebrahim-amer-v.vercel.app` in `README.md`).

---

## 5. Static Assets & Dead Code Inventory
- **Unused Dependencies / Files:** `gsap` in `package.json`, `src/components/ui/BrowserFrame.tsx` + `.module.css`, `src/app/page.module.css`, `public/CSS/style.css` (77.6 KB), `public/{file,globe,next,vercel,window}.svg`.
- **PDFs (`public/Files/`):** Only `EBRAHIM_ABDELMONEM_CV.pdf` (87 KB) exists. Missing (404): `Ebrahim_Amer_CV.pdf` (`CommandPalette.tsx`), `Ebrahim Abdelmonem Ebrahim.pdf`, `Ebrahim Abdelmonem Ebrahim Ebrahim.pdf` (`Experience.tsx` / `data.ts` / `seed.sql`).
- **Images (`public/Img/`):** 13 files (~11.2 MB total), including 2.8 MB (`2.png`), 2.4 MB (`1.png`), 1.36 MB (`pato.png`), plus template/placeholder screenshots (`4.png`, `luxe-ecommerce.png`, `fake.png`, `we.png`, `Dash.png`, `port.png`).

---

## 6. Top Technical Risks Summary
1. `cookies()` in `server.ts` disables ISR → **7.4–9.6s TTFB** and **11.35s LCP** alongside the 2s `Loader`.
2. Fail-open auth in `auth-guard.ts` / `proxy.ts`, hardcoded `REVALIDATION_SECRET`, `PATCH` mass assignment, and local OAuth path in `scripts/supabase-mcp-client.js`.
3. Fabricated metrics/widgets (`LighthouseMeter`, `GithubActivity`) and placeholder/404 project entries erode recruiter trust.
4. Global `!important` CSS overrides in `globals.css`, stripped `:focus-visible` outlines, 3.41:1 footer contrast, and `5×5px` mobile touch targets.
