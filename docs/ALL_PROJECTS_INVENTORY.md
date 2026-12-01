# Full Device Project Discovery & Inventory

**Audit Date:** 2026-11-29 (Live URL & Git authorship addendum verified 2026-12-01)  
**Audit Scope:** Full inspection of development workspaces across `Desktop`, `OneDrive`, `Documents`, `C:\Users\pc\source\repos`, `C:\xampp\htdocs`, `D:\`, and accessible Antigravity session records.  
**Constraint Compliance:** Discovery and documentation only. No project source code, portfolio data/cards, dependencies, Git histories, or databases were modified, and no `.env*` secret values or personal private directories were accessed.

---

## 1. Discovery Methodology, Evidence Sources & Boundaries

### 1.1 Verification Classification
Every project in this inventory is tagged by how it was verified:
- **Direct Code + Git Inspection:** Manifests (`package.json`, `composer.json`), HTML/SEO metadata, source directories, entry files, documentation (`README.md`, `NOTES.md`, `ARCHITECTURE.md`), and local `.git` commit logs/remotes (`shortlog -sne`) were directly inspected on disk.
- **Direct Code Inspection (No Local `.git`):** Manifests, source files, and docs were directly inspected on disk, but the folder had no `.git` history (e.g., zip extraction or uninitialized Git).
- **Verified Live URL vs. Unverified Reference (Checked `2026-12-01`):**
  - **Verified Live (`HTTP 200`):** Direct HTTP response returned `200 OK` with expected application HTML title.
  - **Redirect Shim / Auth-Gated Preview:** Returns `HTTP 200` but serves a redirect stub or Vercel login wall rather than direct public app content.
  - **Unverified / Unreachable Reference:** Domain or URL referenced in local `index.html`, `README.md`, or docs whose DNS resolution fails or has no live host verified.
- **Superseded / Duplicate Mapping:** Older snapshots or partial copies of an existing project are mapped back to the canonical project to avoid duplicate entries.
- **External / Unverified Authorship Archive:** Files found on disk referencing another developer's name/CV (e.g., colleague/client files) where local evidence does not confirm solo authorship.

### 1.2 Searched Locations & Limitations
- **Directly Scanned Workspaces:**
  - `C:\Users\pc\OneDrive\سطح المكتب\` (Primary Desktop workspace)
  - `C:\Users\pc\Documents\antigravity\focused-goodall\`
  - `C:\Users\pc\source\repos\`
  - `C:\xampp\htdocs\`
  - `D:\T-Square\` and `D:\FCAI\`
  - `C:\Users\pc\.gemini\antigravity\brain\` (Checked `*.md` headings across stored sessions; no separate external projects outside the inspected workspaces were discovered in those markdown headings.)
- **Excluded / Deduplicated Junctions & Media Archives:**
  - OneDrive Unicode-encoding duplicate directories (`סטח המكتب`, `סטח المكتב`, `سطح المکتب`, `سطح المकتب`) mirror only `Bahaa` and `Dash` from Desktop; excluded as filesystem duplicates.
  - Non-code media/utility folders (`AnyDesk`, `Clicka`, `GrowPic`, `GrowVid`, `PS`, `Ebrahim Amer\logo proj`, `Ebrahim Amer\DEPI`, `Ebrahim Amer\CV`, `Ebrahim Amer\khlood_proj`, `Ebrahim Amer\ethics`, `Ebrahim Amer\لله`, `Ebrahim Amer\مم`, `Harvest\اا`, Microsoft Access/Doc coursework `Ebrahim Amer\3`) were skipped as non-software folders.
  - `node_modules`, `.next`, `dist`, `vendor`, `build`, and `.git/objects` were excluded from traversal.
  - Private personal/OS directories and `.env*` secret files were intentionally not read.

---

## 2. Tier A Workspace Discovery: Modern React / Next.js & Commercial Platforms

### 2.1 Business Buddy
- **Project Name:** Business Buddy (Multi-Tenant Bilingual ERP, POS & Storefront SaaS)
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\Business Buddy`
- **Repository / GitHub URL:** Not configured locally (`24` total commits authored under local project identity `Business Buddy Architect`, latest `8ac3533`, dated `2026-11-24`; no remote URL verified)
- **Verification Method:** Direct Code + Git (`shortlog -sne`) + Session `NOTES.md` Inspection
- **Project Type & Purpose:** Bilingual (`ar` RTL / `en` LTR) multi-tenant SaaS for retail SMBs featuring POS (`Ctrl+K` palette, barcode/voice lookup, QR receipts), double-entry General Ledger, Weighted Average Cost (WAC) inventory, OCR extraction workbench, owner payouts, and a QR public storefront (`/store`).
- **Technologies & Architecture:** Monorepo (`npm` workspaces: `packages/ts-types`, `apps/web`, plus `apps/api`). Frontend (`apps/web`): `Next.js ^15.1.7`, `React ^19.0.0`, `TypeScript ^5.7.3`, `Tailwind CSS ^3.4.17`, `@lucasmarkes/hairline ^0.5.1`, `lucide-react`, `next/font` (`Plus Jakarta Sans`, `IBM Plex Sans Arabic`, `JetBrains Mono`). Backend infrastructure: Laravel `^12.0` + Sanctum. `59` source files in `apps/web`.
- **Current Status:** Active / Feature-Complete across Phases 1–12 internally (`NOTES.md` dated `2026-11-24`), not yet deployed publicly.
- **Actual Contribution (Evidence-Based):** Directly developed across `24` local commits and comprehensive `NOTES.md` / `.agents/` engineering logs documenting RTL design audits, shared DTO typing, SWR caching, and 56-file UI/RTL compliance checks. Because the local Git config uses `Business Buddy Architect`, repo/author normalization to Ebrahim's personal Git identity should happen before public repo linking.
- **Live Deployment URL:** None (local development `127.0.0.1:3000` reference only — unverified publicly).
- **UI/UX Quality:** High. Strict logical RTL/LTR Tailwind classes, zero native selects, progressive disclosure switcher (`simple` vs `advanced` accounting mode), clean typography pairing, custom command palette, and documented 102-combination DOM geometry verification.
- **Code Quality & Architecture:** High. Shared `@business-buddy/ts-types` package enforcing API contracts (`ApiResponse<T>`), dedicated context providers (`ThemeProvider`, `LocaleProvider`, `ExperienceModeProvider`, `AuthProvider` with built-in `setupDemoSession()` & `isDemoMode`), clean App Router route segmentation (`dashboard/*`, `store`, `onboarding`, `login`, `register`), `0` TypeScript errors and `0` ESLint errors reported in `NOTES.md`.
- **Technical Complexity:** Very High (multi-tenant UX, bilingual bidi, SWR in-memory/sessionStorage cache, POS keyboard ergonomics, OCR review UI, financial precision formatting, deterministic offline `demo-copilot.ts`).
- **Performance & SEO Potential:** High on App Router for `/store` and onboarding; dashboard routes are app-authenticated views.
- **Uniqueness & Portfolio Value:** Exceptional flagship-grade SaaS engineering project—far stronger than generic dashboards.
- **Missing Features / Improvement Opportunities:** Short-circuit `/store` initial `127.0.0.1:8000` fetch when `NEXT_PUBLIC_API_URL` is unset (otherwise it fires an initial failed request before falling back to `STORE_ITEMS`), deploy `apps/web` publicly labeled as an interactive demo sandbox, push sanitized showcase commits under Ebrahim's personal Git identity, and add automated unit/E2E tests.

