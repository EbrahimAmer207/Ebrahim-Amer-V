# Technical Decisions Register (Finalized Direction)

**Status:** **Phase 0 Approved Architectural Direction (`2026-12-01`)**. Planning/Gate checks active; Phase 1 implementation awaits separate explicit user approval.

---

## 1. Confirmed Architectural Baseline

1. **Public Developer Positioning:** Strictly **Front-End Developer / UI Engineer** (`React.js`, `Next.js`, `TypeScript`, Design Systems, Bilingual RTL/LTR UI, Performance Optimization). Backend infrastructure remains internal only.
2. **Frontend Stack:** Next.js App Router + React 19 + TypeScript (`strict: true`), CSS Tokens + CSS Modules with CSS Logical Properties.
3. **Themes & Bilingual Parity:** First-class Light Mode (`#FAF9F7`) & Dark Mode (`#0B0C0F`) with zero-FOUC initialization + native English (`LTR`) & Arabic (`RTL`).
4. **Curation Preservation Policy:** Preserve all database records, fallback content, and local project directories; hide low-signal/unverified public cards (`is_visible = false` in future approved phase) rather than deleting records.
5. **Curated Project Pipeline:**
   - **Stage 1 Verified Live Anchors (`110/129` Ebrahim commits):** `Growfet`, `Rashet Etr`, `Growtech` (`https://tech.growfet.com/`).
   - **Stage 2 Conditional Queue:** `#1 Business Buddy` (Priority #1 Next.js Demo Candidate), `#2 Ahmed & Akram Atelier` (subsequent), `#3 Dash / V8-Dashboard` (optional subsequent if quality justifies inclusion). `Ramz Elshrq` (`111/130` combined) stays queued pending verified live hosting.

---

## 2. Finalized Decisions Matrix (`TD-1` – `TD-7`)

| ID | Decision Topic | Approved Decision (`2026-12-01`) | Constraints & Execution Rules |
|---|---|---|---|
| **TD-1** | **Database & CMS Strategy** | **Approved: Phased Hybrid** | Retain existing Supabase initially (`Phase 1` cookie-free public adapter + hardened guards), introduce a typed `PortfolioRepository` abstraction cleanly decoupling Next.js UI from storage vendors, and keep **Laravel 11/12 REST API** as the planned future backend option. **Do not migrate data yet.** |
| **TD-2A** | **Hosting Provider for Future Laravel API** | **Deferred** | Defer Railway / VPS / Cloudflare R2 selection until infrastructure requirements, traffic needs, and actual hosting costs are evaluated before any future Laravel phase. |
| **TD-2B** | **Laravel Repository Topology** | **Approved: Separate Laravel API Repository** | Keep `New Portfolio` (`Ebrahim-Amer-V`) clean as a standalone Next.js repository; create a separate dedicated repository (`portfolio-api` or similar) if/when Laravel backend implementation is explicitly approved. |
| **TD-3** | **Bilingual URL & Routing Strategy** | **Approved: `/` English Default + `/ar/*` Arabic** | Keep English at `/` (`/`, `/projects/[slug]`) and Arabic RTL at `/ar/*` (`/ar`, `/ar/projects/[slug]`), rendered on server with matching `lang`, `dir="ltr"|"rtl"`, and `hreflang` alternates. |
| **TD-4** | **Selective 3D Depth Strategy** | **Approved: CSS-Based 3D Depth Only** | Use pure CSS perspective/depth and compositor transitions (`0 KB` WebGL payload). **No WebGL implementation** (remove `<Background3D />` canvas loop cleanly). |
| **TD-5** | **Primary Portfolio Domain & Legacy Redirect Recommendation** | **Approved: Keep Current Primary Domain Temporarily; Do Not Change DNS/Deploy Settings Now** | Keep `https://ebrahim-amer-v.vercel.app/` as the temporary primary domain for the active Next.js v5 deployment. *(See Section 3 below for the prepared redirect/migration recommendation for legacy `https://ebrahim-amer.vercel.app/`.)* |
| **TD-6** | **Growtech Canonical Alignment** | **Approved Recommendation: `https://tech.growfet.com/`** | Reference `https://tech.growfet.com/` as Growtech's canonical host across portfolio copy/links (`HTTP 200` live app). **Do not modify the external `Desktop\Growtech` repository.** |
| **TD-7** | **Execution Sequence** | **Approved: Incremental (`Phase 0` -> `Phase 1` Only After Separate Approval)** | Execute Phase 0 inspection/backup/specification now; stop and wait for explicit approval before Phase 1 begins. |

---

## 3. Domain Migration & Redirect Recommendation (`TD-5` — Advisory Only)

Observed live state (`2026-12-01`):
- `https://ebrahim-amer-v.vercel.app/` (`HTTP 200`) serves the current Next.js 16 application (`Title: Ebrahim Amer | Premium Front-End Engineer & React Developer`).
- `https://ebrahim-amer.vercel.app/` (`HTTP 200`) still serves the older Vite/Supabase v4 app (`Title: Ebrahim Abdelmonem | Front-End Developer`), yet `src/app/layout.tsx` (`openGraph.url`) and `src/app/projects/[slug]/page.tsx` (`openGraph.url`) point to `https://ebrahim-amer.vercel.app/`.

**Recommended Action (When Deployment Updates Are Authorized Later — Zero DNS/Deploy Edits Now):**
1. **In Phase 1 Codebase Metadata:** Centralize canonical domain via `NEXT_PUBLIC_SITE_URL` environment variable (`fallback: https://ebrahim-amer-v.vercel.app`) for `metadataBase`, `robots.ts`, `sitemap.ts`, and `openGraph.url` so code metadata matches the actual primary live host instead of linking to the stale v4 site.
2. **Legacy `ebrahim-amer.vercel.app` Cutover Options (Future Deploy Gate):**
   - *Preferred Option A (Domain Swap in Vercel):* Once the redesigned Next.js portfolio finishes Phase 6 verification, attach `ebrahim-amer.vercel.app` (or a custom domain such as `ebrahimamer.dev`) to this Vercel project and configure a permanent `308`/`301` redirect from `ebrahim-amer-v.vercel.app` → canonical URL.
   - *Option B (Keep `ebrahim-amer-v.vercel.app` Primary):* Deploy a lightweight `301` permanent redirect in the old Vite project's `vercel.json` forwarding all traffic from `https://ebrahim-amer.vercel.app/*` → `https://ebrahim-amer-v.vercel.app/:splat`.
