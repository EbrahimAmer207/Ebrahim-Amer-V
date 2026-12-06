# Portfolio Rebuild Plan — Index (`Vercel + Next.js + Supabase`)

> **Active Architecture Direction (Phase 0.3 Pivot):** **Vercel** (Hosting & Edge/Function Runtime) + **Next.js 16 (App Router, React 19, TypeScript)** + **Supabase** (PostgreSQL, Auth, Storage `portfolio-media`).  
> **Superseded Exploration:** All Laravel, Inertia.js, Blade, Filament, MySQL, and VPS hosting proposals from Phase 0 / 0.1 have been permanently retired. See [OBSOLETE_LARAVEL_REMOVALS.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/OBSOLETE_LARAVEL_REMOVALS.md).

---

## Document Directory

| Document | Deliverable Covered | Purpose |
|---|---|---|
| [TARGET_ARCHITECTURE.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/TARGET_ARCHITECTURE.md) | 1. Target Architecture | Feature-based Next.js 16 App Router + Supabase architecture, SSR/ISR flow, SEO/`hreflang`/robots parity, and contact flow |
| [COMPATIBILITY_MATRIX.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/COMPATIBILITY_MATRIX.md) | 2. Technology & Dependency Matrix | Verified versions (`next@16.2.9`, `react@19.2.4`, `@supabase/ssr@^0.6.1`, `framer-motion`), Next 16 `proxy.ts` rules, `gsap` removal |
| [DATABASE_CMS_AUTH_ARCHITECTURE.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/DATABASE_CMS_AUTH_ARCHITECTURE.md) | 3. Database, CMS & Auth | Read-only Supabase inventory (`8` tables, RLS `is_admin()`, `portfolio-media`), HTTPS PostgREST vs pooling, non-destructive safety |
| [FRONTEND_AND_ADMIN_ARCHITECTURE.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/FRONTEND_AND_ADMIN_ARCHITECTURE.md) | 4. Frontend & Admin Architecture | Public redesign requirements, improved `/dashboard/*` CMS workflows, `Sparkles` elimination, motion, accessibility & positioning |
| [RESPONSIVE_HERO_AND_BRAND_SPEC.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/RESPONSIVE_HERO_AND_BRAND_SPEC.md) | Preserved Visual Audit Specs | Chrome 5-breakpoint Hero portrait telemetry & layout fix + geometric `EA` monogram `<BrandMark />` & favicon asset matrix |
| [VERCEL_DEPLOYMENT_AND_ENV.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/VERCEL_DEPLOYMENT_AND_ENV.md) | 5. Vercel Deployment & Env Strategy | Vercel Functions limits (`4.5 MB` body cap), Image Optimization preview quotas, ISR/revalidation, Preview vs Production env vars |
| [SECURITY_AND_PERFORMANCE_PLAN.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/SECURITY_AND_PERFORMANCE_PLAN.md) | 6. Security & Performance Plan | Full Zod/validation coverage across all `/api/admin/*` routes, upload bounds (`<= 4 MB` / signed Storage), secret cleanup, CWV |
| [IMPLEMENTATION_PHASES.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/IMPLEMENTATION_PHASES.md) | 7. Implementation Phases | Small-batch Next.js + Supabase + Vercel rebuild roadmap with verification gates |
| [RISKS_AND_DEPENDENCIES.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/RISKS_AND_DEPENDENCIES.md) | 8. Risks & Dependencies | Technical risks (Vercel `4.5 MB` cap vs `8 MB` media route, image quota, live DB state) & open approvals |
| [OBSOLETE_LARAVEL_REMOVALS.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/OBSOLETE_LARAVEL_REMOVALS.md) | 9. Retired Decisions Ledger | Explicit itemized list of all Laravel, Inertia, Filament, and VPS instructions removed from the plan |

---

## Historical Archive

- [archive/PHASE_0_1_ARCHITECTURE_VALIDATION.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/archive/PHASE_0_1_ARCHITECTURE_VALIDATION.md) — **Superseded historical record** from the brief Laravel validation stage prior to the **Phase 0.3 Pivot**. Retained strictly for historical traceability; do not use its Laravel/Inertia/Filament recommendations for implementation.
