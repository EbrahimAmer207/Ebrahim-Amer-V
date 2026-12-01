import { createPublicSupabaseRepository } from '@/lib/cms/adapters/supabase-public';
import type { PortfolioRepository } from '@/lib/cms/types';

const DEFAULT_PRIMARY_SITE_URL = 'https://ebrahim-amer-v.vercel.app';

/**
 * Returns the canonical public origin URL configured via environment variable,
 * defaulting to the active Next.js production deployment host.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw && (raw.startsWith('https://') || raw.startsWith('http://'))) {
    return raw.replace(/\/+$/, '');
  }
  return DEFAULT_PRIMARY_SITE_URL;
}

/**
 * Active read repository for public Server Components.
 * Uses the cookie-less Supabase adapter now; structured for a future Laravel REST adapter swap.
 */
export function getPortfolioRepository(): PortfolioRepository {
  return createPublicSupabaseRepository();
}
