import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  fallbackAITools,
  fallbackAbout,
  fallbackExperiences,
  fallbackHero,
  fallbackProjects,
  fallbackSiteSettings,
  fallbackSkills,
} from '@/lib/supabase/fallback';
import type {
  AIToolRecord,
  AboutContentRecord,
  ExperienceRecord,
  HeroContentRecord,
  PortfolioRepository,
  ProjectRecord,
  SiteSettingsRecord,
  SkillRecord,
} from '@/lib/cms/types';

export function isPublicSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && url.startsWith('http'));
}

/**
 * Cookie-less Supabase client safe for Next.js static generation and ISR.
 * Never reads request cookies() so public routes keep static/ISR caching enabled.
 */
export function createPublicSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || !url.startsWith('http')) {
    return null;
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

async function queryListWithFallback<T>(
  table: string,
  filterColumn: string,
  fallback: T[]
): Promise<T[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return fallback;

  try {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq(filterColumn, true)
      .order('display_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return fallback;
    }

    return data as T[];
  } catch {
    return fallback;
  }
}

async function querySingleWithFallback<T>(table: string, fallback: T): Promise<T> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return fallback;

  try {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .limit(1)
      .single();

    if (error || !data) {
      return fallback;
    }

    return data as T;
  } catch {
    return fallback;
  }
}

export function createPublicSupabaseRepository(): PortfolioRepository {
  return {
    getPublishedProjects(): Promise<ProjectRecord[]> {
      return queryListWithFallback<ProjectRecord>('projects', 'is_published', fallbackProjects);
    },

    async getPublishedProjectBySlug(slug: string): Promise<ProjectRecord | null> {
      const supabase = createPublicSupabaseClient();
      if (!supabase) {
        return fallbackProjects.find((p) => p.slug === slug) || null;
      }

      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .eq('slug', slug)
          .eq('is_published', true)
          .single();

        if (error || !data) {
          return fallbackProjects.find((p) => p.slug === slug) || null;
        }

        return data as ProjectRecord;
      } catch {
        return fallbackProjects.find((p) => p.slug === slug) || null;
      }
    },

    getHeroContent(): Promise<HeroContentRecord> {
      return querySingleWithFallback<HeroContentRecord>('hero_content', fallbackHero);
    },

    getAboutContent(): Promise<AboutContentRecord> {
      return querySingleWithFallback<AboutContentRecord>('about_content', fallbackAbout);
    },

    getVisibleSkills(): Promise<SkillRecord[]> {
      return queryListWithFallback<SkillRecord>('skills', 'is_visible', fallbackSkills);
    },

    getVisibleAITools(): Promise<AIToolRecord[]> {
      return queryListWithFallback<AIToolRecord>('ai_tools', 'is_visible', fallbackAITools);
    },

    getVisibleExperiences(): Promise<ExperienceRecord[]> {
      return queryListWithFallback<ExperienceRecord>('experiences', 'is_visible', fallbackExperiences);
    },

    getSiteSettings(): Promise<SiteSettingsRecord> {
      return querySingleWithFallback<SiteSettingsRecord>('site_settings', fallbackSiteSettings);
    },
  };
}