---

### 2.2 Ahmed & Akram (`Ahmed&Akram`)
- **Project Name:** Ahmed & Akram Atelier — Contemporary Menswear & Bespoke Fitting Platform
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\Ahmed&Akram`
- **Repository / GitHub URL:** No `.git` folder present locally (no remote URL found)
- **Verification Method:** Direct Code + Session `NOTES.md` Inspection
- **Project Type & Purpose:** Luxury bilingual (`ar` RTL default / `en` LTR) contemporary menswear & wedding suit showroom featuring editorial collections, Interactive Look Builder, Fabric Micro-Zoom, Size Passport measurements, VIP Groom Boarding Pass (with print stylesheet), Order Tracking, Cart Drawer, and Tailor Operations Dashboard (`AtelierDashboard`).
- **Technologies & Architecture:** Frontend: `React 18.3.1`, `TypeScript 5.7.3`, `Vite 6.1.0`, `Tailwind CSS 3.4.17`, `@tanstack/react-query 5.66`, `zustand 5.0.3`, `react-hook-form 7.54.2`, `react-router-dom 7.2`, `framer-motion 12.4.7`, `lenis 1.1.20`, `lucide-react`. Feature-sliced architecture (`src/app`, `src/features/*`, `src/shared/*`; `28` source files). Backend: Laravel `^11.0` + Sanctum + `spatie/laravel-data` + `spatie/laravel-model-states`.
- **Current Status:** Complete interactive frontend + backend scaffold (`NOTES.md` updated `2026-11-24`, clean production Vite build reported at `6.39s`; `NOTES.md` notes backend database deployment pending).
- **Actual Contribution (Evidence-Based):** Built with Ebrahim's exact `.agents/` Antigravity engineering workflow (`NOTES.md`), bespoke domain modules (`LookBuilder`, `FabricMicroZoom`, `SizePassportModal`, `VipBookingModal`), WCAG AA contrast elevation (`#66625B` at 5.2:1), `tabular-nums`, 44px mobile touch targets, and print stylesheets. Missing local `.git` means commit history is absent on disk.
- **Live Deployment URL:** None found (backend connectivity pending per `NOTES.md`).
- **UI/UX Quality:** High editorial craft. Warm Ivory (`#F8F7F4`) / Charcoal (`#292824`) / Deep Brown (`#514238`) palette, thoughtful bilingual typography (`Amiri`, `Cormorant Garamond`, `Cairo`, `Alexandria`, `Manrope`), pre-hydration RTL/LTR flash prevention script, mobile bottom dock, and tactile focus states.
- **Code Quality & Architecture:** Strong Feature-Sliced Design (`@features/*`, `@shared/*`), Zustand store (`useSartorialStore`), TypeScript contracts (`catalog.ts`), though `index.css` shows `letter-spacing: 0 !important` overrides for RTL and `HERO_LOOKS` relies on Unsplash placeholder photography locally.
- **Technical Complexity:** High (interactive garment pairing/look studio, zoom lens, measurement passport state, bilingual print tickets, dual-mode client/tailor views).
- **Performance & SEO Potential:** Good Vite SPA foundation with PWA manifest and preconnect hints; relies on client rendering unless SSR/prerendering is added, and large Unsplash external images should use responsive srcset/self-hosted optimized formats.
- **Uniqueness & Portfolio Value:** Very High — distinctive product storytelling and domain-specific UI engineering (not a generic store clone).
- **Missing Features / Improvement Opportunities:** Replace stock photography with real client/placeholder compressed WebP assets, initialize Git repo, deploy a static/mocked live demo URL, and connect live Laravel API or clean fallback notice.

---

### 2.3 Ramz Elshrq (`Ramz-Elshrq`)
- **Project Name:** Ramz Elshrq — Equine Nutrition, Feed & Veterinary Supply Portal
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\Ramz-Elshrq`
- **Repository / GitHub URL:** `https://github.com/Growfet/ramz_elsharq.git` (`1` local commit `8162ce3` by `ebrahim`, dated `2026-10-25`)
- **Verification Method:** Direct Code + Git (`shortlog -sne`) + `README.md` + DNS Check
- **Project Type & Purpose:** Production-structured bilingual (`ar`/`en`) commercial corporate website and B2B/B2C product catalog for a Saudi equine feed, supplements, and veterinary supply company (`Equine Products UK Ltd` partner), including multi-filter catalog, dosage/weight specs, WhatsApp ordering, regional sales representatives directory, interactive Leaflet branch map, and knowledge center articles.
- **Technologies & Architecture:** `React 18.3.1`, `TypeScript 5.5.4`, `Vite 5.4.3`, `react-router-dom 6.26.2`, `framer-motion 11.5.4`, `leaflet 1.9.4`, `lucide-react`, CSS Logical Properties + per-page CSS stylesheets, Prettier + strict ESLint (`--max-warnings 0`). `186` files in `src/` organized cleanly into `app/`, `components/`, `constants/`, `data/`, `features/`, `hooks/`, `locales/`, `pages/`, `services/api/`, `styles/`, `types/`, `utils/`.
- **Current Status:** Complete frontend repository on disk (`1` consolidated commit); live public hosting **not yet verified**.
- **Actual Contribution (Evidence-Based):** `1/1` commit authored directly by `ebrahim` in Git (`Growfet/ramz_elsharq.git`) with comprehensive bilingual architecture, custom API service layer (`client.ts`, `endpoints.ts`, `services.ts`, `types.ts`), Leaflet map integration, and SEO metadata referencing `https://ramzelshrq.com/`.
- **Live Deployment URL:** **Unverified / Unreachable reference** (`https://ramzelshrq.com/` and `https://www.ramzelshrq.com/` are referenced in `index.html` and `README.md`, but DNS resolution failed on `2026-12-01`).
- **UI/UX Quality:** High commercial polish: clean bilingual bidi UX, scientific knowledge center UX, regional rep quick-contact actions, and responsive CSS Logical Properties.
- **Code Quality & Architecture:** High. Strict ESLint (`--max-warnings 0`), TypeScript 5.5, well-separated `services/api/` abstraction, custom `LanguageProvider` and `SettingsProvider`, lazy/modular feature folders across 186 source files.
- **Technical Complexity:** Medium-High (full bidi RTL/LTR switching, multi-criteria catalog + global search, Leaflet mapping, structured partner/article pages, API client layer).
- **Performance & SEO Potential:** Strong SEO meta/OG foundation in `index.html` (`Tajawal`/`Cairo`/`Inter`), though as a Vite CSR app, dynamic product/article routes lack SSR HTML unless prerendered.
- **Uniqueness & Portfolio Value:** High — genuine production client platform in a unique domain (equine veterinary & B2B distribution) built in TypeScript. Completely missing from the current portfolio!
- **Missing Features / Improvement Opportunities:** Add route-level React `lazy()` code splitting (currently pages appear statically imported or check `AppRouter.tsx`), verify live `https://ramzelshrq.com/` uptime, add `sitemap.xml`/`robots.txt` check, and write automated tests.

---

### 2.4 Growfet (`Growfet`)
- **Project Name:** Growfet — EdTech Academy & Training Platform (v2 React/Laravel)
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\Growfet`
- **Canonical Alias / Superseded Snapshot:** `C:\Users\pc\OneDrive\سطح المكتب\growfet-main` (early static HTML/CSS/JS/IIS `web.config` v1 prototype superseded by the React `Growfet` codebase)
- **Repository / GitHub URL:** `https://github.com/Growfet/growfet.git` (`61` total commits: `55` by Ebrahim [`54` as `ebrahim`, `1` as `Ebrahim Abdelmonem Amer`] + `6` under `unknown` [separate secondary email]; latest commit `8306fe5`, dated `2026-10-01`)
- **Verification Method:** Direct Code + Git (`shortlog -sne`) + HTTP Check (`2026-12-01`)
- **Project Type & Purpose:** Production bilingual (`en` & `/ar/` routes) EdTech platform for training tracks, student applications, success stories, trainee showcase, FAQs, contact, and an internal admin dashboard module.
- **Technologies & Architecture:** Frontend: `React 19.0.0`, `Vite 6.1.0`, `@tanstack/react-query 5.104`, `react-router-dom 7.1.5`, `bootstrap 5.3.3`, `leaflet`, `react-leaflet 5`, `sharp`. JavaScript (`App.jsx`) with route-based `React.lazy` + `Suspense` code splitting across `78` source files in `src/`. Backend inside repo: Laravel 8.
- **Current Status:** Production / Verified Live commercial platform (currently featured in Ebrahim's portfolio).
- **Actual Contribution (Evidence-Based):** Primary frontend author (`55` of `61` total commits; remaining `6` committed under `unknown`), building routing, bilingual routes, lazy loading, TanStack Query integration, and SEO sitemap (`growfet.com/sitemap.xml`).
- **Live Deployment URL:** **Verified Live (`HTTP 200` on `2026-12-01`):** `https://www.growfet.com/`
- **UI/UX Quality:** Good commercial EdTech UI with bilingual `/ar/` mirror routes, clear conversion flows (`/application`, `/success-stories`), and dark-teal brand aesthetic.
- **Code Quality & Architecture:** Solid feature-based architecture (`features/*`, `api/`, `locales/`, `hooks/`), route-level code splitting (`lazy()`), TanStack Query caching. Uses plain JS (no TypeScript) and pairs Bootstrap 5 CSS with custom styles.
- **Technical Complexity:** Medium-High (bilingual URL routing `/ar/*`, multi-step application forms, Leaflet integration, TanStack Query, trainee/dashboard modules).
- **Performance & SEO Potential:** Good SEO sitemap structure (`14` localized URLs) and `Poppins` + `Cairo` FOUT prevention hints; migrating CSR Vite to SSR/prerender or converting core modules to TypeScript would further improve crawlability and static safety.
- **Uniqueness & Portfolio Value:** High — flagship live production commercial platform with deep personal Git authorship (`55` commits).
- **Missing Features / Improvement Opportunities:** Incremental TypeScript adoption, verify Core Web Vitals on live `growfet.com`, and ensure portfolio case study replaces any unverified metric claims with verifiable architecture & UI facts.

---

### 2.5 Rashet Etr (`رشه عطر`)
- **Project Name:** Rashet Etr (`رشة عطر`) — Luxury Fragrance E-Commerce Platform
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\رشه عطر`
- **Canonical Alias / Duplicate Subset:** `C:\Users\pc\OneDrive\سطح المكتب\rشه عطر` (partial folder containing only `src/features/checkout` and `src/features/wishlist` — excluded as a subset copy)
- **Repository / GitHub URL:** `https://github.com/Growfet/rashet-etr.git` (`50` total commits: `41` by Ebrahim [`40` as `ebrahim`, `1` as `Ebrahim Abdelmonem Amer`] + `9` under `unknown` [separate secondary email]; latest commit `aa15806`, dated `2026-11-05`)
- **Verification Method:** Direct Code + Git (`shortlog -sne`) + HTTP Check (`2026-12-01`)
- **Project Type & Purpose:** Arabic-first RTL luxury perfume storefront with product catalog, variant/size selection, wishlist, cart, multi-step checkout, customer account/orders, Google Sign-In (`gsi/client`), and an offline/local-first SQLite WASM (`sql.js`) + IndexedDB persistence layer backed by a Laravel 12 API.
- **Technologies & Architecture:** Frontend: `React 19.2.7`, `Vite 8.1.1`, `sql.js ^1.14.2` (SQLite WebAssembly dynamically imported + IndexedDB binary storage in `src/shared/db/sqliteDb.js`), `swiper ^14.0.6`, `oxlint`, Bootstrap 5.3.3 RTL CDN. Clean modular layout (`features/*`, `shared/*`, `widgets/Header`; `145` files in `src/`). Backend: Laravel 12 + `firebase/php-jwt`.
- **Current Status:** Production / Verified Live commercial platform (currently featured in Ebrahim's portfolio).
- **Actual Contribution (Evidence-Based):** Primary frontend author (`41` of `50` total commits; remaining `9` committed under `unknown`), including client-side SQLite WASM + IndexedDB persistence engineering and feature-sliced storefront UI.
- **Live Deployment URL:** **Verified Live (`HTTP 200` on `2026-12-01`):** `https://rashet-etr.growfet.com/`
- **UI/UX Quality:** Good Arabic RTL e-commerce UX (`Cairo` + `Plus Jakarta Sans`, warm espresso/bronze `#4A2E18` theme, Swiper galleries, quick guest/account flows).
- **Code Quality & Architecture:** Strong Feature-Sliced folder organization (`features/*`, `shared/*`, `widgets/*`), dynamic import of `sql.js` to avoid bloating initial page load, and `oxlint` linting. Uses JS (not TypeScript) and external CDN `bootstrap.rtl.min.css` in `index.html`.
- **Technical Complexity:** High — running SQLite WASM in the browser with IndexedDB binary persistence (`Rashet3trSQLite`) alongside full storefront state is genuinely uncommon front-end engineering.
- **Performance & SEO Potential:** Good initial bundle discipline via lazy `sql.js` loading; however, render-blocking external CDN Bootstrap CSS and CSR SPA rendering limit maximum Lighthouse/SEO scores vs local purged CSS + SSR.
- **Uniqueness & Portfolio Value:** High — live commercial fragrance store showcasing both RTL UI craft and non-trivial browser storage (`sql.js` WASM + IndexedDB).
- **Missing Features / Improvement Opportunities:** Replace CDN Bootstrap dependency or scope styles cleanly, add TypeScript if continuing active iteration, and document the `sql.js` + IndexedDB synchronization pattern accurately in the portfolio case study.

---

### 2.6 Growtech (`Growtech`)
- **Project Name:** Growtech (Growfet Tech) — Digital Agency & Services Platform
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\Growtech`
- **Repository / GitHub URL:** `https://github.com/Growfet/grow_tech.git` (`18` total commits: `14` by `ebrahim` + `3` under `unknown` [separate secondary email] + `1` by `Fatma Ahmed`; latest commit `1098e75`, dated `2026-10-05`)
- **Verification Method:** Direct Code + Git (`shortlog -sne`) + Live Canonical HTTP Check (`2026-12-01`)
- **Project Type & Purpose:** Arabic RTL digital agency platform presenting software/UI/UX services, interactive service journey, portfolio showcase, project estimator modal, command palette, contact funnel, and GA4 analytics tracking.
- **Technologies & Architecture:** `React 19.2.8`, `TypeScript ~6.0.2`, `Vite 8.2.2`, zero CSS framework bloat (custom tokens & modular styles). `119` files in `src/` (`features/*`, `pages/*`, `components/ui/*`, `services/analytics/*`). Route & modal code splitting via `React.lazy` + `Suspense`, JSON-LD (`#organization`, `#website`, `#breadcrumb`, `#service`), and `sitemap.xml`.
- **Current Status:** Production / Verified Live commercial platform with **canonical domain split** identified on `2026-12-01`: `https://tech.growfet.com/` serves the actual React application (`<title>Growtech — حلول رقمية متكاملة</title>`), whereas `https://growtech.app/` returns an `HTTP 200` redirect page (`<title>Redirecting...</title>`), while `index.html` (`<link rel="canonical">`, `og:url`, JSON-LD), `public/robots.txt`, and `public/sitemap.xml` all point to `https://growtech.app/`.
- **Actual Contribution (Evidence-Based):** Primary frontend author (`14` of `18` total commits by `ebrahim`; `3` committed under `unknown`; `1` commit by collaborator `Fatma Ahmed`). Built TypeScript App shell, route/modal lazy loading, Command Palette, Project Estimator, and rich Arabic SEO/JSON-LD markup.
- **Live Deployment URL:**
  - **Verified Live Application Host (`HTTP 200` on `2026-12-01`):** `https://tech.growfet.com/` *(use this canonical portfolio link right now)*
  - **Redirect / Canonical Config Domain (`HTTP 200`, `Redirecting...`):** `https://growtech.app/` *(configured in `index.html` canonical & `sitemap.xml`, needs reconciliation with `tech.growfet.com`)*
- **UI/UX Quality:** Good agency UX with Arabic editorial typography (`IBM Plex Sans Arabic`, `Alexandria`, `Cairo`), deep navy (`#0b2359`), Command Palette, and interactive estimator.
- **Code Quality & Architecture:** High. Strict TypeScript, clean separation of `pages/`, `features/`, `components/ui/`, and `services/analytics/`, lazy-loaded pages & heavy modals. Notice custom `AmbientSpotlight` and `CustomCursor` UI effects are included (`CustomCursor` should be scrutinized for desktop UX/a11y best practices).
- **Technical Complexity:** Medium-High (interactive project estimator, keyboard command palette, custom pathname/hash router with lazy chunks, GA4 event layer).
- **Performance & SEO Potential:** Very strong SEO metadata (`canonical`, OG, Twitter cards, JSON-LD graph, `sitemap.xml`, favicon preload), though still Vite CSR (`resolveRoute` in `App.tsx`) rather than SSR.
- **Uniqueness & Portfolio Value:** High — TypeScript + React 19 live commercial agency platform.
- **Missing Features / Improvement Opportunities:** Reconcile `tech.growfet.com` vs `growtech.app` canonical domain, adopt `react-router-dom` or history listener consistency if needed, remove `CustomCursor` if it degrades accessibility, and add automated tests.

---

### 2.7 Dash (`V8-Dashboard` / Vitality of Enfinity Admin)
- **Project Name:** V8 Dashboard (`Vitality of Enfinity — Admin`)
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\Dash`
- **Related Backend Prototypes Found Nearby:** `C:\Users\pc\OneDrive\سطح المكتب\MedicalApp-master` & `C:\Users\pc\OneDrive\سطح المكتب\backend_app-main` (ASP.NET Core `.sln`/`.csproj` Web APIs sharing the same healthcare domain/identity schema referenced in `Dash/ARCHITECTURE.md`)
- **Repository / GitHub URL:** `https://github.com/EbrahimAmer207/V8-Dashboard.git` (`3` commits by `ebrahim`, latest `cb413f2`, dated `2026-07-10`)
- **Verification Method:** Direct Code + Git + `README.md` / `ARCHITECTURE.md` Inspection
- **Project Type & Purpose:** Enterprise admin dashboard for a mental health & care coordination platform featuring triage requests, case management, clinical tracking, live chat/bot sessions, therapist operations, podcast CMS, social moderation, Chart.js analytics, and RBAC settings.
- **Technologies & Architecture:** Frontend (`96` files in `frontend/`): `Next.js ^14.0.3` (App Router), `React ^18.2.0`, `TypeScript ^5.2.2`, Radix UI primitives (`dialog`, `dropdown-menu`, `avatar`, `progress`, `scroll-area`), `tailwindcss ^4.2.2`, `@tanstack/react-query`, `zustand ^4.4.2`, `react-hook-form ^7.48.0`, `chart.js` / `react-chartjs-2`, `framer-motion 12.38`, `cmdk`, `@dnd-kit/*`, `next-themes`, plus `bootstrap 5.3.2` / `react-bootstrap` (mixed styling stack). Backend: NestJS 10 + Prisma 6 + remote SQL Server (`AspNetUsers`).
- **Current Status:** Active/Substantial Prototype (`ARCHITECTURE.md` references placeholder `http://your-dotnet-api.com` & `http://your-media-server.com`; no public deployment verified).
- **Actual Contribution (Evidence-Based):** Hosted on Ebrahim's personal GitHub (`EbrahimAmer207/V8-Dashboard.git`, all `3` commits by `ebrahim`). Built multi-module Next.js 14 App Router dashboard frontend (`19` route pages under `app/`), Radix/Tailwind/Chart.js UI, React Query + Zustand providers, and `README`/`ARCHITECTURE` documentation.
- **Live Deployment URL:** None found.
- **UI/UX Quality:** Ambitious complex-admin UI (dark/light mode via `next-themes`, `Plus Jakarta Sans` + `IBM Plex Mono`, `cmdk` command bar, DnD kanban/sorting, charts).
- **Code Quality & Architecture:** Good Next.js + TypeScript modularity (`app/`, `components/`, `hooks/`, `services/`, `store/`, `types/`), separate `tsconfig.typecheck.json`. *Architectural friction:* mixes Bootstrap 5 + Sass alongside Tailwind v4 + Radix UI (`bootstrap` + `react-bootstrap` + `tailwindcss`), and README shows HTTP placeholder backend URLs.
- **Technical Complexity:** High (`19` App Router admin routes, real-time chat/session views, RBAC views, drag-and-drop, charts, command bar).
- **Performance & SEO Potential:** Moderate bundle risk if both Bootstrap and Tailwind/Framer Motion ship together; SEO not critical behind admin auth, though Next.js App Router + `next/font` are properly configured.
- **Uniqueness & Portfolio Value:** High — strong proof of Next.js + TypeScript complex SaaS dashboard engineering (`cmdk`, `@dnd-kit`, Radix, Chart.js, TanStack Query) hosted on Ebrahim's own GitHub!
- **Missing Features / Improvement Opportunities:** Strip unused `bootstrap`/`react-bootstrap` dependencies (standardize on Tailwind + Radix), ensure demo/mock data mode works cleanly without external SQL Server so recruiters can test live UI on Vercel, and fix `ARCHITECTURE.md` placeholders.

---

### 2.8 Luqya (`Luqya`)
- **Project Name:** Luqya (`لقيا`) — Event Management, Ticketing, QR Check-In & Organizer Wallet Dashboard
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\Luqya`
- **Repository / GitHub URL:** `https://github.com/Growfet/luqya.git` (`3` commits: `2` by `ebrahim`, `1` by `Ebrahim Abdelmonem Amer`, latest dated `2026-08-18`)
- **Verification Method:** Direct Code + Git Inspection
- **Project Type & Purpose:** Arabic RTL event organizer & operations web application supporting organizer onboarding/KYC application status, event creation & approval tracking, attendee bookings, live QR-code ticket scanning check-in, invoices, and wallet/withdrawal management.
- **Technologies & Architecture:** Frontend (`118` files in `frontend/src/`): `React ^19.2.8`, `Vite ^8.2.0`, `react-router-dom ^7.18.2`, `axios`, `html5-qrcode`, `oxlint`, vanilla CSS design tokens (`src/styles/tokens.css`, custom warm sand/terracotta `#783829` theme with `Cairo` & `IBM Plex Sans Arabic`). Backend: Laravel `^8.0`.
- **Current Status:** Substantially built frontend SPA wired to `http://localhost:8000/api/v1` via Axios interceptors (`apiClient.js`); no live deployment verified.
- **Actual Contribution (Evidence-Based):** `100%` of local commits (`3/3`) by Ebrahim (`Growfet/luqya.git`), architecting the entire feature-sliced `frontend/src` (`auth`, `dashboard`, `events` features, QR scanner modal/hook, skeleton states, Axios auth interceptor, custom CSS tokens).
- **Live Deployment URL:** None found (`VITE_API_URL` defaults to `localhost:8000`).
- **UI/UX Quality:** Good bespoke Arabic UI (`tokens.css` warm sand `#d4b996` & deep rust `#783829`, dedicated skeletons/empty states, OTP input, password checklist, QR modal).
- **Code Quality & Architecture:** Very clean feature-based modularity (`features/{auth,dashboard,events}/{components,hooks,pages,services,config,styles}`), dedicated CSS token file, ESLint/Oxlint setup. Uses plain JavaScript (`.jsx`/`.js`) rather than TypeScript, and `AppRouter.jsx` lacks route-level `React.lazy()` code splitting and lacks auth route guards on `/dashboard` in router definition.
- **Technical Complexity:** Medium-High (`html5-qrcode` camera/scanner check-in workflow, multi-step organizer onboarding + OTP, paginated wallet & booking tables, custom form validation).
- **Performance & SEO Potential:** Moderate (authenticated organizer portal; adding lazy route splitting will reduce initial bundle size).
- **Uniqueness & Portfolio Value:** Good supporting domain project (Arabic event-tech + QR check-in + wallet UI), distinct from standard e-commerce.
- **Missing Features / Improvement Opportunities:** Add protected route guards, lazy-load dashboard/event pages, migrate critical service/data layers to TypeScript, add demo-mode fallback so UI runs without live Laravel backend, and deploy preview.

---

### 2.9 Bahaa (`Aster Atelier`)
- **Project Name:** Aster Atelier (Folder: `Bahaa`; mislabeled in current portfolio as `LUXE E-Commerce`)
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\Bahaa`
- **Repository / GitHub URL:** No `.git` folder present locally
- **Verification Method:** Direct Code + `README.md` Inspection
- **Project Type & Purpose:** Luxury fashion storefront & admin studio prototype built in Next.js App Router with catalog filtering, product details, cart, Stripe-ready `/api/checkout` mock handler, demo cookie/session auth (`client@asteratelier.com`, `admin@asteratelier.com`), dark/light mode, and SEO routes (`robots.ts`, `sitemap.ts`, `manifest.ts`, JSON-LD).
- **Technologies & Architecture:** `Next.js ^14.1.0`, `React ^18.2.0`, `TypeScript ^5.3.0`, `Tailwind CSS ^3.4.0`, `framer-motion ^10.16.0`, `firebase ^10.7.0`, `@stripe/react-stripe-js`, `zustand ^4.4.0`, `next-themes`, `lucide-react`. `74` active files in `src/`, **plus** `21` leftover `*.rebuilt.tsx` / `*.rebuilt.ts` duplicate files inside `src/app/`.
- **Current Status:** Incomplete / Local Demo Template (`luxe-fashion.com` placeholder domain in sitemap, demo hardcoded auth shortcuts in README, leftover `.rebuilt` files alongside live files, no real Stripe/DB persistence verified, `demoUrl: ''` in current portfolio).
- **Actual Contribution (Evidence-Based):** No `.git` history exists locally. Codebase matches the screenshot (`luxe-ecommerce.png` showing `ASTER`) currently displayed under the renamed card `LUXE E-Commerce` in Ebrahim's portfolio.
- **Live Deployment URL:** None (unverified placeholder `https://luxe-fashion.com` in `sitemap.ts`, not live).
- **UI/UX Quality:** Decent dark/light fashion storefront shell, though noticeably overlapped/superseded in both quality and authenticity by `Ahmed&Akram`.
- **Code Quality & Architecture:** Mixed — good Next.js App Router SEO/metadata/JSON-LD helpers (`src/lib/seo.ts`, `json-ld.ts`), TypeScript, and Zustand, *but* polluted by `21` unused `*.rebuilt.*` files inside `src/app/` and demo mock authentication.
- **Technical Complexity:** Medium (Next.js App Router + Route Handlers + Zustand + `next-themes` + mock Stripe UI).
- **Performance & SEO Potential:** Good Next.js metadata/sitemap pattern (`buildMetadata`), though un-deployed and uses placeholder domain.
- **Uniqueness & Portfolio Value:** Low-to-Medium. Presenting `Aster Atelier` renamed as `LUXE E-Commerce` with `100/100` fake case study metrics currently hurts portfolio credibility (`PORTFOLIO_AUDIT.md`). Moreover, `Ahmed&Akram` and `Rashet Etr` demonstrate far stronger authentic fashion/luxury e-commerce craft.
- **Missing Features / Improvement Opportunities:** Delete `*.rebuilt.*` clutter if ever revived, clarify real authorship/purpose, or exclude from portfolio in favor of `Ahmed&Akram` and `Rashet Etr`.

---

### 2.10 Clinica (`final-grad-project-main(1)`)
- **Project Name:** Clinica — Doctor Appointment Booking App (DEPI Graduation Team Project)
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\final-grad-project-main(1)\final-grad-project-main`
- **Repository / GitHub URL:** Not present locally (zip download `-main`; `README.md` references an external GitHub/Figma link)
- **Verification Method:** Direct Code + `documentation/01-Project-Planning.md` Inspection
- **Project Type & Purpose:** Healthcare doctor appointment booking web application with search/filter, appointment scheduling/rescheduling, patient & doctor profiles, notifications, and admin analytics dashboard. Built as a **4-person DEPI Graduation Team Project** (Ahmed Maher Algohary, Engy Alaa, Ebrahim Amer, Mohamed Hassan).
- **Technologies & Architecture:** Frontend (`214` files in `frontend__client-side/src/`): `React ^19.2.0`, `TypeScript`, `Vite`, `@reduxjs/toolkit`, `@tanstack/react-query`, `@mui/material` + `antd` + `bootstrap` + `react-bootstrap` + `sass` + `framer-motion` + `firebase`. Backend: Express `^5.1.0`, Mongoose `^9.0.0`, Socket.io `^4.8.1`.
- **Current Status:** Graduation Team Capstone (`Frontend deployed on Vercel`; `01-Project-Planning.md` explicitly shows backend API & production DB deployment unchecked `[ ]`).
- **Actual Contribution (Evidence-Based):** Explicitly listed in `documentation/01-Project-Planning.md` as one of **4 equal team members** (`Ahmed Maher Algohary`, `Engy Alaa`, `Ebrahim Amer`, `Mohamed Hassan`) with *All team members / Shared responsibility* across UI/UX, Frontend, Backend, QA, and Docs. Because local `.git` is missing, exact per-author file commits cannot be isolated locally. **Any portfolio mention must explicitly credit it as a 4-person DEPI graduation team project**, never as solo work.
- **Live Deployment URL:** **Verified Live (`HTTP 200` on `2026-12-01`):** `https://clinica-doctor-appointment-booking.vercel.app/` (also referenced in `README.md`; Figma link present in `README.md`).
- **UI/UX Quality:** Feature-rich patient/doctor/admin booking interface (214 frontend files).
- **Code Quality & Architecture:** Heavy dependency bloat on frontend — combines **three competing UI libraries simultaneously** (`MUI v7`, `Ant Design v5`, and `Bootstrap 5` / `react-bootstrap`) plus Sass, Redux Toolkit, and TanStack Query. Also team-authored code consistency varies.
- **Technical Complexity:** Medium-High (multi-role doctor/patient/admin scheduling, state sync, real-time notifications concept).
- **Performance & SEO Potential:** Likely heavy JS payload due to MUI + Antd + Bootstrap + Framer Motion + Redux + Firebase all bundled in one Vite SPA.
- **Uniqueness & Portfolio Value:** Supporting graduation credential only (if framed honestly as DEPI Graduation Team Project and isolated to Ebrahim's real contributions). Inferior as a technical showcase compared to Ebrahim's solo/lead TypeScript apps (`Business Buddy`, `Ahmed&Akram`, `Ramz-Elshrq`, `Dash`).
- **Missing Features / Improvement Opportunities:** Identify/document exact modules Ebrahim personally built before considering inclusion; otherwise reference briefly under Education/DEPI Experience rather than taking a prized featured project slot.

---

### 2.11 New Portfolio (Current Live Portfolio v5)
- **Project Name:** Ebrahim Amer — Developer Portfolio (Current Workspace, `package.json`: `"temp-project"`)
- **Local Path:** `C:\Users\pc\OneDrive\سطح المكتب\New Portfolio`
- **Canonical Alias / Earlier Versions:**
  - `C:\Users\pc\OneDrive\سطح المكتب\Portfolio - Copy - Copy` (`ebrahim-portfolio-react`, Vite `5.4` + React `18.3` + `@supabase/supabase-js` CMS v4 — currently shown inside the live portfolio as `Supabase Portfolio CMS`!)
  - `C:\Users\pc\OneDrive\سطح المكتب\Portfolio` & `Portfolio - Copy` (Vanilla HTML/CSS/JS v1 portfolio)
- **Repository / GitHub URL:** `https://github.com/EbrahimAmer207/Ebrahim-Amer-V.git` (`17` total commits, `17/17` by `ebrahim`)
- **Verification Method:** Direct Full Audit (`docs/PORTFOLIO_AUDIT.md`) + Git (`shortlog -sne`) + HTTP Check (`2026-12-01`)
- **Project Type & Purpose:** Personal Front-End Engineer portfolio + Supabase-backed admin CMS dashboard.
- **Technologies & Architecture:** `Next.js 16.2.9`, `React 19.2.4`, `TypeScript ^5`, CSS Modules, `framer-motion`, `@supabase/supabase-js`, `@supabase/ssr`.
- **Current Status:** Live / Undergoing Major Transformation (Audited at `4.8 / 10` in `docs/PORTFOLIO_AUDIT.md`: `11,354 ms` measured LCP, broken ISR due to `cookies()`, `404` CV/certificates, fake `100/100` Lighthouse & synthetic `476` GitHub commits widgets, weak filler projects).
- **Actual Contribution:** Solo creator (`17/17` commits by `ebrahim`).
- **Live Deployment URL:**
  - **Verified Live Current Next.js v5 (`HTTP 200` on `2026-12-01`):** `https://ebrahim-amer-v.vercel.app/` (`Title: Ebrahim Amer | Premium Front-End Engineer & React Developer`)
  - **Verified Live Earlier Vite/Supabase v4 (`HTTP 200` on `2026-12-01`):** `https://ebrahim-amer.vercel.app/` (`Title: Ebrahim Abdelmonem | Front-End Developer` — served from older portfolio line, mismatched with `layout.tsx` metadata!)
- **Portfolio Value:** Excluded as a "showcase project" — a portfolio should showcase *real products*, not feature an older copy of itself (`Supabase Portfolio CMS`) as a project card!

---

## 3. Tier B Workspace Discovery: Training Tasks, Academic Code & Prototypes

| Project / Folder | Local Path | Repo / Live URL | Tech Stack | Status & Evidence | Authorship / Relationship |
|---|---|---|---|---|---|
| **MedicalApp-master & backend_app-main** | `Desktop\MedicalApp-master`, `Desktop\backend_app-main` | None locally | C# ASP.NET Core Web API, `.sln`, `Hubs` (SignalR) | Completed/Archived backend `.sln` | Likely external/legacy .NET API behind `Dash` (`http://your-dotnet-api.com`, `AspNetUsers`) — **not** frontend work; no Git proof of solo authorship |
| **FakeStore (`NTI/fake-store`)** | `Desktop\NTI\fake-store` | `https://fake-store-sigma-virid.vercel.app/` (**Verified `HTTP 200`**: `FakeStore - عرض المنتجات`) | HTML/CSS/JS (`Apex E-commerce` in portfolio) | Completed NTI exercise | Early NTI training task; currently over-packaged as `Apex E-commerce` |
| **Admin Dashboard (`NTI/Dashboard`)** | `Desktop\NTI\Dashboard` | `https://dashboard-psi-blue-10.vercel.app/` (**Verified `HTTP 200`**: `DASHMIN - Bootstrap Admin Template`) | Static HTML / Bootstrap template (`11` `.html` files) | Completed NTI exercise | Early NTI HTML assignment; currently over-packaged as `Nexus Admin Dashboard` |
| **Weather / Pets (`NTI/Weather` & `NTI/Pets`)** | `Desktop\NTI\Weather`, `Desktop\NTI\Pets` | `https://pets-cmsq.vercel.app/` (**Verified `HTTP 200`**: `Weather Widget` on a `pets-` domain slug) | Static HTML/CSS/JS | Completed NTI exercise | Deployed as `Weather Widget` under `pets-cmsq` slug; currently linked as `Nimbus Weather Client` |
| **Weather Template / Todo / 3D Flip / Gallery / Sidebar / Freelance Yard / New Pato / Pato** | `Desktop\NTI\*` & `Desktop\pato-master` | None locally | HTML5, CSS3, Bootstrap, Vanilla JS | Completed training exercises | ThemeWagon `pato-master` template + NTI Bootcamp small JS/CSS labs |
| **final-project / final-react** | `Desktop\final-project`, `Desktop\final-react` | `https://final-project-jzo2jpzib-ebrahim-amer207s-projects.vercel.app/` (**Auth-gated**: Vercel Login wall `2026-12-01`) | Create React App (`React 18.3`), `reactstrap`, `owl.carousel` | Completed training final project | Early CRA starter (`Aetheria Estate` with Lorem Ipsum detected in `PORTFOLIO_AUDIT.md`) |
| **Harvest (`appointment-app`, `my-app`, `Log`, `Nav`, `timer`, `pro1`)** | `Desktop\Harvest\*` | None | CRA/Vite React + `react-hook-form` + `yup` + `swiper`, plus HTML/JS drills | Practice / training archives | Early React learning sandboxes (`my-app`, `appointment-app` zips) & DOM exercises |
| **Alpha Tasks (`Task1`, `Task2`, `Task3`)** | `Desktop\Alpha Tasks` | None | Static HTML / CSS / JS (Image Gallery `CR7`, etc.) | Completed small tasks | Frontend internship/practice tasks (minimal scope) |
| **2h (`2h/2`)** | `Desktop\2h\2` | None | `React 19.2.8`, `Vite 8.2.0`, `lucide-react`, `oxlint` | Minimal Vite starter / quick test | Tiny 2-hour sprint/scaffold (`App` test) |
| **PHP Custom Site & WordPress (`xampp`)** | `C:\xampp\htdocs\my_project`, `my-website` | Local XAMPP only | PHP (`login.php`, `register.php`, `Admin/dashboard.php`), WordPress | Completed coursework (`2025-03`) | Early PHP / WordPress academic practice (outside Front-End positioning) |
| **D:\T-Square (`html project`, `57357`, `Facebook-project`, `react\ebrahim`)** | `D:\T-Square\html project` | None | HTML/CSS, Bootstrap 4, jQuery slim, first React test (`react\ebrahim`) | Early 2024 coursework | Foundational learning projects (`57357`, Facebook CSS clone, early JS tasks) |
| **D:\FCAI** | `D:\FCAI\{Data Structure, Web Programing}` | None | Video lectures & PDFs (`GaussianEliminationPrac-master.rar`) | University study materials | Coursework notes/PDFs, not software projects |
| **C:\Users\pc\source\repos** | `C:\Users\pc\source\repos\*` | None | Visual Studio C# Console (`My Project`, `Myconst`, `test`) & C++ (`cpp`) | Academic (`2023`) | First-year C#/C++ Visual Studio exercises |
| **focused-goodall** | `C:\Users\pc\Documents\antigravity\focused-goodall` | None | Git repo (`42cfbb1 Initial commit` by `ebrahim`, `2026-09-07`) | Empty / initial scratch worktree | Antigravity Git worktree artifact; not a standalone product |
| **Hisham & Bahnsy Portfolios** | `Desktop\Ebrahim Amer\{H,bahnasy1}` | External zip archives (`portfolio_Bahnsy-main`, `my protofolio`) | HTML/CSS/JS | External / Friend / Client Archives | Files carry other engineers' names (`Hisham El Sayed`, `Abdelrahman El-Bahnsy`) + their personal CVs. Authorship/permission not proven locally; excluded from personal portfolio |

---

## 4. Key Strategic Discovery Takeaways

1. **The Current Portfolio Misrepresents Ebrahim's Real Engineering Level:**
   The live site (`New Portfolio`) hides **four** serious, modern TypeScript/React/Next.js projects discovered on disk (`Business Buddy`, `Ahmed&Akram`, `Ramz-Elshrq`, `Dash / V8-Dashboard`) plus `Luqya` and `Clinica`, while spending **6 of 9 project slots** on student HTML/CRA exercises (`NTI/fake-store`, `NTI/Dashboard`, `NTI/Pets`, `final-project`), an un-deployed `Aster Atelier` template renamed `LUXE`, and an older copy of the portfolio itself.
2. **Real Commercial Depth Is Already Proven (Reconciled Live URL & Git Breakdown):**
   - **Three Verified Live Tier A Commercial Repos (`Growfet`, `Rashet Etr`, `Growtech`):** Combined **`110` commits authored by Ebrahim out of `129` total commits** (`55/61` Growfet, `41/50` Rashet Etr, `14/18` Growtech; remaining `19` commits are `18` under `unknown` with a separate email and `1` by `Fatma Ahmed`). All 3 rendered cleanly on desktop (`1440x900`) and mobile (`390x844`, `overflowX: false`) in real Chrome on `2026-12-01` (with `tech.growfet.com` serving the live Growtech app while `growtech.app` serves a redirect stub).
   - **Four Commercial Repos Including `Ramz Elshrq`:** Combined **`111` commits authored by Ebrahim out of `130` total commits** (`110/129` + `1/1` in `Ramz-Elshrq`; `https://ramzelshrq.com/` failed DNS resolution on `2026-12-01` and remains an unverified reference pending host check).
3. **Strong Modern Architecture Capabilities Wait to Be Highlighted:**
   - **Next.js 15 App Router + React 19 + Monorepo Shared Types + Bilingual RTL SaaS UX** (`Business Buddy`)
   - **Browser-Side SQLite WASM (`sql.js`) + IndexedDB Persistence** (`Rashet Etr`)
   - **Custom Feature-Sliced E-Commerce Studio + Micro-Zoom + Accessibility AA Refactoring** (`Ahmed&Akram`)
   - **Next.js 14 Enterprise Dashboard + Radix UI + `@dnd-kit` + `cmdk` + Chart.js + TanStack Query** (`Dash / V8-Dashboard`)
   - **Bilingual Enterprise Catalog + Leaflet Interactive Map + Strict ESLint TS** (`Ramz-Elshrq`)
