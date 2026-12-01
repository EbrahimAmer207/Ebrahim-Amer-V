# Recommended Portfolio Project Selection & Curation Strategy

**Target Role Positioning:** **Front-End Developer / UI Engineer** (React.js, Next.js App Router, TypeScript, Design Systems, Performance Optimization, Accessible Bilingual RTL/LTR UI).  
**Current Freeze Rule:** All existing portfolio data (`src/data/projectsData.ts`), Supabase records, and UI cards remain **unchanged** right now. Neither Phase 1 nor Phase 2 starts until explicit approval is granted.

---

## 1. Strategic Diagnosis: Quality Over Quantity

The current live portfolio (`src/data/projectsData.ts`) displays **9 projects**, of which **6 are training exercises, un-deployed templates (`Aster Atelier` shown as `LUXE`), an auth-gated Vercel preview (`Aetheria` → Vercel Login), broken/mismatched deployments (`Nimbus` → `Weather Widget` on `pets-cmsq`), or an older version of the portfolio itself**. Meanwhile, **5 high-signal TypeScript/React/Next.js projects** sit hidden on disk (`Business Buddy`, `Ahmed&Akram`, `Dash / V8-Dashboard`, `Ramz-Elshrq`, `Luqya`).

**Recommended Cap:** **5 to 6 curated public projects total** (3 Verified Live Tier A commercial anchors + 2–3 staged Tier B Next.js/TypeScript/UI showcases once demo URLs are verified), plus honest team mention of **Clinica** inside Experience.

---

## 2. Recommended Portfolio Lineup (Strictly Distinguishing Live vs. Pending URLs)

### Stage 1 — Immediate Verified Live Commercial Anchors (3 Tier A Platforms)
Only these **3 commercial platforms** have both verified live deployments (`HTTP 200`, rendered DOM/routes + `390x844` `overflowX: false` confirmed `2026-12-01`) and direct personal Git authorship (**`110` commits by Ebrahim out of `129` total commits** across the 3 Tier A repos; adding `Ramz Elshrq` yields **`111/130`** across all 4 commercial repos):

| Slot | Project | Front-End Framing | Exact Git Authorship (`shortlog -sne`) | Verified Live URL (`2026-12-01`) |
|---|---|---|---|---|
| **#1 Featured** | **Growfet** | Bilingual EdTech Academy Platform (React 19, Vite, TanStack Query, `/ar/` mirror routes) | `55` by Ebrahim (`54` `ebrahim`, `1` `Ebrahim Abdelmonem Amer`) + `6` `unknown` (`61` total) | **Verified `HTTP 200`:** `https://www.growfet.com/` |
| **#2 Featured** | **Rashet Etr (`رشة عطر`)** | Luxury Arabic RTL Fragrance Storefront (React 19, Feature-Sliced UI, lazy `sql.js` WASM + IndexedDB) | `41` by Ebrahim (`40` `ebrahim`, `1` `Ebrahim Abdelmonem Amer`) + `9` `unknown` (`50` total) | **Verified `HTTP 200`:** `https://rashet-etr.growfet.com/` |
| **#3 Featured** | **Growtech** | Arabic RTL Agency & Project Estimator (React 19, TypeScript, custom tokens, JSON-LD SEO) | `14` by `ebrahim` + `3` `unknown` + `1` `Fatma Ahmed` (`18` total) | **Verified `HTTP 200`:** `https://tech.growfet.com/` *(reconcile vs redirect `growtech.app`)* |

#### Growtech Canonical Domain Reconciliation Note
- **Observed Behavior (`2026-12-01`):** `https://tech.growfet.com/` serves the actual Growtech React application (`HTTP 200`, `<title>Growtech — حلول رقمية متكاملة</title>`), whereas `https://growtech.app/` returns an `HTTP 200` client redirect page (`<title>Redirecting...</title>`). Inside `Growtech`, however, `index.html` (`<link rel="canonical">`, `og:url`, JSON-LD), `public/robots.txt`, and `public/sitemap.xml` all reference `https://growtech.app/`.
- **Recommended Reconciliation:** Keep `https://tech.growfet.com/` as the verified live portfolio link unless `https://growtech.app/` is switched to serve the production bundle directly, and update `index.html` / `robots.txt` / `sitemap.xml` so canonical tags and active host match one single URL.

