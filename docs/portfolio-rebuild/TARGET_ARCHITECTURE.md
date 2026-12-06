# Target Architecture — Vercel + Next.js + Supabase

> **Deliverable 1 (Phase 0.3 Authoritative Plan):** Modernization and architectural cleanup of the portfolio natively on **Next.js 16 (App Router) + React 19 + TypeScript + Supabase + Vercel**, preserving all Phase 1 and Phase 2A quality gains.

---

## 1. System Overview & Architectural Principles

Rather than introducing an external backend or dual-host stack, the target system refines the proven serverless architecture already running cleanly in production:

1. **Zero Unnecessary Infrastructure:** No secondary PHP/Laravel API, no Node SSR daemon, no manual ORM TCP poolers, and no third-party CMS proxy. Next.js Server Components, Route Handlers, and `src/proxy.ts` talk directly to Supabase over encrypted HTTPS REST (`PostgREST`, Supabase Auth, Supabase Storage).
2. **Feature-Based Modular Structure:** Organize UI, CMS data adapters, validation, and dashboard editors cleanly by feature domain while keeping clear separation between:
   - **Cookie-less Public Reads (`PortfolioRepository`):** Static/ISR-safe read client (`createPublicSupabaseClient()` in `src/lib/cms/adapters/supabase-public.ts`) enabling `revalidate = 60` caching and instant `revalidatePath()` invalidation.
   - **Authenticated Admin Mutations (`/dashboard/*` + `/api/admin/*`):** Protected at the edge/request layer by Next 16 `src/proxy.ts` (`getUser()` + admin check) and at every server handler by `requireAdminUser()`.
3. **Strict Public Positioning:** Public copy, Hero bio, structured metadata, case studies, and navigation position **Ebrahim Amer strictly as a Front-End Engineer / Front-End Developer** specializing in React.js, Next.js, TypeScript, modular UI architecture, bilingual RTL/LTR interfaces, and web performance optimization.

---

## 2. Target Feature-Based Module Layout

```text
src/
├── app/
│   ├── (public)/                       # Public routes (optional route group or kept flat cleanly)
│   │   ├── page.tsx                    # SSR/ISR Homepage + Person/WebSite JSON-LD
│   │   ├── projects/[slug]/
│   │   │   ├── page.tsx                # generateMetadata, CreativeWork/BreadcrumbList JSON-LD
│   │   │   └── CaseStudyClient.tsx     # Redesigned modular Case Study view
│   │   ├── not-found.tsx               # Custom themed 404 recovery
│   │   └── error.tsx                   # Custom themed route error boundary
│   ├── dashboard/                      # Modernized Admin CMS workspace
│   │   ├── layout.tsx                  # Auth shell + <BrandMark /> (zero Sparkles)
│   │   ├── login/page.tsx              # Supabase Auth email/password sign-in
│   │   ├── page.tsx                    # CMS health & content overview
│   │   ├── hero/page.tsx               # Hero editor + mobile/desktop preview hints
│   │   ├── projects/page.tsx           # Rich Project & Case Study CRUD + screenshot priority
│   │   ├── about/page.tsx              # Approach narrative & focus blocks editor
│   │   ├── skills/page.tsx             # Skills & AI Workflow manager (non-cliché icons)
│   │   ├── experience/page.tsx         # Experience, education, certifications manager
│   │   ├── media/page.tsx              # Media library (<= 4MB / signed upload workflow)
│   │   └── settings/page.tsx           # Contact info, SEO settings (no exposed secret examples)
│   ├── api/
│   │   ├── admin/*                     # Strictly schema-validated Admin Route Handlers
│   │   └── revalidate/route.ts         # Timing-safe secret-verified ISR invalidation
│   ├── layout.tsx                      # Root metadata, self-hosted/Google fonts, THEME_INIT_SCRIPT
│   ├── sitemap.ts                      # Dynamic XML sitemap (home + primary commercial slugs)
│   └── robots.ts                       # Crawlers allow public, disallow /dashboard/ & /api/
├── proxy.ts                            # Next.js 16 edge guard protecting /dashboard/:path*
├── features/ (or organized components/)
│   ├── brand/                          # <BrandMark /> EA monogram SVG component
│   ├── navigation/                     # Desktop Navigation, MobileNavigation, CommandPalette atomic handoff
│   ├── hero/                           # Fixed responsive Hero portrait & layout
│   ├── projects/                       # ProjectShowcase, CaseStudy gallery, PRIMARY_PROFILES merger
│   ├── expertise/                      # EngineeringApproach, Experience timeline, TechnicalExpertise
│   └── contact/                        # Contact section + FormSubmit validation & submission
└── lib/
    ├── cms/                            # PortfolioRepository, caseStudies.ts, imageAssets.ts, contact.ts
    ├── security/                       # Expanded validation schemas across ALL admin endpoints
    └── supabase/                       # client.ts, server.ts, admin.ts, auth-guard.ts, fallback.ts, types.ts
```

---

## 3. Preserved Routing, SEO & Indexing Contracts

All verified Batch 7 / Phase 2A SEO contracts remain mandatory in the rebuild:

1. **Metadata & Canonical URLs (`src/app/layout.tsx`, `src/app/projects/[slug]/page.tsx`):**
   - `metadataBase` resolved via `getSiteUrl()` (`NEXT_PUBLIC_SITE_URL` -> `https://ebrahim-amer-v.vercel.app`).
   - Explicit `alternates.canonical` on `/` and `/projects/[slug]`; support optional `alternates.languages` (`hreflang`) cleanly if multi-locale routes are expanded, while preserving documented bilingual routing mentions in case study copy (e.g., React Router `hreflang` details in `caseStudies.ts:244`).
2. **Archived vs Flagship Indexing Policy (`projects/[slug]/page.tsx:63-65`, `sitemap.ts:10`):**
   - **Flagship Commercial Anchors (`growfet`, `rashet-etr`, `growfet-tech`):** `robots: { index: true, follow: true }`, included in `sitemap.xml`, JSON-LD `CreativeWork` includes verified `sameAs` live platform URL.
   - **Archive Case Studies (remaining `6` projects):** Preserved accessible on `/projects/[slug]`, rendered cleanly with `robots: { index: false, follow: true }`, excluded from `sitemap.xml` (`isPrimaryCaseStudySlug`), preserving crawl budget and primary positioning authority.
3. **Structured Data (`@graph`) & Security Escaping:**
   - Homepage emits `Person` (`@id: #person`, `alumniOf`, `sameAs`, `knowsAbout`) + `WebSite` (`@id: #website`).
   - Case studies emit `BreadcrumbList` + `CreativeWork` referencing active CMS-resolved hero `imagePath` (`Batch 6.3` priority).
   - All inline JSON-LD serializations escape `<` via `.replace(/</g, '\\u003c')`.
4. **Contact Functionality (`src/lib/cms/contact.ts`):**
   - Preserve client-side `validateContactForm()` bounds (`name` 2–100, valid email <= 160, `message` 10–3000) and verified `submitContactInquiry()` AJAX FormSubmit delivery to `settings.email` checking both `response.ok` and `{ success }` payload flag.
