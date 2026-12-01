# Portfolio Project Evaluation & Classification

**Evaluation Lens:** **Front-End Engineer** specializing in **React.js, Next.js, TypeScript, modern Front-End architecture, UI engineering, and performance**.  
**Audience:** Technical recruiters, Front-End team leads, engineering managers, software companies, and selective freelance clients.  
**Evaluation Rule:** Zero inflated claims. Every score, URL status, commit count, and tier is strictly grounded in directly inspected code, Git history (`git shortlog -sne`), and HTTP verification performed on `2026-12-01`. Existing portfolio data (`src/data/projectsData.ts`) and cards remain unchanged pending explicit approval.

---

## Classification Key

| Tier | Label | Meaning |
|---|---|---|
| **A** | **Portfolio Ready** | Real commercial product, verified live URL (`HTTP 200`), verified personal authorship, strong Front-End value (only minor copy/canonical polish needed). |
| **B** | **Worth Improving** | High technical or UI engineering value on disk; requires targeted pre-publish steps (hosting a verified live URL/demo, cleaning Git attribution, or minor bundle/route cleanup). **Business Buddy** is Priority #1 as the first Next.js demo candidate, followed by **Ahmed & Akram** and **Dash** as subsequent options. |
| **C** | **Useful Supporting Project** | Legitimate team or contextual proof that supports experience/credentials, but weaker than Tier A/B for primary showcase cards. |
| **D** | **Hide from Portfolio** | Beginner exercises, template clones, superseded duplicates, off-scope backend/C# projects, or external developers' files. **Action policy:** Hide from public portfolio visibility (`is_visible = false`) rather than deleting database records, notes, or local codebases. |

---

## Summary Matrix (Live URL Status & Authorship Clarified `2026-12-01`)

| Project | Stack (FE Focus) | Exact Git Authorship (`shortlog -sne`) | URL Verification (`2026-12-01`) | Classification | Primary Decision |
|---|---|---|---|---|---|
| **Growfet** | React 19, Vite, TanStack Query, RRD 7, Leaflet | `61` total (`54` `ebrahim`, `1` `Ebrahim Abdelmonem Amer` = **`55` by Ebrahim**; `6` `unknown`) | **Verified Live (`HTTP 200`):** `https://www.growfet.com/` | **A — Portfolio Ready** | Keep as #1 Commercial Anchor (refine copy to verifiable metrics) |
| **Rashet Etr** | React 19, Vite 8, `sql.js` WASM, IndexedDB, RTL | `50` total (`40` `ebrahim`, `1` `Ebrahim Abdelmonem Amer` = **`41` by Ebrahim**; `9` `unknown`) | **Verified Live (`HTTP 200`):** `https://rashet-etr.growfet.com/` | **A — Portfolio Ready** | Keep as RTL E-Commerce & Browser DB Showcase |
| **Growtech** | React 19, TypeScript, Vite 8, Custom CSS, JSON-LD | `18` total (`14` `ebrahim`; `3` `unknown`; `1` `Fatma Ahmed`) | **Verified Live (`HTTP 200`):** `https://tech.growfet.com/` *(note: `growtech.app` serves redirect page `Redirecting...`)* | **A — Portfolio Ready** | Keep using `tech.growfet.com`; reconcile canonical tags in code |
| **Business Buddy** | Next.js 15, React 19, TypeScript, Tailwind RTL, Monorepo | `24` total (all authored under local identity `Business Buddy Architect`; no remote) | None (`127.0.0.1:3000` local ref only — **unverified publicly**) | **B — Priority #1 Next.js Demo** | **First Next.js demo candidate:** deploy live preview + normalize Git author |
| **Ahmed & Akram** | React 18, TypeScript, Vite, Zustand, Tailwind, Framer/Lenis | No `.git` locally (`.agents/` + `NOTES.md` evidence) | None (**no live URL**) | **B — Subsequent Option #2** | Prepare & deploy interactive demo + swap Unsplash placeholders + init Git |
| **Dash (`V8-Dashboard`)** | Next.js 14, React 18, TypeScript, Radix, Chart.js, `@dnd-kit`, `cmdk` | `3` total (`3/3` by `ebrahim`, `EbrahimAmer207/V8-Dashboard`) | None (**no live URL**) | **B — Subsequent Option #3** | Strip unused Bootstrap, wire demo mode, deploy to Vercel |
| **Ramz Elshrq** | React 18, TypeScript, Vite, Framer Motion, Leaflet | `1` total (`1/1` by `ebrahim`, `Growfet/ramz_elsharq`) | **Unverified / Unreachable:** `ramzelshrq.com` & `www.ramzelshrq.com` failed DNS resolution | **B — Commercial Code Ready (Pending URL)** | Keep off Tier A live list until live host or preview URL resolves with `HTTP 200` |
| **Luqya** | React 19, Vite 8, `html5-qrcode`, Custom CSS Tokens | `3` total (`2` `ebrahim`, `1` `Ebrahim Abdelmonem Amer` = **`3/3` by Ebrahim**) | None (`localhost:8000` local API ref) | **B — Optional Supporting** | Add `React.lazy`, route guards, demo mode & incremental TS |
| **Clinica (DEPI)** | React 19, TypeScript, Vite, Redux, TanStack Query, MUI/Antd/BS | No local `.git`; `1 of 4` equal DEPI team members | **Verified Live (`HTTP 200`):** `https://clinica-doctor-appointment-booking.vercel.app/` | **C — Supporting** | Cite under DEPI Experience with exact role scoping (not solo card) |
| **Bahaa (`Aster Atelier` / `LUXE`)** | Next.js 14, TypeScript, Tailwind, `.rebuilt` leftovers | No `.git` locally | **Unverified / Placeholder:** `luxe-fashion.com` in sitemap, empty `demoUrl` | **D — Hide Entry** | **Hide** portfolio card (preserve DB/local record); superseded by `Ahmed&Akram` |
| **`NTI/*`, `final-project` (`Aetheria`, `Apex`, `Nexus`, `Nimbus`), `Portfolio - Copy - Copy` (`Supabase CMS`)** | CRA / HTML / Vite exercises | Student & older portfolio repos | Mixed: `fake-store`/`dashboard` (`HTTP 200`), `pets-cmsq` (`Weather Widget`), `final-project` (**Vercel Login wall**), `ebrahim-amer.vercel.app` (older v4) | **D — Hide Entries** | **Hide** all 6 public cards from portfolio view (preserve underlying DB records) |
| **Archives / Backends / Other Repos** | HTML drills, XAMPP PHP, C# `.sln`, `focused-goodall`, `H`/`bahnasy1` | Mixed / coursework / external authors | None | **D — Exclude / Keep Hidden** | Keep off portfolio permanently |

