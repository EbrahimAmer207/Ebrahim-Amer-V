import type { Project, ProjectMetric, ProjectScreenshot } from '@/data/projectsData';
import { isSafePublicUrl } from '@/lib/security/validation';
import { resolveOptimizedAssetUrl } from '@/lib/cms/imageAssets';

export const PRIMARY_CASE_STUDY_SLUGS = [
  'growfet',
  'rashet-etr',
  'growfet-tech',
  'ramz-elshrq',
] as const;
export type PrimaryCaseStudySlug = (typeof PRIMARY_CASE_STUDY_SLUGS)[number];

export type CaseStudyLayoutVariant =
  | 'bilingual-academy'
  | 'rtl-editorial'
  | 'interactive-systems'
  | 'archived-study';

export interface CaseStudyDiagramNode {
  step: string;
  label: string;
  detail: string;
}

export interface CaseStudyPresentation {
  isPrimaryCommercial: boolean;
  variant: CaseStudyLayoutVariant;
  eyebrow: string;
  displayTitle: string;
  arabicMark?: string;
  shortSlugLabel: string;
  displayUrlLabel?: string;
  verifiedLiveUrl: string | null;
  verifiedCodeUrl: string | null;
  imagePath: string;
  imageWidth: number;
  imageHeight: number;
  imageHasKnownDimensions: boolean;
  metaDescription: string;
  leadSummary: string;
  productContext: string;
  productAudience: string;
  myContribution: string;
  collaborationScope: string;
  scopeCaveat?: string;
  architectureSpecs: ProjectMetric[];
  engineeringChallenges: string[];
  implementationDecisions: string[];
  verifiedOutcomes: string[];
  techStack: string[];
  architectureModules?: CaseStudyDiagramNode[];
  screenshots: ProjectScreenshot[];
  nextCaseStudy: {
    slug: PrimaryCaseStudySlug;
    title: string;
    subtitle: string;
  };
}

export interface ImageDimensions {
  src: string;
  width: number;
  height: number;
  hasKnownDimensions: boolean;
}

const BUNDLED_ASSET_DIMENSIONS: Record<string, { width: number; height: number }> = {
  '/Img/growfet.webp': { width: 1902, height: 870 },
  '/Img/rashet-etr.webp': { width: 1903, height: 867 },
  '/Img/growtech-hero.webp': { width: 1600, height: 758 },
  '/Img/ramz-elshrq.webp': { width: 1600, height: 837 },
  '/Img/luxe-ecommerce.webp': { width: 1908, height: 866 },
  '/Img/aetheria-estate.webp': { width: 1920, height: 880 },
  '/Img/apex-ecommerce.webp': { width: 1920, height: 863 },
  '/Img/nexus-dashboard.webp': { width: 1920, height: 866 },
  '/Img/nimbus-weather.webp': { width: 1920, height: 869 },
  '/Img/supabase-portfolio.webp': { width: 1895, height: 861 },
  '/Img/profile.webp': { width: 960, height: 1280 },
};

const DEFAULT_PROJECT_IMAGES: Record<string, ImageDimensions> = {
  growfet: { src: '/Img/growfet.webp', width: 1902, height: 870, hasKnownDimensions: true },
  'rashet-etr': { src: '/Img/rashet-etr.webp', width: 1903, height: 867, hasKnownDimensions: true },
  'growfet-tech': { src: '/Img/growtech-hero.webp', width: 1600, height: 758, hasKnownDimensions: true },
  'ramz-elshrq': { src: '/Img/ramz-elshrq.webp', width: 1600, height: 837, hasKnownDimensions: true },
  'luxe-ecommerce': { src: '/Img/luxe-ecommerce.webp', width: 1908, height: 866, hasKnownDimensions: true },
  'aetheria-estate': { src: '/Img/aetheria-estate.webp', width: 1920, height: 880, hasKnownDimensions: true },
  'apex-ecommerce': { src: '/Img/apex-ecommerce.webp', width: 1920, height: 863, hasKnownDimensions: true },
  'nexus-dashboard': { src: '/Img/nexus-dashboard.webp', width: 1920, height: 866, hasKnownDimensions: true },
  'nimbus-weather': { src: '/Img/nimbus-weather.webp', width: 1920, height: 869, hasKnownDimensions: true },
  'supabase-portfolio': { src: '/Img/supabase-portfolio.webp', width: 1895, height: 861, hasKnownDimensions: true },
};