---

### Stage 2 — Ranked Tier B Promotion Queue (Demo Deployment Required Before Publishing)
Do **not** display unverified or localhost-only projects as "Live". Promote them cleanly in the order below as verified live preview URLs go online:

| Queue Order | Project | Candidate Role | Git & Authorship State | Why This Order |
|---|---|---|---|---|
| **Priority #1 (First Next.js Candidate)** | **Business Buddy** | **Flagship Next.js 15 + React 19 + TypeScript SaaS** (`/store` & POS/ERP dashboard) | `24` local commits under `Business Buddy Architect` (no remote yet) | Highest technical & hiring impact: proves Next.js 15 App Router, `@business-buddy/ts-types`, RTL/LTR Tailwind, `Ctrl+K` command palette, SWR cache, and built-in `isDemoMode` across POS/Copilot/OCR/Reports. |
| **Subsequent Option #2** | **Ahmed & Akram Atelier** | **Bespoke UI Engineering & Craft Showcase** (React 18 + TS + Vite + Zustand + Framer/Lenis) | `.agents/` + `NOTES.md` evidence (no `.git` folder locally yet) | Highest visual polish (Look Builder, Micro-Zoom, Size Passport, `@media print` pass, WCAG AA `5.2:1`), evaluated second because it is Vite SPA rather than Next.js and needs asset/Git prep. |
| **Subsequent Option #3** | **Dash (`V8-Dashboard`)** | **Next.js 14 Enterprise Dashboard Replacement** (Radix + Tailwind v4 + Chart.js + `@dnd-kit` + `cmdk`) | `3/3` commits by `ebrahim` on `EbrahimAmer207/V8-Dashboard` | Ready Next.js 14 TypeScript replacement for the static HTML `Nexus` card; evaluated third because it mixes Bootstrap with Tailwind/Radix and needs standalone mock/demo wiring. |
| **Additional Option #4** | **Ramz Elshrq** | **Bilingual B2B Catalog + Leaflet Map** (`React 18 + TS 5.5`, `186` files) | `1/1` commit by `ebrahim` on `Growfet/ramz_elsharq` | Commercial TS codebase ready once its host is verified (`ramzelshrq.com` & `www.ramzelshrq.com` failed DNS check on `2026-12-01`) or a preview URL is deployed. |
| **Additional Option #5** | **Luqya (`لقيا`)** | **Arabic Event-Tech & QR Check-In Portal** (`React 19 + Vite 8 + html5-qrcode`) | `3/3` commits by Ebrahim (`2` `ebrahim`, `1` `Ebrahim Abdelmonem Amer`) | Optional supporting event-tech entry after adding `React.lazy`, route guards, and demo fallback. |

---

## 3. Visibility Curation Plan: Entries to Hide (Preserve Underlying Records)

When the portfolio update is approved in a future implementation phase, treat cleanup strictly as **hiding public portfolio cards (`is_visible = false` / archived visibility)**—**never** deleting database records, draft case studies, or local folders. Until approval, `src/data/projectsData.ts` and current cards remain **unchanged**.

| Current Portfolio Slug | Local Source & Live URL Status (`2026-12-01`) | Planned Visibility Action & Rationale |
|---|---|---|
| `luxe-ecommerce` | `Desktop\Bahaa` (`Aster Atelier`), empty `demoUrl`, unverified `luxe-fashion.com` sitemap | **Hide public entry** (keep records): `21` leftover `.rebuilt` files, placeholder branding mismatch (`ASTER` screenshot), superseded by `Ahmed & Akram` and `Rashet Etr`. |
| `aetheria-estate` | `Desktop\final-project`, live URL hits **Vercel Login gate** | **Hide public entry** (keep records): public visitors cannot even view the preview (`vercel.com/login`) + early CRA Lorem Ipsum template. |
| `apex-ecommerce` | `Desktop\NTI\fake-store`, `HTTP 200` (`FakeStore - عرض المنتجات`) | **Hide public entry** (keep records): early NTI training task over-packaged as enterprise work. |
| `nexus-dashboard` | `Desktop\NTI\Dashboard`, `HTTP 200` (`DASHMIN - Bootstrap Admin Template`) | **Hide public entry** (keep records): HTML Bootstrap template; cleanly superseded once **Dash (`V8-Dashboard`)** or **Business Buddy** demo is live. |
| `nimbus-weather` | `Desktop\NTI\Weather`, `HTTP 200` (`Weather Widget` on mismatched `pets-cmsq` slug) | **Hide public entry** (keep records): small widget under mismatched `pets-` subdomain. |
| `supabase-portfolio` | `Desktop\Portfolio - Copy - Copy`, `HTTP 200` at `ebrahim-amer.vercel.app` (older v4) | **Hide public entry** (keep records): meta-portfolio card showing an older version of your portfolio. |