---

## Detailed Project Evaluations

### Tier A — Portfolio Ready (Verified Live Commercial Proof)

#### 1. Growfet (`https://www.growfet.com/` — Verified `HTTP 200`) — **Tier A**
- **Git Authorship:** `61` total commits (`54` `ebrahim`, `1` `Ebrahim Abdelmonem Amer` = `55` by Ebrahim; `6` committed under `unknown` with a separate email).
- **Why It Matters for a Front-End Role:** Proves delivery of a real multi-page bilingual (`en` + `/ar/`) commercial platform in production. Demonstrates `@tanstack/react-query`, route-based `React.lazy` + `Suspense`, interactive maps (`react-leaflet`), and multilingual UX.
- **Honest Weaknesses:** Built in JavaScript (`App.jsx`) with Bootstrap 5 rather than TypeScript + custom Tailwind/CSS Modules; local `growfet-main` v1 folder clutters Desktop.
- **Required Polish Before Final Publish:** Replace unverified performance claims in case study copy with verifiable front-end architecture details.

#### 2. Rashet Etr (`https://rashet-etr.growfet.com/` — Verified `HTTP 200`) — **Tier A**
- **Git Authorship:** `50` total commits (`40` `ebrahim`, `1` `Ebrahim Abdelmonem Amer` = `41` by Ebrahim; `9` committed under `unknown` with a separate email).
- **Why It Matters for a Front-End Role:** Combines Arabic-first RTL luxury storefront design with uncommon client-side systems engineering: lazy-loaded `sql.js` (SQLite compiled to WebAssembly) persisted via binary storage in `IndexedDB` (`Rashet3trSQLite`), wrapped in clean Feature-Sliced folders (`features/*`, `shared/*`, `widgets/*`).
- **Honest Weaknesses:** Plain JS (no TS) and relies on external CDN `bootstrap.rtl.min.css` in `index.html`, adding a render-blocking external CSS roundtrip.
- **Required Polish:** Frame the case study around RTL UI craftsmanship and lazy WASM + IndexedDB client persistence while keeping Laravel internals out of public positioning.

#### 3. Growtech (`https://tech.growfet.com/` — Verified `HTTP 200`) — **Tier A**
- **Git Authorship:** `18` total commits (`14` `ebrahim`; `3` `unknown` with a separate email; `1` `Fatma Ahmed`).
- **Canonical Domain Reconciliation (`2026-12-01`):**
  - `https://tech.growfet.com/` serves the actual Growtech React application (`HTTP 200`, `<title>Growtech — حلول رقمية متكاملة</title>`), yet its served HTML declares `<link rel="canonical" href="https://growtech.app/" />`.
  - Meanwhile, `https://growtech.app/` returns an `HTTP 200` client redirect stub (`<title>Redirecting...</title>`), while `Growtech/index.html` (canonical, `og:url`, JSON-LD), `Growtech/public/sitemap.xml`, and `Growtech/public/robots.txt` all point to `https://growtech.app/`.
  - **Reconciliation Rule:** Use `https://tech.growfet.com/` as the verified live portfolio link right now, and align `Growtech`'s `index.html` canonical/JSON-LD, `robots.txt`, and `sitemap.xml` to a single chosen primary host (either `tech.growfet.com`, or serve the app directly on `growtech.app`).