function hasPositiveDimensions(
  shot: Pick<ProjectScreenshot, 'width' | 'height'>
): shot is { width: number; height: number } {
  return (
    typeof shot.width === 'number' &&
    typeof shot.height === 'number' &&
    Number.isFinite(shot.width) &&
    Number.isFinite(shot.height) &&
    shot.width > 0 &&
    shot.height > 0
  );
}

export function resolveValidScreenshots(
  screenshots?: ProjectScreenshot[]
): ProjectScreenshot[] {
  if (!Array.isArray(screenshots) || screenshots.length === 0) {
    return [];
  }

  const resolved: ProjectScreenshot[] = [];
  for (const shot of screenshots) {
    const cleanSrc = resolveOptimizedAssetUrl(shot?.src, '');
    if (!cleanSrc) continue;

    const bundledDims = BUNDLED_ASSET_DIMENSIONS[cleanSrc];
    const width = hasPositiveDimensions(shot) ? shot.width : bundledDims?.width;
    const height = hasPositiveDimensions(shot) ? shot.height : bundledDims?.height;

    resolved.push({
      src: cleanSrc,
      caption: typeof shot.caption === 'string' ? shot.caption : '',
      ...(width && height ? { width, height } : {}),
    });
  }

  return resolved;
}

export function resolveProjectImageMeta(
  slug: string,
  screenshots?: ProjectScreenshot[]
): ImageDimensions {
  const defaultMeta: ImageDimensions = DEFAULT_PROJECT_IMAGES[slug] ?? {
    src: '/Img/supabase-portfolio.webp',
    width: 1895,
    height: 861,
    hasKnownDimensions: true,
  };

  const validScreenshots = resolveValidScreenshots(screenshots);
  const primary = validScreenshots[0];
  if (!primary) {
    return defaultMeta;
  }

  if (hasPositiveDimensions(primary)) {
    return {
      src: primary.src,
      width: primary.width,
      height: primary.height,
      hasKnownDimensions: true,
    };
  }

  const bundled = BUNDLED_ASSET_DIMENSIONS[primary.src];
  if (bundled) {
    return {
      src: primary.src,
      width: bundled.width,
      height: bundled.height,
      hasKnownDimensions: true,
    };
  }

  // Uploaded external/custom screenshot without stored dimensions: keep exact CMS URL
  // while signaling unknown intrinsic aspect ratio so CaseStudyClient avoids forced cropping.
  return {
    src: primary.src,
    width: 1600,
    height: 900,
    hasKnownDimensions: false,
  };
}

export function resolveProjectImagePath(
  slug: string,
  screenshots?: ProjectScreenshot[]
): string {
  return resolveProjectImageMeta(slug, screenshots).src;
}

