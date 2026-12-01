import type {
  AIToolRecord,
  AboutContentRecord,
  ExperienceRecord,
  HeroContentRecord,
  ProjectRecord,
  SiteSettingsRecord,
  SkillRecord,
} from '@/lib/supabase/types';

export type {
  AIToolRecord,
  AboutContentRecord,
  ExperienceRecord,
  HeroContentRecord,
  ProjectRecord,
  SiteSettingsRecord,
  SkillRecord,
};

export interface PortfolioSnapshot {
  projects: ProjectRecord[];
  hero: HeroContentRecord;
  about: AboutContentRecord;
  skills: SkillRecord[];
  aiTools: AIToolRecord[];
  experiences: ExperienceRecord[];
  settings: SiteSettingsRecord;
}

/**
 * Backend-agnostic read contract for public portfolio rendering.
 * Keeps Next.js App Router routes decoupled from Supabase vs. future Laravel REST APIs.
 */
export interface PortfolioRepository {
  getPublishedProjects(): Promise<ProjectRecord[]>;
  getPublishedProjectBySlug(slug: string): Promise<ProjectRecord | null>;
  getHeroContent(): Promise<HeroContentRecord>;
  getAboutContent(): Promise<AboutContentRecord>;
  getVisibleSkills(): Promise<SkillRecord[]>;
  getVisibleAITools(): Promise<AIToolRecord[]>;
  getVisibleExperiences(): Promise<ExperienceRecord[]>;
  getSiteSettings(): Promise<SiteSettingsRecord>;
}
