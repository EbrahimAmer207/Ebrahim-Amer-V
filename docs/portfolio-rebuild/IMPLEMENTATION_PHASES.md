# Implementation Phases & Verification Checkpoints

> **Deliverable 7 (Phase 0.3 Authoritative Plan):** Phased execution plan on **Vercel + Next.js 16 + Supabase**, keeping all Batch 1–7 gains intact and running without mutating live Supabase schemas or uploaded assets.

---

## Phase 1 — Security, Configuration & Cleanup Foundation *(Pre-UI Safety)*
- **Scope:**
  - Harden `next.config.ts` (remove `hostname: '**'` wildcard, limit `formats: ['image/webp']`, configure `unoptimized: process.env.VERCEL_ENV !== 'production'`, add baseline security headers).
  - Clean `src/app/dashboard/settings/page.tsx:252-256` and `.env.example` (remove exposed literal `REVALIDATION_SECRET` string & hardcoded project ref hint).
  - Remove unused `gsap` dependency (`package.json`) and dead unused components (verify `Card.tsx` usage).
  - Align `src/app/api/admin/media/route.ts` max upload limit from `8 MB` to `4 MB` matching Vercel `4.5 MB` payload constraint, and expand `src/lib/security/validation.ts` schemas across ALL `/api/admin/*` handlers (`hero`, `about`, `settings`, `skills`, `ai-tools`, `experiences`, `POST /projects`).
- **Verification Checkpoint:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, unit security tests (disguised SVG, disallowed fields, `javascript:` URLs, `> 4 MB` rejection).

## Phase 2 — Brand Mark (`EA` Monogram), Favicon Suite & `Sparkles` Removal
- **Scope:**
  - Build `<BrandMark />` SVG component matching [RESPONSIVE_HERO_AND_BRAND_SPEC.md](file:///c:/Users/pc/OneDrive/سطح%20المكتب/New%20Portfolio/docs/portfolio-rebuild/RESPONSIVE_HERO_AND_BRAND_SPEC.md).
  - Generate `src/app/icon.svg` (prefers-color-scheme adaptive), updated `src/app/favicon.ico`, `src/app/apple-icon.png`, `public/icon-192.png`, `public/icon-512.png`, and `src/app/manifest.ts`.
  - Remove all `Sparkles` imports/usages in `Navigation.tsx:112`, `MobileNavigation.tsx:186`, `TechnicalExpertise.tsx:150`, `fallback.ts:122`, and dashboard pages, plus add runtime mapping (`'Sparkles' -> Cpu`) so live Supabase `ai_tools` row #2 shows zero sparkles cleanly without touching the live database.
- **Verification Checkpoint:** `Select-String "Sparkles" src/` returns zero icon JSX/import matches; visual Chrome snapshot confirms crisp `<BrandMark />` and theme-adaptive favicon in Dark & Light modes.

## Phase 3 — Responsive Hero Portrait & Layout Redesign
- **Scope:**
  - Refactor `Hero.tsx` & `Hero.module.css`: move single-column transition to `@media (max-width: 960px)`, keep `aspect-ratio: 3/4` on desktop/tablet and `4/5` (or `3/4`) portrait orientation on mobile (eliminating `aspect-ratio: 4/3`), constrain/center mobile `.photoCard` (`clamp(230px, 68vw, 280px)`), refine `objectPosition` (`center 20%`), and tune `sizes` attribute.
- **Verification Checkpoint:** Live Chrome CDP multi-viewport telemetry at `1440x900`, `1024x768`, `820x1180`, `390x844`, and `360x800` in Light & Dark confirms `frameRatio` in `0.75–0.80`, zero `820px` squeeze, zero overflow, and `0.00` CLS.

## Phase 4 — Portfolio Feature Redesign & Motion Polish
- **Scope:**
  - Execute full public UI redesign across Hero, `ProjectShowcase`, `CaseStudyClient`, `EngineeringApproach`, `Experience`, `TechnicalExpertise`, `Contact`, and `Footer`, preserving feature-based modularity, Light/Dark `tokens.css` parity, `Batch 6.2.2` overlay coordination (`MobileNavigation` + `CommandPalette`), `PRIMARY_PROFILES` + CMS image priority (`Batch 6.3`), SEO metadata/JSON-LD/`noindex` rules, and `contact.ts` AJAX behavior.
  - Tune `framer-motion` transitions (`LazyMotion` / reduced-motion guards).
- **Verification Checkpoint:** Functional & visual audit across `/` and all 9 `/projects/[slug]` routes (`curl`/SSR HTML inspection + Chrome visual screenshots in Light/Dark).

## Phase 5 — Upgraded Admin Dashboard UX (`/dashboard/*`)
- **Scope:**
  - Modernize `dashboard/layout.tsx` and 8 sub-pages (`overview`, `hero`, `projects`, `about`, `skills`, `experience`, `media`, `settings`) to share unified Light/Dark design tokens, rich project screenshot/media picker UX, Hero aspect-ratio guidance preview, reorder controls, safe "in-use" media warnings, and zero secret examples.
- **Verification Checkpoint:** Auth fail-closed test (`proxy.ts` + `requireAdminUser()` returning `401`/`403`/`503` appropriately) and full CRUD round-trip test verifying live `revalidatePath` updates cleanly.

## Phase 6 — Final Production Readiness & Vercel Preview Sign-Off
- **Scope:**
  - Verify Vercel Preview deployment end-to-end (`VERCEL_ENV=preview` image config, env scoping, SSR metadata, `sitemap.xml`, `robots.txt`).
  - Run final Lighthouse audit (Desktop & Mobile, Light & Dark), WCAG keyboard/focus checks, Supabase read-only parity audit (`9` projects, `29` skills, `5` AI tools, `5` experiences, media links `200 OK`).
- **Verification Checkpoint:** Clean `tsc --noEmit`, `eslint` (`0` errors), `next build`, and Lighthouse >= `95–100` across Performance, Accessibility, Best Practices, and SEO before promoting to Production.