- **Why It Matters for a Front-End Role:** Modern **React 19 + TypeScript + Vite 8** agency platform with custom CSS tokens, route & modal lazy loading, Command Palette, Project Estimator, and structured JSON-LD SEO.

---

### Tier B — High-Value Candidates (Staged Demo & Verification Queue)

#### 4. Business Buddy — **Tier B (Candidate #1: First Next.js Demo Candidate)**
- **Git Authorship:** `24` local commits authored under project identity `Business Buddy Architect`; no GitHub remote configured locally.
- **URL Status:** Local development reference (`127.0.0.1:3000`) only — no live deployed URL.
- **Why It Ranks First in Tier B:** Arguably the strongest front-end engineering showcase on disk. Directly proves **Next.js 15 App Router + React 19 + TypeScript + Tailwind logical RTL/LTR** on a multi-tenant SaaS (POS with `Ctrl+K` & barcode/voice lookup, progressive disclosure `simple`/`advanced` experience modes, OCR review UI, `/store` storefront) backed by `@business-buddy/ts-types`, custom SWR caching, and an **already-implemented built-in `isDemoMode` simulation** across `/login`, `/onboarding`, `/store`, `/dashboard/pos`, `/dashboard/copilot` (`demo-copilot.ts`), `/dashboard/documents`, and `/dashboard/reports`.
- **Remaining Demo Boundaries & Promotion Steps:**
  1. `/store` still calls `apiClient("/public/storefront")` (`127.0.0.1:8000` by default) before catching into `STORE_ITEMS` fallback — guard when `NEXT_PUBLIC_API_URL` is unset so no failed localhost request fires in production demo hosting, and label honestly as an Interactive Demo Sandbox (live multi-tenant PostgreSQL writes & Gemini API key require backend hosting).
  2. Deploy `apps/web` as a live Next.js preview URL (`HTTP 200`) and verify zero console/hydration errors in RTL & LTR.
  3. Normalize Git authorship (`24` commits currently under `Business Buddy Architect`) before publishing any showcase repo link.