const PRIMARY_PROFILES: Record<PrimaryCaseStudySlug, CaseStudyPresentation> = {
  growfet: {
    isPrimaryCommercial: true,
    variant: 'bilingual-academy',
    eyebrow: 'COMMERCIAL CASE STUDY · EDTECH',
    displayTitle: 'Growfet — EdTech Academy Platform',
    shortSlugLabel: 'growfet',
    displayUrlLabel: 'growfet.com',
    verifiedLiveUrl: 'https://www.growfet.com/',
    verifiedCodeUrl: null,
    imagePath: '/Img/growfet.webp',
    imageWidth: 1902,
    imageHeight: 870,
    imageHasKnownDimensions: true,
    metaDescription:
      'Frontend migration of Growfet Academy to React 19 + Vite with React Router 7 EN/AR routing, TanStack Query, trainee showcase modals, and admin CRUD UI.',
    leadSummary:
      'Production educational academy portal migrated from legacy static scripts into a modular React 19 + Vite application with bilingual Arabic (RTL) and English (LTR) routing, searchable trainee showcases, and front-end administrative tooling.',
    productContext:
      'Growfet serves prospective bootcamp applicants, academy instructors, and hiring reviewers discovering graduate profiles and program tracks across English and Arabic routes.',
    productAudience: 'Prospective trainees, academy coordinators, and graduate reviewers',
    myContribution:
      'Led the frontend migration from legacy multi-page scripts into a feature-sliced React 19 + Vite application (features/*, components/*, locales/*). Implemented React Router 7 bilingual EN/AR routes (/ar/*), @tanstack/react-query hooks for trainee and bootcamp APIs, route-level React.lazy() + Suspense splitting, trainee showcase modals, lazy Google Maps iframe location embeds, localized SEO tags, and the React admin dashboard UI for trainee management.',
    collaborationScope:
      'Backend Laravel REST APIs, database persistence, deployment troubleshooting, and final academy content operations live separately in the backend layer and were maintained alongside backend collaborator updates.',
    architectureSpecs: [
      { label: 'Core Stack', value: 'React 19 + Vite' },
      { label: 'Routing & Bidi', value: 'EN (LTR) & /ar (RTL)' },
      { label: 'Server State', value: 'TanStack Query' },
      { label: 'Styling System', value: 'Bootstrap 5 & Custom CSS' },
    ],
    engineeringChallenges: [
      'Migrating legacy static pages into maintainable feature directories while keeping academy application flows and search indexing intact.',
      'Coordinating bidirectional English (LTR) and Arabic (RTL) layouts, directional navigation menus, and locale-switched content from shared routes.',
      'Decoupling public trainee showcase grids, detail modals, and lazy-loaded dashboard UI routes without bloating initial script execution.',
    ],
    implementationDecisions: [
      'Organized frontend modules under feature folders with React Router 7 nested locale routing (/ and /ar/*) backed by LanguageContext and bidirectional SEO tags.',
      'Used @tanstack/react-query hooks (useBootcamps, useTrainees) with route-level React.lazy() and Suspense boundaries to separate data fetching and code chunks.',
      'Styled views with Bootstrap 5 alongside custom global and feature stylesheets, and embedded a lazy-loaded Google Maps iframe in the contact section.',
    ],
    verifiedOutcomes: [
      'Live commercial site deployed at growfet.com serving bidirectional English and Arabic academy journeys.',
      'Verified responsive layouts across desktop and 390px mobile viewports without horizontal overflow across public pages.',
      'React frontend admin screens, trainee detail modals, and locale switcher shipped cleanly in the production client.',
    ],
    techStack: [
      'React 19',
      'JavaScript (ES6+)',
      'Vite',
      'React Router 7',
      'TanStack Query',
      'Bootstrap 5 & Custom CSS',
      'Google Maps Embed',
      'Dynamic SEO',
    ],
    architectureModules: [
      {
        step: '01',
        label: 'Feature-Sliced React 19 Migration',
        detail: 'Replaced legacy static pages with lazy-loaded feature modules and shared layout primitives.',
      },
      {
        step: '02',
        label: 'EN / AR Bilingual Router',
        detail: 'React Router 7 locale routes (/ and /ar/*) syncing document direction, navigation links, and hreflang SEO.',
      },
      {
        step: '03',
        label: 'TanStack Query Trainee Directory',
        detail: 'Cached trainee and bootcamp queries powering searchable graduate cards and accessible detail modals.',
      },
      {
        step: '04',
        label: 'Admin Trainee UI & Maps Embed',
        detail: 'React dashboard CRUD forms separated cleanly from backend APIs, plus lazy Google Maps iframe integration.',
      },
    ],
    screenshots: [
      {
        src: '/Img/growfet.webp',
        caption: 'Growfet Academy production homepage hero, navigation structure, and call-to-action hierarchy.',
      },
    ],
    nextCaseStudy: {
      slug: 'rashet-etr',
      title: 'Rashet Etr — Luxury Fragrance E-Commerce',
      subtitle: 'Arabic RTL storefront with SQLite WASM & IndexedDB persistence',
    },
  },

  'rashet-etr': {
    isPrimaryCommercial: true,
    variant: 'rtl-editorial',
    eyebrow: 'COMMERCIAL CASE STUDY · ARABIC RTL',
    displayTitle: 'Rashet Etr — Luxury Fragrance E-Commerce',
    arabicMark: 'رشة عطر',
    shortSlugLabel: 'rashet-etr',
    displayUrlLabel: 'rashet-etr.growfet.com',
    verifiedLiveUrl: 'https://rashet-etr.growfet.com/',
    verifiedCodeUrl: null,
    imagePath: '/Img/rashet-etr.webp',
    imageWidth: 1903,
    imageHeight: 867,
    imageHasKnownDimensions: true,
    metaDescription:
      'Arabic RTL fragrance storefront in React 19 + Vite using lazy SQLite WASM (sql.js), IndexedDB cart persistence, Swiper galleries, and API fallback flows.',
    leadSummary:
      'Arabic RTL-first fragrance storefront built in React 19 + Vite with dynamically lazy-imported SQLite WebAssembly persisted in IndexedDB, Swiper touch galleries, and resilient local catalog/article fallbacks.',
    productContext:
      'Designed as an Arabic-first fragrance storefront focused on editorial scent discovery, category filtering, persistent cart sessions, and uninterrupted browsing under variable network reliability.',
    productAudience: 'Arabic-speaking mobile & desktop fragrance shoppers',
    myContribution:
      'Led frontend feature implementation across React 19 + Vite modules (features/*, shared/*, widgets/Header), integrating lazy-loaded sql.js WebAssembly SQLite backed by IndexedDB (Rashet3trSQLite in src/shared/db/sqliteDb.js), Swiper product carousels, Google Identity Sign-In UI flows, cart and wishlist interactions, and bilingual/RTL CSS layouts.',
    collaborationScope:
      'Repository is a shared monorepo containing both the React frontend and Laravel backend directory; collaborators contributed API integration wiring, deployment scripts, and catalog/cart synchronization fixes across shared storefront modules.',
    scopeCaveat:
      'Fallback & Scope Clarity: Product listings (seedCatalog) and blog articles (DEFAULT_ARTICLES) fall back to local/static data when endpoints fail, while /api/v1/settings safely resolves to null via optional chaining without invented default fee caching. Server-side online payment gateway settlement is outside verified frontend scope.',
    architectureSpecs: [
      { label: 'Core Stack', value: 'React 19 + Vite' },
      { label: 'In-Browser DB', value: 'SQLite WASM (sql.js)' },
      { label: 'Storage Sync', value: 'IndexedDB Snapshot' },
      { label: 'API Resilience', value: 'Local Catalog Fallback' },
    ],
    engineeringChallenges: [
      'Loading and executing SQLite WebAssembly cleanly inside the browser without stalling initial storefront paint.',
      'Persisting local catalog queries, cart state, and wishlist data reliably across refreshes via IndexedDB binary snapshots.',
      'Preventing remote catalog, article, or settings request failures (/api/v1/products, /articles/latest, /settings) from breaking storefront rendering.',
    ],
    implementationDecisions: [
      'Organized storefront slices into features/*, shared/*, and widgets/Header directories with dedicated RTL stylesheets.',
      'Dynamically lazy-imported sql.js WASM and persisted binary snapshots in IndexedDB (Rashet3trSQLite) after initial render.',
      'Configured local catalog and article fallbacks for product discovery while letting /api/v1/settings fail cleanly to null in UI hooks.',
    ],
    verifiedOutcomes: [
      'Live commercial storefront deployed at rashet-etr.growfet.com with full Arabic RTL layout fidelity.',
      'Product catalog browsing and SQLite/IndexedDB cart persistence remain interactive even when remote catalog/article requests fail.',
      'Verified clean mobile RTL touch navigation and Swiper gallery framing without horizontal overflow.',
    ],
    techStack: [
      'React 19',
      'JavaScript (ES6+)',
      'Vite',
      'SQLite WASM (sql.js)',
      'IndexedDB',
      'Swiper',
      'Google Identity UI',
      'Arabic RTL CSS',
    ],
    architectureModules: [
      {
        step: '01',
        label: 'Arabic RTL Storefront UI',
        detail: 'Feature-sliced React 19 storefront with RTL typography and Swiper touch carousels.',
      },
      {
        step: '02',
        label: 'Lazy sql.js WebAssembly',
        detail: 'Client-side SQLite binary verified and loaded on demand so initial page render stays light.',
      },
      {
        step: '03',
        label: 'IndexedDB (Rashet3trSQLite)',
        detail: 'Binary snapshot persistence retaining local product, wishlist, and cart state across refreshes.',
      },
      {
        step: '04',
        label: 'Resilient API Handling',
        detail: 'Catalog & article queries fall back to local data; failed /v1/settings resolves safely to null.',
      },
    ],
    screenshots: [
      {
        src: '/Img/rashet-etr.webp',
        caption: 'Rashet Etr Arabic RTL fragrance storefront hero and category discovery.',
      },
    ],
    nextCaseStudy: {
      slug: 'growfet-tech',
      title: 'Growtech — Digital Services Platform',
      subtitle: 'React 19 + TypeScript with CSS Modules, Command Palette & Cost Estimator',
    },
  },

  'growfet-tech': {
    isPrimaryCommercial: true,
    variant: 'interactive-systems',
    eyebrow: 'COMMERCIAL CASE STUDY · DIGITAL SERVICES',
    displayTitle: 'Growtech — Digital Services Platform',
    shortSlugLabel: 'growtech',
    displayUrlLabel: 'tech.growfet.com',
    verifiedLiveUrl: 'https://tech.growfet.com/',
    verifiedCodeUrl: null,
    imagePath: '/Img/growtech.webp',
    imageWidth: 1904,
    imageHeight: 872,
    imageHasKnownDimensions: true,
    metaDescription:
      'TypeScript & React 19 digital services platform featuring CSS Modules design tokens, lazy Command Palette, Project Cost Estimator, and env-gated GA4.',
    leadSummary:
      'Type-safe React 19 + TypeScript digital agency platform built with modular CSS Modules & design tokens, lazy-loaded Command Palette & interactive Project Cost Estimator, WhatsApp inquiry links, and environment-gated GA4 tracking.',
    productContext:
      'Growtech presents technical service offerings, studio case previews, and interactive project-scoping tools so prospective clients can evaluate capabilities and initiate structured inquiries.',
    productAudience: 'Technical founders, product teams, and prospective agency clients',
    myContribution:
      'Designed and built the core React 19 + TypeScript + Vite architecture, 32 CSS Module stylesheets driven by semantic design tokens (src/styles/tokens.css), lazy-loaded interactive CommandPalette (Ctrl+K / Cmd+K navigation & quick actions) and ProjectEstimatorModal (multi-factor USD/SAR pricing calculations outputting structured WhatsApp URLs), and structured JSON-LD page metadata.',
    collaborationScope:
      'Repository includes multi-contributor updates across collaborators—specifically header/footer layout revisions, contact form adjustments, social constants, Vite build tweaks, and deployment scripting—alongside the core frontend feature modules.',
    scopeCaveat:
      'Host & Config Note: Actively served at https://tech.growfet.com/ (external repository metadata retains growtech.app canonical tags untouched per boundary rules). Analytics gtag loading runs conditionally only when VITE_GA_MEASUREMENT_ID is configured, and sample contact templates inside source UI modules remain decoupled from portfolio contact details.',
    architectureSpecs: [
      { label: 'Core Stack', value: 'React 19 + TypeScript' },
      { label: 'Styling System', value: 'CSS Modules & Tokens' },
      { label: 'Interactive UX', value: 'Palette & Cost Estimator' },
      { label: 'Analytics Mode', value: 'Env-Gated GA4 (gtag)' },
    ],
    engineeringChallenges: [
      'Delivering rich interactive utilities (keyboard Command Palette and Project Cost Estimator modal) without inflating initial JavaScript load.',
      'Maintaining bespoke visual styling with CSS Modules and custom design tokens rather than adopting third-party UI component frameworks.',
      'Ensuring analytics script injection never errors when runtime tracking environment variables are unset.',
    ],
    implementationDecisions: [
      'Paired strict TypeScript types with CSS Modules and centralized custom properties inside src/styles/tokens.css.',
      'Lazy-loaded heavy interactive drawers (CommandPalette, ProjectEstimatorModal) and secondary pages via React.lazy() + Suspense.',
      'Implemented conditional GA4 initialization (guarded cleanly on VITE_GA_MEASUREMENT_ID) alongside prefilled WhatsApp estimator handoff links.',
    ],
    verifiedOutcomes: [
      'Live deployment verified at https://tech.growfet.com/ with zero runtime console or network errors observed during inspections.',
      'Lazy-loaded Command Palette (Ctrl+K) and interactive Project Cost Estimator operate on demand without external CSS library overhead.',
      'Reconciled platform branding ("GrowTech") accurately across public portfolio identity and interface captures.',
    ],
    techStack: [
      'React 19',
      'TypeScript',
      'Vite',
      'CSS Modules',
      'Design Tokens',
      'Command Palette',
      'Cost Estimator',
      'Env-Gated GA4',
    ],
    architectureModules: [
      {
        step: '01',
        label: 'CSS Modules & Token Engine',
        detail: '32 scoped CSS Module stylesheets powered by tokens.css with zero external UI component libraries.',
      },
      {
        step: '02',
        label: 'Keyboard Command Palette',
        detail: 'Lazy-loaded Ctrl+K / Cmd+K palette for route jumps, quick triggers, and estimator launch.',
      },
      {
        step: '03',
        label: 'Project Cost Estimator',
        detail: 'Interactive TypeScript scoping modal computing tiered estimates with prefilled WhatsApp links.',
      },
      {
        step: '04',
        label: 'Env-Gated GA4 & JSON-LD',
        detail: 'Analytics service initializes gtag only when configured cleanly alongside structured schema graphs.',
      },
    ],
    screenshots: [
      {
        src: '/Img/growtech-hero.webp',
        caption: 'Growtech digital services homepage featuring geometric dotted brand canvas and Arabic hero messaging.',
      },
    ],
    nextCaseStudy: {
      slug: 'ramz-elshrq',
      title: 'Ramz Elshrq — Veterinary & Equestrian Platform',
      subtitle: 'Enterprise bilingual RTL/LTR catalog with Feature-Based Architecture and Leaflet GIS',
    },
  },
  'ramz-elshrq': {
    isPrimaryCommercial: true,
    variant: 'rtl-editorial',
    eyebrow: 'COMMERCIAL CASE STUDY · BILINGUAL COMMERCE & GIS',
    displayTitle: 'Ramz Elshrq — Veterinary & Equestrian Platform',
    arabicMark: 'رمز الشرق',
    shortSlugLabel: 'ramz-elshrq',
    displayUrlLabel: 'ramz-ebrahim.growfet.com',
    verifiedLiveUrl: 'https://ramz-ebrahim.growfet.com/',
    verifiedCodeUrl: null,
    imagePath: '/Img/ramz-elshrq.webp',
    imageWidth: 1600,
    imageHeight: 837,
    imageHasKnownDimensions: true,
    metaDescription:
      'Enterprise bilingual RTL/LTR veterinary & equestrian platform in React 18, TypeScript, CSS Logical Properties, Leaflet GIS, and Feature-Based Architecture.',
    leadSummary:
      'Production bilingual Arabic/English veterinary and equestrian commerce platform at ramz-ebrahim.growfet.com featuring multi-dimensional catalog filtering, Leaflet GIS branch locators, Feature-Based Architecture (FBA), and automated WhatsApp order dispatch.',
    productContext:
      'Ramz Elshrq serves equine owners, veterinary specialists, and regional branch customers discovering specialized veterinary nutrition, supplements, and international partner catalogs across Arabic and English interfaces.',
    productAudience: 'Veterinary specialists, equestrian facilities, and wholesale/retail buyers',
    myContribution:
      'Architected the React 18 + TypeScript + Vite frontend strictly following Feature-Based Architecture (FBA), isolating business logic, custom hooks (useLanguage, useSettings), and REST API services. Implemented instant Arabic (RTL) / English (LTR) switching with CSS Logical Properties and Framer Motion micro-interactions, multi-dimensional product catalog filters (categories, international partners, dosages), Leaflet GIS branch & sales maps, and WhatsApp order routing.',
    collaborationScope:
      'Backend REST API endpoints, partner catalogs, and commercial product fulfillment operate separately behind the frontend client.',
    architectureSpecs: [
      { label: 'Core Stack', value: 'React 18 + TypeScript' },
      { label: 'Architecture', value: 'Feature-Based (FBA)' },
      { label: 'Localization', value: 'RTL / LTR Logical CSS' },
      { label: 'Mapping Engine', value: 'Leaflet GIS Locator' },
    ],
    engineeringChallenges: [
      'Maintaining zero-layout-shift transitions and typographic balance when toggling live between Arabic RTL and English LTR routes.',
      'Combining multi-dimensional catalog filtering (categories, dosages, international partners) with instant keyword search.',
      'Integrating interactive Leaflet GIS branch maps with custom markers and geo-targeted sales routing cleanly on mobile and desktop.',
    ],
    implementationDecisions: [
      'Isolated state hooks (useLanguage, useSettings) and API adapters inside domain feature modules with TypeScript contracts.',
      'Used CSS Logical Properties and centralized Design Tokens so RTL/LTR mirroring avoids duplicate style overrides.',
      'Built an interactive Leaflet map view paired with direct WhatsApp order dispatch flows from filtered product detail views.',
    ],
    verifiedOutcomes: [
      'Deployed cleanly in production at https://ramz-ebrahim.growfet.com/ serving Arabic and English customer journeys.',
      'Delivers multi-dimensional catalog filtering alongside interactive Leaflet GIS branch location lookup.',
      'Verified responsive RTL hero framing, bilingual switcher, and product search bar on live inspection.',
    ],
    techStack: [
      'React 18',
      'TypeScript',
      'Vite',
      'React Router v6',
      'Framer Motion',
      'Leaflet GIS',
      'Lucide React',
      'CSS Logical Properties',
      'Design Tokens',
      'REST APIs',
    ],
    architectureModules: [
      {
        step: '01',
        label: 'Feature-Based Architecture (FBA)',
        detail: 'Decoupled feature folders separating domain views, reusable hooks (useLanguage, useSettings), and REST API clients.',
      },
      {
        step: '02',
        label: 'Bilingual RTL / LTR Mirroring',
        detail: 'CSS Logical Properties paired with localized Arabic/English typography and React Router v6 switching.',
      },
      {
        step: '03',
        label: 'Multi-Dimensional Product Catalog',
        detail: 'Filter pipeline across categories, international partners, and dosages connected to WhatsApp order dispatch.',
      },
      {
        step: '04',
        label: 'Interactive Leaflet GIS Maps',
        detail: 'Custom-marker branch and sales locator routing visitors directly to regional contact channels.',
      },
    ],
    screenshots: [
      {
        src: '/Img/ramz-elshrq.webp',
        caption: 'Ramz Elshrq production Arabic RTL interface with bilingual switcher, catalog search, and equestrian hero showcase.',
      },
    ],
    nextCaseStudy: {
      slug: 'growfet',
      title: 'Growfet — EdTech Academy Platform',
      subtitle: 'Modular React 19 + Vite bilingual platform with TanStack Query',
    },
  },
};

