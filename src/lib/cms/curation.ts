import type { ProjectRecord } from '@/lib/supabase/types';

/**
 * Presentation-layer showcase curation.
 * Controls which verified flagship projects appear on the public homepage without
 * mutating Supabase rows, is_published flags, static project routes, or src/data/projectsData.ts.
 */
export const CURATED_PUBLIC_PROJECT_SLUGS = [
  'growfet',
  'rashet-etr',
  'growfet-tech',
  'ramz-elshrq',
] as const;

export interface DisplayProjectOverride {
  displayTitle?: string;
  displayUrl: string;
  roleLabel: string;
  repoStatus: string;
}

export const CURATED_PROJECT_PRESENTATION: Record<string, DisplayProjectOverride> = {
  growfet: {
    displayTitle: 'Growfet — EdTech Academy Platform',
    displayUrl: 'growfet.com',
    roleLabel: 'Lead Front-End Engineer · Flagship Commercial Platform',
    repoStatus: 'Private Commercial Codebase',
  },
  'rashet-etr': {
    displayTitle: 'Rashet Etr — Luxury Fragrance E-Commerce',
    displayUrl: 'rashet-etr.growfet.com',
    roleLabel: 'Front-End Architect · Arabic-First Storefront',
    repoStatus: 'Private Commercial Codebase',
  },
  'growfet-tech': {
    displayTitle: 'Growtech — Digital Services Platform',
    displayUrl: 'tech.growfet.com',
    roleLabel: 'Front-End Developer · Custom Design System',
    repoStatus: 'Private Commercial Codebase',
  },
  'ramz-elshrq': {
    displayTitle: 'Ramz Elshrq — Veterinary & Equestrian Platform',
    displayUrl: 'ramz-ebrahim.growfet.com',
    roleLabel: 'Front-End Developer · Bilingual RTL/LTR & Leaflet GIS',
    repoStatus: 'Private Commercial Codebase',
  },
};

export interface DeprecatedArchiveReference {
  title: string;
  desc: string;
  tech: string[];
  image: string;
  demoUrl: string;
  codeUrl: string;
}

/**
 * Historical landing page prototype references preserved in source for record continuity;
 * excluded from the focused public showcase alongside non-commercial supporting cards.
 */
export const PRESERVED_ARCHIVE_REFERENCES: DeprecatedArchiveReference[] = [
  {
    title: 'Pato Restaurant',
    desc: 'Static restaurant landing layout focused on menu presentation and visual layout.',
    tech: ['HTML5', 'CSS3', 'Bootstrap 5', 'JavaScript'],
    image: '/Img/pato.png',
    demoUrl: 'https://new-pato.vercel.app/',
    codeUrl: 'https://github.com/EbrahimAmer207/New-pato',
  },
  {
    title: 'Doctor Medical Client',
    desc: 'Healthcare services presentation landing page.',
    tech: ['HTML5', 'CSS3', 'Bootstrap 5'],
    image: '/Img/2.png',
    demoUrl: 'https://doctor-drab.vercel.app/',
    codeUrl: 'https://github.com/EbrahimAmer207/Doctor',
  },
  {
    title: '57357 Hospital Redesign',
    desc: 'Static healthcare informational layout redesign.',
    tech: ['HTML5', 'CSS3'],
    image: '/Img/1.png',
    demoUrl: 'https://57357.vercel.app/',
    codeUrl: 'https://github.com/EbrahimAmer207/57357',
  },
];

export type ArchiveTrackKey = 'storefront' | 'systems';

export interface ArchiveCatalogItem {
  id: string;
  slug: string;
  indexLabel: string;
  title: string;
  track: ArchiveTrackKey;
  classificationLabel: string;
  summary: string;
  imagePath: string;
  techStack: string[];
  verifiedLiveUrl: string | null;
  verifiedCodeUrl: string | null;
}

const ARCHIVE_TRACK_CONFIG: Record<
  string,
  { track: ArchiveTrackKey; classificationLabel: string; order: number }
> = {
  'luxe-ecommerce': {
    track: 'storefront',
    classificationLabel: 'Storefront UI Study',
    order: 4,
  },
  'aetheria-estate': {
    track: 'storefront',
    classificationLabel: 'Filtering UI Study',
    order: 5,
  },
  'apex-ecommerce': {
    track: 'storefront',
    classificationLabel: 'Mock API Storefront',
    order: 6,
  },
  'nexus-dashboard': {
    track: 'systems',
    classificationLabel: 'CRUD Dashboard Study',
    order: 7,
  },
  'nimbus-weather': {
    track: 'systems',
    classificationLabel: 'Async Weather Client',
    order: 8,
  },
  'supabase-portfolio': {
    track: 'systems',
    classificationLabel: 'v4 Portfolio Revision',
    order: 9,
  },
};

export function filterCuratedPublicProjects(projects: ProjectRecord[]): ProjectRecord[] {
  const curatedOrder = new Map<string, number>(
    CURATED_PUBLIC_PROJECT_SLUGS.map((slug, idx) => [slug, idx])
  );

  return projects
    .filter((p) => curatedOrder.has(p.slug))
    .sort((a, b) => (curatedOrder.get(a.slug) ?? 99) - (curatedOrder.get(b.slug) ?? 99));
}

export function getArchiveClassification(slug: string): {
  track: ArchiveTrackKey;
  classificationLabel: string;
  order: number;
} {
  return (
    ARCHIVE_TRACK_CONFIG[slug] ?? {
      track: 'systems',
      classificationLabel: 'Engineering Archive',
      order: 99,
    }
  );
}

export function filterArchivePublicProjects(projects: ProjectRecord[]): ProjectRecord[] {
  const curatedSlugs = new Set<string>(CURATED_PUBLIC_PROJECT_SLUGS);

  return projects
    .filter((p) => p.is_published !== false && !curatedSlugs.has(p.slug))
    .sort((a, b) => {
      const orderA = getArchiveClassification(a.slug).order;
      const orderB = getArchiveClassification(b.slug).order;
      if (orderA !== orderB) return orderA - orderB;
      return (a.display_order ?? 99) - (b.display_order ?? 99);
    });
}