#### 5. Ahmed & Akram Atelier — **Tier B (Subsequent Option #2: UI Engineering & Craft)**
- **Git Authorship:** No `.git` folder locally (built with Ebrahim's `.agents/` workflow and `NOTES.md` dated `2026-11-24`).
- **URL Status:** No live deployed URL (`waheedClient.ts` points to `https://wa7eed.growfet.com` which timed out on `2026-12-01`; `sartorialApi.ts` defaults to `http://localhost:8000/api/v1` with built-in offline catch fallback to local catalog / WhatsApp Concierge).
- **Why Evaluated Subsequent to Business Buddy:** Demonstrates standout bespoke UI craft (Interactive Look Builder, Fabric Micro-Zoom, Size Passport, VIP Groom print pass, WCAG AA `5.2:1` contrast, `tabular-nums`, 44px touch targets), but is a React 18 + Vite SPA rather than Next.js and currently uses `12` external Unsplash URLs without local Git history.
- **Promotion Steps:** Initialize Git, swap Unsplash URLs for optimized self-hosted WebP assets (honestly labeled), clean dual `waheedClient`/`sartorialApi` host references (`wa7eed.growfet.com` vs `localhost:8000`), and deploy a working interactive Vite preview.

#### 6. Dash (`V8-Dashboard`) — **Tier B (Subsequent Option #3: Next.js 14 Enterprise Dashboard)**
- **Git Authorship:** `3` total commits, `3/3` by `ebrahim` on `EbrahimAmer207/V8-Dashboard.git`.
- **URL Status:** No live deployed URL (`api.service.ts` defaults to `http://localhost:3001/api/v1`; `ARCHITECTURE.md` references placeholder `http://your-dotnet-api.com`).
- **Why Evaluated as Option #3:** Proves **Next.js 14 App Router + TypeScript + Radix UI + Chart.js + `@dnd-kit` + `cmdk` + TanStack Query** across `19` dashboard routes on Ebrahim's personal GitHub, making it the clean replacement for the HTML `Nexus` card. Ranked third because `/dashboard` is gated behind `<ProtectedRoute>` and `useDashboardLive()` has zero mock fallback (rendering `"Dashboard unavailable"` if API fails), while `globals.scss` actively imports `bootstrap/dist/css/bootstrap.min.css` and Bootstrap SCSS partials alongside Tailwind v4.
- **Promotion Steps:** Strip `bootstrap`/`react-bootstrap` from `globals.scss` and `package.json`, add a read-only demo snapshot fallback in `useDashboardLive` / `<ProtectedRoute>`, clean placeholder docs, and deploy to Vercel.

#### 7. Ramz Elshrq — **Tier B (Production TypeScript Codebase — Unverified Host)**
- **Git Authorship:** `1` consolidated commit, `1/1` by `ebrahim` on `Growfet/ramz_elsharq.git`.
- **URL Status (`2026-12-01`):** `https://ramzelshrq.com/` and `https://www.ramzelshrq.com/` failed DNS resolution (`The remote name could not be resolved`). It is an **unverified metadata/README reference**, not a confirmed live URL.
- **Evaluation:** Technically strong (`React 18.3 + TypeScript 5.5 + ESLint strict + Leaflet + CSS Logical Properties`, `186` files in `src/`), but held out of Tier A strictly until either the client domain goes live or a verified Vercel preview URL is deployed.

#### 8. Luqya (`لقيا`) — **Tier B (Optional Supporting Event-Tech App)**
- **Git Authorship:** `3` total commits (`2` `ebrahim`, `1` `Ebrahim Abdelmonem Amer` = `3/3` by Ebrahim on `Growfet/luqya.git`).
- **URL Status:** No live URL (`VITE_API_URL` points to `http://localhost:8000`).
- **Evaluation:** Clean feature-sliced Arabic SPA (`118` files, custom CSS tokens, `html5-qrcode` scanner), held back by plain JS usage, missing `React.lazy` route splitting / auth guards in `AppRouter.jsx`, and lack of live demo hosting.

---

### Tier C — Useful Supporting Project

#### 9. Clinica (`final-grad-project-main(1)`) — **Tier C**
- **URL & Authorship:** Live `HTTP 200` at `https://clinica-doctor-appointment-booking.vercel.app/`. Documented in `01-Project-Planning.md` as a **4-person DEPI graduation team project** (Ahmed Maher Algohary, Engy Alaa, Ebrahim Amer, Mohamed Hassan) with shared responsibilities; no local `.git` history exists on disk.
- **Assessment:** Keep as a contextual credential under **DEPI Experience** with honest team scoping and exact front-end module attribution, rather than assigning a top solo showcase slot (the frontend mixes `MUI v7`, `Ant Design v5`, and `Bootstrap 5`).

---

### Tier D — Hide from Portfolio (Preserve Underlying Project Records)

For all items below, the policy is **hiding the public portfolio entry (`is_visible = false` / archived view)** rather than destructively deleting database records or local files:

1. **`Bahaa` (`Aster Atelier` / `LUXE E-Commerce`):** Local demo template with `21` leftover `*.rebuilt.*` files, unverified `luxe-fashion.com` sitemap placeholder, empty `demoUrl`, and `ASTER` screenshot mismatch. **Hide public entry**; superseded in craft by `Ahmed & Akram` and `Rashet Etr`.
2. **`final-project` (`Aetheria Estate`):** Early CRA training app whose Vercel preview URL (`final-project-jzo2jpzib-...vercel.app`) now hits a **Vercel Login authentication wall**, plus Lorem Ipsum copy noted in `PORTFOLIO_AUDIT.md`. **Hide public entry.**
3. **`NTI/fake-store` (`Apex`), `NTI/Dashboard` (`Nexus`), `NTI/Weather` (`Nimbus`):** Bootcamp HTML/JS tasks repackaged as enterprise apps (`dashboard-psi-blue-10` literally serves `DASHMIN - Bootstrap Admin Template`; `pets-cmsq` serves a minimal `Weather Widget` under a mismatched `pets-` slug). **Hide public entries.**
4. **`Portfolio - Copy - Copy` (`Supabase Portfolio CMS`):** Live at `ebrahim-amer.vercel.app` as older portfolio v4; displaying a portfolio inside itself adds noise. **Hide public entry.**
5. **`Harvest/*`, `Alpha Tasks`, `2h/2`, `pato-master`, `D:\T-Square\*`, `D:\FCAI`, `C:\xampp\htdocs\*`, `C:\Users\pc\source\repos\*`, `MedicalApp-master`, `backend_app-main`, `Ebrahim Amer\H` / `bahnasy1`, `growfet-main`, `rشه عطر`, `focused-goodall`:** Training exercises, C#/ASP.NET backends, external developers' archives, or duplicate snapshots. **Keep off public portfolio.**