const ARCHIVE_METADATA_OVERRIDES: Record<
  string,
  {
    metaDescription: string;
    leadSummary: string;
    productContext: string;
    contributionNote: string;
    techStack?: string[];
  }
> = {
  'luxe-ecommerce': {
    metaDescription:
      'Archived storefront UI study record kept for URL continuity. No verified live URL or production claims attached.',
    leadSummary:
      'Archived historical e-commerce UI study preserved solely for route continuity; omitted from the curated commercial portfolio.',
    productContext:
      'Early fashion catalog interface concept kept for historical record completeness without live production or verified backend integration claims.',
    contributionNote:
      'No live public URL or verified independent repository commit history is attached to this archived study record.',
    techStack: ['React UI Study', 'TypeScript', 'Component Architecture'],
  },
  'aetheria-estate': {
    metaDescription:
      'Archived real-estate filtering UI study record preserved for route continuity. Authentication-gated preview excluded from public claims.',
    leadSummary:
      'Archived property catalog UI exercise exploring multi-filter frontend state, preserved strictly as a non-commercial study record.',
    productContext:
      'Early React filtering exercise practicing client-side grid state transitions with mock listing inputs.',
    contributionNote:
      'Preview deployment requires Vercel team authentication and is withheld from live showcase links; historical repository remains intact.',
    techStack: ['React.js', 'REST APIs', 'Context API'],
  },
  'apex-ecommerce': {
    metaDescription:
      'Archived API storefront learning exercise preserved for route continuity. Built against mock endpoints rather than live production.',
    leadSummary:
      'Early API-driven storefront learning exercise consuming mock product endpoints, preserved strictly for historical archive continuity.',
    productContext:
      'Practice storefront focused on asynchronous fetch state, skeleton loading patterns, and localStorage cart prototyping.',
    contributionNote:
      'Built strictly as an early learning exercise using public mock catalog data rather than a commercial client deployment.',
  },
  'nexus-dashboard': {
    metaDescription:
      'Archived CRUD dashboard UI exercise preserved for route continuity. Superseded by current React 19 and TypeScript engineering work.',
    leadSummary:
      'Early interface CRUD exercise demonstrating form state modals and table views, archived in favor of current React and TypeScript builds.',
    productContext:
      'Foundational administrative UI study built on static/mock record structures prior to commercial platform projects.',
    contributionNote:
      'Historical training exercise preserved so direct route visits resolve honestly rather than failing with 404.',
  },
  'nimbus-weather': {
    metaDescription:
      'Archived weather forecast widget study record preserved for route continuity. Built as an early API-handling exercise.',
    leadSummary:
      'Early asynchronous JavaScript study fetching public meteorological endpoints, archived separately from commercial React deliverables.',
    productContext:
      'Compact forecast lookup study practicing geolocation fallback states and REST response parsing.',
    contributionNote:
      'Preserved strictly as an early foundational exercise outside the primary frontend portfolio.',
  },
  'supabase-portfolio': {
    metaDescription:
      'Archived v4 React + Supabase portfolio version preserved for route continuity. Superseded by the current Next.js portfolio architecture.',
    leadSummary:
      'Previous v4 React + Vite + Supabase portfolio revision preserved strictly for historical route continuity.',
    productContext:
      'Earlier portfolio iteration exploring editable CMS entities prior to the current Next.js App Router architecture.',
    contributionNote:
      'Historical portfolio revision preserved cleanly without presenting legacy latency claims or competing canonical URLs.',
    techStack: ['React.js', 'Vite', 'Supabase (BaaS)', 'CSS Modules'],
  },
};

