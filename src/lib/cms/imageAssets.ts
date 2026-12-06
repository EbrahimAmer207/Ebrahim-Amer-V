import { isSafePublicUrl } from '@/lib/security/validation';

/**
 * Maps legacy unoptimized /Img/*.png|.jpg paths from static source/fallback records
 * to pre-compressed WebP equivalents in public/Img/ without mutating source data.
 */
const DEFAULT_OPTIMIZED_ASSET = '/Img/growfet.webp';

const OPTIMIZED_PUBLIC_ASSET_MAP: Record<string, string> = {
  '/Img/profile.jpg': '/Img/profile.webp',
  '/Img/image copy.png': '/Img/growfet.webp',
  '/Img/image.png': '/Img/rashet-etr.webp',
  '/Img/image copy 2.png': '/Img/growtech-hero.webp',
  '/Img/growtech.webp': '/Img/growtech-hero.webp',
  '/Img/ramz-elshrq.png': '/Img/ramz-elshrq.webp',
  '/Img/luxe-ecommerce.png': '/Img/luxe-ecommerce.webp',
  '/Img/4.png': '/Img/aetheria-estate.webp',
  '/Img/fake.png': '/Img/apex-ecommerce.webp',
  '/Img/Dash.png': '/Img/nexus-dashboard.webp',
  '/Img/we.png': '/Img/nimbus-weather.webp',
  '/Img/port.png': '/Img/supabase-portfolio.webp',
};

export function resolveOptimizedAssetUrl(
  src?: string | null,
  fallback = DEFAULT_OPTIMIZED_ASSET
): string {
  const trimmed = src?.trim();
  if (!trimmed || !isSafePublicUrl(trimmed, false)) {
    return fallback;
  }

  const directMatch = OPTIMIZED_PUBLIC_ASSET_MAP[trimmed];
  if (directMatch) return directMatch;

  // Decode URL-encoded /Img/* paths (e.g. /Img/image%20copy.png) cleanly while
  // preserving external URLs, already-optimized .webp paths, and malformed inputs.
  if (trimmed.startsWith('/Img/') && trimmed.includes('%')) {
    try {
      const decoded = decodeURIComponent(trimmed);
      return OPTIMIZED_PUBLIC_ASSET_MAP[decoded] || trimmed;
    } catch {
      return trimmed;
    }
  }

  return trimmed;
}

/**
 * Resolves a validated relative asset path or absolute http(s) URL into an
 * encoded absolute URL safe for Open Graph, Twitter, and JSON-LD metadata.
 */
export function toAbsoluteAssetUrl(siteUrl: string, assetPath: string): string {
  const cleanSiteUrl = siteUrl.replace(/\/+$/, '');
  const trimmed = assetPath.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return encodeURI(trimmed);
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return encodeURI(`${cleanSiteUrl}${normalizedPath}`);
}
