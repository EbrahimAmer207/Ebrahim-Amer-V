# Open Decisions & Risk Register

---

## 1. Open Decisions Requiring User Input

| # | Decision | Options | Recommendation |
|---|---|---|---|
| **OD-1** | **Canonical Production Domain** | `https://ebrahim-amer.vercel.app` vs `https://ebrahim-amer-v.vercel.app` vs a custom domain (e.g. `ebrahimamer.dev`) | Purchase/use a clean custom `.dev`/`.com` domain if possible; otherwise standardize on `https://ebrahim-amer.vercel.app` everywhere (`layout.tsx`, `sitemap.ts`, `README.md`). |
| **OD-2** | **Hosting Target for Laravel API + DB + Media** | Railway / Render vs DigitalOcean/Hostinger VPS (Coolify/Forge) + Cloudflare R2 | VPS or Railway with PostgreSQL + Cloudflare R2 (10 GB free, zero egress) for durable media storage. |
| **OD-3** | **Repository Structure (`Monorepo` vs `Two Repos`)** | Single repo (`frontend/` + `backend/`) vs Separate `portfolio-web` & `portfolio-api` repos | Monorepo (`frontend/` + `backend/`) simplifies coordinated planning, shared docs, and atomic PRs while still deploying independently to Vercel + PHP host. |
| **OD-4** | **DEPI & NTI Certificate PDFs** | Provide verified PDFs in `public/Files/` vs omit `"View Certificate"` links | Omit 404 links until real PDFs are uploaded via Media Library. |
| **OD-5** | **Open-Source Code Proof Gap** | Keep only the 3 proprietary Growfet platforms vs add 1–2 public open-source Next.js + TypeScript repos | Strongly recommend adding **1–2 clean, public Next.js + TypeScript projects** (replacing old `LUXE`/`Nexus`) so technical leads can inspect real code alongside the proprietary commercial work. |
| **OD-6** | **Phase 1 Sequence Preference** | Patch existing Next.js + Supabase app immediately (quick win) vs jump directly to building Laravel + redesigned Next.js in parallel | Apply low-risk Phase 1 content/security/caching fixes immediately on a `stabilize` branch if the current URL is actively shared with recruiters right now; otherwise move straight into Laravel + Frontend build. |

---

## 2. Technical & Product Risk Register

| Risk ID | Risk Description | Likelihood | Impact | Mitigation Strategy |
|---|---|---|---|---|
| **RSK-01** | **Third-party Cookie Blocking on Cross-Origin Sanctum Auth** (`vercel.app` frontend ↔ separate Laravel domain) | High | High | Use a Next.js Route Handler BFF (`/api/auth/*` + `/api/admin/*` proxy) storing Sanctum token in an `HttpOnly`, `SameSite=Lax` cookie on the Next.js origin—or host both under subdomains of one custom apex domain. |
| **RSK-02** | **Laravel Cold/Slow Response Degrading ISR Revalidation** | Medium | Medium | Aggregate public data into 1 cached `/api/v1/public/bootstrap` endpoint (`Cache::rememberForever`), set `AbortSignal.timeout(3000)` in Next.js, and keep fallback error boundaries. |
| **RSK-03** | **Stale CDN Cache After CMS Edits** | Medium | Low | Trigger HMAC-signed Next.js `revalidateTag` webhook from Laravel Model Observers + keep `revalidate: 300` safety TTL. |
| **RSK-04** | **Empty Portfolio Depth After Removing 9 Weak Projects** | Medium | High | Deepen **Growfet**, **Rashet Etr**, and **Growfet Tech** case studies with multi-screen galleries and architectural explanations (no fake stats), and prioritize building 1–2 public Next.js + TS showcase repos. |
| **RSK-05** | **Scope Creep During Laravel + Frontend Rebuild** | High | Medium | Follow strict Phase 1 → Phase 6 gates; keep Admin CMS lean (no unnecessary analytics/role matrices beyond single admin); defer nice-to-haves until production cutover succeeds. |
| **RSK-06** | **Regressions in Light Mode or Mobile Contrast** | Medium | Medium | Enforce `tokens.css` contrast pairs + run automated Playwright + Lighthouse Desktop & Mobile audits at Phase 6 gate. |