**Experience Timeline Placement:**
- **Clinica (`https://clinica-doctor-appointment-booking.vercel.app/` — Verified `HTTP 200`):** Mention honestly under **DEPI Training Experience** as a *4-developer DEPI graduation team project* scoped to your verified front-end work rather than using a main solo project card.

---

## 4. Actionable Pre-Publish Checklists (Future Work — Awaiting Approval)

### Tier A Maintenance
1. **Growtech:** Align `Growtech/index.html`, `public/robots.txt`, and `public/sitemap.xml` with whichever primary host (`https://tech.growfet.com/` vs `https://growtech.app/`) should be canonical, and audit `CustomCursor` for UX restraint.
2. **Growfet & Rashet Etr:** Keep existing verified live URLs and describe concrete front-end engineering (`sql.js` WASM + IndexedDB, TanStack Query, EN/AR URL routing, RTL) without synthetic Lighthouse badges.

### Tier B Demo Queue (Ordered)
1. **Business Buddy (Priority #1 — First Next.js Demo Candidate):**
   - [ ] Short-circuit `/store` (`STORE_ITEMS`) when `NEXT_PUBLIC_API_URL` is unset so no failed `127.0.0.1:8000` request fires before fallback (`isDemoMode` already works across POS, AI Copilot, OCR, Reports, Settings, Login, Onboarding).
   - [ ] Deploy `apps/web` to a verified `HTTP 200` Next.js preview URL (labeled honestly as an Interactive Demo Sandbox) and verify RTL/LTR hydration.
   - [ ] Align commit authorship before any public repo link.
2. **Ahmed & Akram Atelier (Option #2):**
   - [ ] Initialize `.git`, replace `12` external Unsplash URLs with optimized local WebP assets, reconcile offline fallback (`waheedClient` vs `sartorialApi`), and deploy Vite preview.
3. **Dash / `V8-Dashboard` (Option #3):**
   - [ ] Remove `bootstrap` / `react-bootstrap` CSS imports from `globals.scss` and `package.json`, add a read-only demo snapshot fallback in `useDashboardLive()` + `<ProtectedRoute>`, scrub placeholder URLs in docs, and deploy to Vercel.
4. **Ramz Elshrq (Host Check / Option #4):**
   - [ ] Confirm live production hosting status for `ramzelshrq.com` (currently unresolved DNS) or deploy a verified preview build.

---

## 5. Front-End Hiring Gap Analysis

1. **Zero Live Deployed Next.js App Outside This Portfolio:** All 3 verified live commercial platforms (`Growfet`, `Rashet Etr`, `Growtech`) are Vite SPAs, while both local Next.js apps (`Business Buddy` Next.js 15, `Dash` Next.js 14) have no live preview URL yet. Shipping **Business Buddy** as the **first Next.js demo candidate** (alongside fixing Next.js 16 ISR on this portfolio) closes this gap directly.
2. **Automated Front-End Tests (`Vitest` / `Playwright`):** Adding unit + E2E smoke/a11y tests on the Next.js showcase apps proves senior-track discipline.
3. **Public Readable TypeScript Repos (`@EbrahimAmer207`):** Because the `Growfet/*` org repos may be private, having clean public Next.js/TypeScript repos (`New Portfolio`, cleaned `V8-Dashboard`, plus sanitized `Business Buddy` frontend or `Ahmed&Akram`) boosts recruiter confidence.
