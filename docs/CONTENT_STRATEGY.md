# Content Strategy & Honest Case Study Specification

**Constraint Compliance:** Existing portfolio entries (`src/data/projectsData.ts`), Supabase database rows, and live cards remain **completely untouched** right now. When future implementation begins, legacy/unverified cards will be **hidden from public portfolio visibility (`is_visible = false`) — preserving all records and local files intact**.  
**Positioning Rule:** Present Ebrahim strictly as a **Front-End Developer / UI Engineer** (React.js, Next.js, TypeScript). Keep Laravel, PHP, C#, and CMS backend setup internal.

---

## 1. Curated Portfolio Lineup & Phasing Policy

### 1.1 Stage 1 — Immediate Launch Projects (Verified Live Commercial Proof)
These **3 projects** carry verified `HTTP 200` live deployments (re-validated `2026-12-01`) and reconciled commit histories (**`110` commits authored by Ebrahim out of `129` total commits**):

1. **Growfet** — `https://www.growfet.com/` (`HTTP 200`, `55/61` Ebrahim commits)
2. **Rashet Etr (`رشة عطر`)** — `https://rashet-etr.growfet.com/` (`HTTP 200`, `41/50` Ebrahim commits)
3. **Growtech** — `https://tech.growfet.com/` (`HTTP 200`, `14/18` Ebrahim commits — reconcile canonical `growtech.app` redirect in Growtech repo)