export function isPrimaryCaseStudySlug(slug: string): slug is PrimaryCaseStudySlug {
  return (PRIMARY_CASE_STUDY_SLUGS as readonly string[]).includes(slug);
}

export function getCaseStudyPresentation(project: Project): CaseStudyPresentation {
  const imageMeta = resolveProjectImageMeta(project.slug, project.screenshots);
  const validCmsScreenshots = resolveValidScreenshots(project.screenshots);

  if (isPrimaryCaseStudySlug(project.slug)) {
    const profile = PRIMARY_PROFILES[project.slug];
    const defaultImageSrc = DEFAULT_PROJECT_IMAGES[project.slug].src;
    const cmsOverridesPrimaryImage = imageMeta.src !== defaultImageSrc;
    const primaryFallbackCaption = profile.screenshots[0]?.caption || profile.displayTitle;
    const primaryCaption =
      cmsOverridesPrimaryImage && validCmsScreenshots[0]?.caption.trim()
        ? validCmsScreenshots[0].caption.trim()
        : primaryFallbackCaption;

    const mergedScreenshots: ProjectScreenshot[] = [
      {
        src: imageMeta.src,
        caption: primaryCaption,
        width: imageMeta.width,
        height: imageMeta.height,
      },
      ...(validCmsScreenshots.length > 1
        ? validCmsScreenshots.slice(1)
        : profile.screenshots.slice(1)),
    ];

    return {
      ...profile,
      imagePath: imageMeta.src,
      imageWidth: imageMeta.width,
      imageHeight: imageMeta.height,
      imageHasKnownDimensions: imageMeta.hasKnownDimensions,
      screenshots: mergedScreenshots,
    };
  }

  const archiveOverride = ARCHIVE_METADATA_OVERRIDES[project.slug];
  const verifiedLiveUrl =
    isSafePublicUrl(project.demoUrl, false) &&
    !['luxe-ecommerce', 'aetheria-estate', 'supabase-portfolio'].includes(project.slug)
      ? project.demoUrl
      : null;
  const verifiedCodeUrl = isSafePublicUrl(project.codeUrl, false) ? project.codeUrl : null;

  const sanitizedStack =
    archiveOverride?.techStack ||
    (project.tech || []).filter(
      (item) => !/(bootstrap|laravel|php|full[-\s]?stack)/i.test(item)
    );

  const archivedScreenshots: ProjectScreenshot[] =
    validCmsScreenshots.length > 0
      ? [
          {
            src: imageMeta.src,
            caption: validCmsScreenshots[0].caption.trim() || project.title,
            width: imageMeta.width,
            height: imageMeta.height,
          },
          ...validCmsScreenshots.slice(1),
        ]
      : [
          {
            src: imageMeta.src,
            caption: project.title,
            width: imageMeta.width,
            height: imageMeta.height,
          },
        ];

  return {
    isPrimaryCommercial: false,
    variant: 'archived-study',
    eyebrow: 'ARCHIVED STUDY RECORD',
    displayTitle: project.title,
    arabicMark: project.brandNameArabic,
    shortSlugLabel: project.slug,
    displayUrlLabel: undefined,
    verifiedLiveUrl,
    verifiedCodeUrl,
    imagePath: imageMeta.src,
    imageWidth: imageMeta.width,
    imageHeight: imageMeta.height,
    imageHasKnownDimensions: imageMeta.hasKnownDimensions,
    metaDescription:
      archiveOverride?.metaDescription ||
      'Archived portfolio study record preserved for route continuity outside the curated commercial showcase.',
    leadSummary: archiveOverride?.leadSummary || project.description,
    productContext: archiveOverride?.productContext || project.description,
    productAudience: 'Historical study & learning archive entry',
    myContribution:
      archiveOverride?.contributionNote ||
      'Preserved as a historical archive record from earlier exercises. Excluded from the curated commercial portfolio showcase.',
    collaborationScope:
      'Archived study entry retained so existing routes remain accessible without presenting unverified benchmarks or production metrics.',
    scopeCaveat:
      'Transparency Notice: Unverified benchmark figures, production claims, and full-stack service claims are intentionally omitted on archived study pages.',
    architectureSpecs: [
      { label: 'Record Status', value: 'Archived Reference' },
      { label: 'Primary Stack', value: sanitizedStack.slice(0, 2).join(' · ') || 'Frontend UI' },
      { label: 'Portfolio Tier', value: 'Non-Commercial Archive' },
      {
        label: 'Source Code',
        value: verifiedCodeUrl ? 'Public Repository' : 'Archive Only',
      },
    ],
    engineeringChallenges: project.challenges?.slice(0, 3) || [],
    implementationDecisions: [],
    verifiedOutcomes: [],
    techStack: sanitizedStack,
    screenshots: archivedScreenshots,
    nextCaseStudy: {
      slug: 'growfet',
      title: 'Growfet — EdTech Academy Platform',
      subtitle: 'Inspect the primary verified commercial case studies',
    },
  };
}