### 1.2 Stage 2 — Conditional Tier B Additions (Add Only After Live Demo & Cleanup Gate)
4. **Business Buddy *(Priority #1 Next.js Showcase)*** — Add immediately after short-circuiting `/store` offline localhost calls and deploying `apps/web` to a verified `HTTP 200` URL labeled transparently as an **Interactive Next.js 15 Demo Sandbox** (normalizing Git authorship before linking any public source).
5. **Ahmed & Akram Atelier *(Subsequent Option #2)*** — Add only after `.git` initialization, replacing the `12` external Unsplash image URLs with optimized local WebP assets, cleaning dual API client references (`waheedClient` vs `sartorialApi`), and deploying a verified Vite preview URL.
6. **Dash / `V8-Dashboard` *(Optional Subsequent Option #3)*** — Include **only if** redundant `bootstrap`/`react-bootstrap` CSS bloat is removed, `<ProtectedRoute>` + `useDashboardLive()` gain clean standalone demo fallback data, placeholder docs are scrubbed, and the resulting UI quality justifies a public slot.
7. **Ramz Elshrq (`1/1` Ebrahim commit; `111/130` combined across 4 commercial repos)** — **Keep pending** until `ramzelshrq.com` resolves live (failed DNS check `2026-12-01`) or an authorized Vercel preview is verified `HTTP 200`.

### 1.3 Contextual Credential & Future Visibility Curation
- **Clinica (`https://clinica-doctor-appointment-booking.vercel.app/` — `HTTP 200`):** Mention honestly under **DEPI Training Experience** as a *4-developer DEPI graduation team project* scoped to your verified React/TypeScript frontend modules—never occupy a featured solo project card.
- **Entries Planned to Hide Later (`is_visible = false`, Preserve DB Rows):** `luxe-ecommerce` (`Bahaa`), `aetheria-estate` (`final-project` behind Vercel login), `apex-ecommerce`, `nexus-dashboard`, `nimbus-weather` (`Weather Widget` on `pets-cmsq`), and `supabase-portfolio`.

---

## 2. Per-Project Case Study Specification & Evidence Requirements

Every published case study (`en` & `ar`) follows an honest **Context -> Front-End Architecture -> Challenges -> Verifiable Outcomes** template. **No invented numbers, conversion percentages, or synthetic Core Web Vitals.**

### 2.1 Growfet — EdTech Academy Platform
- **Verifiable Assets Needed:** Fresh `1440×900` & `390×844` WebP screenshots (`/`, `/ar/services`, `/application`), live link (`https://www.growfet.com/`), private repository indicator (`55/61` commits by Ebrahim in org repo). *(Fix `annie-spratt...svg` 404 in Growfet repo when maintaining.)*
- **Honest Story & Technical Evidence:**
  - *Problem:* Needed a dual-language (`en` + `/ar/`) marketing, course discovery, student application, and trainee showcase portal with snappy navigation.
  - *Front-End Decisions:* Feature-based React 19 SPA (`features/*`, `components/*`, `locales/`), route-level `React.lazy()` + `Suspense` code splitting, `@tanstack/react-query` API state caching (`/api/public/trainees`), React Router 7 nested locale routes (`/ar/*`), `react-leaflet` interactive maps.
  - *Verified Outcomes:* Deployed commercial platform serving dual EN/AR routes cleanly across desktop and mobile (`390×844`, `0px` horizontal overflow verified).

### 2.2 Rashet Etr (`رشة عطر`) — Arabic RTL Luxury Fragrance Storefront
- **Verifiable Assets Needed:** Desktop + mobile WebP captures (hero, catalog, cart/checkout), live link (`https://rashet-etr.growfet.com/`), private repo note (`41/50` commits by Ebrahim).
- **Honest Story & Technical Evidence:**
  - *Problem:* Build an Arabic-first RTL fragrance shopping experience that stays responsive and browsable even when network/API settings requests stall.
  - *Front-End Decisions:* Feature-Sliced architecture (`features/*`, `shared/*`, `widgets/Header`), lazy dynamically imported **SQLite compiled to WebAssembly (`sql.js`)** paired with **IndexedDB binary persistence (`Rashet3trSQLite`)** in `src/shared/db/sqliteDb.js`, Swiper product galleries, Google Identity Sign-In UI.
  - *Honest Caveat to Acknowledge Cleanly:* Observed live network timeouts on `/api/v1/settings` and `/api/v1/articles/latest` gracefully trigger the local catalog fallback so shopping flows stay interactive without blank crashes.

### 2.3 Growtech — Digital Agency & Project Estimator Platform
- **Verifiable Assets Needed:** Desktop + mobile WebP captures (`/`, `/portfolio`, Command Palette / Project Estimator modal), verified live link (`https://tech.growfet.com/`), private repo note (`14/18` commits by Ebrahim, `1` by collaborator).
- **Honest Story & Technical Evidence:**
  - *Problem:* Present Arabic RTL agency services, works gallery, keyboard navigation, and interactive scope estimation cleanly without heavy CSS framework bloat.
  - *Front-End Decisions:* `React 19.2` + `TypeScript` + `Vite 8` using custom modular tokens/CSS, `React.lazy()` splitting across both pages and heavy modals (`CommandPalette`, `ProjectEstimatorModal`), JSON-LD structured graphs (`Organization`, `WebSite`, `Service`, `BreadcrumbList`), zero console/network errors on live `tech.growfet.com`.
  - *Reconciliation Item:* Align Growtech's `canonical` / `sitemap.xml` / `robots.txt` (`growtech.app`) with active host `https://tech.growfet.com/`.

### 2.4 Business Buddy *(Stage 2 — #1 Next.js Showcase Once Preview Is Live)*
- **Verifiable Assets Needed:** Hosted `HTTP 200` preview URL (clearly labeled **Interactive Next.js 15 Demo Sandbox**), WebP captures in both Arabic RTL & English LTR + Light & Dark themes (`/dashboard/pos`, `/dashboard/copilot`, `/store`), and normalized showcase Git link (resolving `24` commits authored under `Business Buddy Architect`).
- **Pre-Publish Evidence Required:** Short-circuit `/store` initial `127.0.0.1:8000` fetch when `NEXT_PUBLIC_API_URL` is unset, and explicitly document which behaviors are client-side deterministic demo simulations (`isDemoMode`, `demo-copilot.ts`, `DEMO_SAMPLE_EXTRACTIONS`) vs multi-tenant backend contracts (`@business-buddy/ts-types`).
- **Honest Story & Technical Evidence:** Next.js 15 App Router + React 19 + TypeScript monorepo SaaS UI featuring logical CSS RTL/LTR parity, progressive disclosure (`simple` vs `advanced` accounting toggle), POS (`Ctrl+K`, barcode/voice helper, thermal QR receipts), bilingual OCR review workbench, SWR memory/`sessionStorage` client cache (`api-client.ts`), and `0` TS/ESLint errors verified locally.

### 2.5 Ahmed & Akram Atelier *(Stage 2 — Option #2 Once Prepared)*
- **Pre-Publish Evidence Required:** Real Git repo initialized under `@EbrahimAmer207`, replacement of `12` external Unsplash URLs with optimized local WebP images, unified API client config (removing dead `wa7eed.growfet.com` timeout), and verified `HTTP 200` demo URL labeled honestly as a bespoke UI engineering showcase/prototype.
- **Honest Story & Technical Evidence:** React 18 + TypeScript + Vite feature-sliced UI (`InteractiveLookBuilder`, `FabricMicroZoom`, `SizePassportModal`, `VipBookingModal`, `@media print` pass), pre-hydration RTL/LTR direction script, Zustand state store, documented WCAG AA contrast upgrade (`#66625B` at `5.2:1`), `tabular-nums`, and `44px` mobile dock targets.

### 2.6 Dash (`V8-Dashboard`) *(Stage 2 — Optional #3 Only If Quality Gate Passes)*
- **Inclusion Threshold:** Include **only** if `bootstrap` / `react-bootstrap` is cleanly removed from `globals.scss` and `package.json`, a clean demo snapshot fallback renders the 19 admin routes smoothly without external SQL Server errors, placeholder docs are cleaned, and live Vercel preview is `HTTP 200`. Public link: `https://github.com/EbrahimAmer207/V8-Dashboard`.

---

## 3. Bilingual Content Rules (`EN` & `AR`) & Trust Boundaries

1. **Bilingual Parity Across All CMS Entities:**
   - Every editable public entity (`hero_content`, `about_content`, `projects`, `skills`, `experiences`, `site_settings`) stores crisp English and Arabic copy (`*_en` / `*_ar` JSONB or paired columns — extending `src/lib/supabase/types.ts` instead of keeping Arabic only in `brand_name_arabic`).
   - Write natural, concise Arabic UI copy (not stiff word-for-word machine translation), preserving English technical terms (`Next.js`, `TypeScript`, `App Router`, `SQLite WASM`, `ISR`) inside inline `<span dir="ltr">` chips where standard in engineering prose.
2. **Resume, Skills & Credentials Integrity:**
   - **Hero Proof Metrics:** Replace stale `"9+ Projects Built"` and fabricated scorecards with verified facts (e.g., `"3+ Live Commercial Web Platforms"`, `"React 19 · Next.js · TypeScript"`, `"Bilingual RTL & LTR Specialist"`).
   - **Skills Taxonomy:** Feature `Languages` (`TypeScript`, `JavaScript ES6+`, `HTML5 / CSS3`, `SQL`), `Frontend & Architecture` (`React 19`, `Next.js App Router`, `TanStack Query`, `Zustand`, `Tailwind CSS`, `CSS Modules`), and `Quality & Tooling` (`Browser Storage / WASM`, `Web Performance & CWV`, `WCAG AA Accessibility`, `Vitest / Playwright`, `Git`). Exclude PHP, Laravel, Bootstrap showcase fluff, and "ChatGPT / Prompt Engineering" skill cards.
   - **Experience & PDFs:** Remove or keep unpublished `cert_url` links unless verified HTTP `200` PDFs exist inside `public/Files/`; fix Command Palette CV link to `/Files/EBRAHIM_ABDELMONEM_CV.pdf` (with updated Front-End-only CV when ready).
