import { getPortfolioRepository } from '@/lib/cms/repository';
import {
  fallbackAITools,
  fallbackAbout,
  fallbackExperiences,
  fallbackHero,
  fallbackProjects,
  fallbackSiteSettings,
  fallbackSkills,
  mapStaticToProjectRecord,
} from './fallback';
import type {
  AIToolRecord,
  AboutContentRecord,
  ExperienceRecord,
  HeroContentRecord,
  ProjectRecord,
  SiteSettingsRecord,
  SkillRecord,
} from './types';

export {
  fallbackAITools,
  fallbackAbout,
  fallbackExperiences,
  fallbackHero,
  fallbackProjects,
  fallbackSiteSettings,
  fallbackSkills,
  mapStaticToProjectRecord,
};

// Public Data Fetchers delegated to the cookie-less PortfolioRepository adapter.
export async function getPublicProjects(): Promise<ProjectRecord[]> {
  return getPortfolioRepository().getPublishedProjects();
}

export async function getPublicProjectBySlug(slug: string): Promise<ProjectRecord | null> {
  return getPortfolioRepository().getPublishedProjectBySlug(slug);
}

export async function getPublicHeroContent(): Promise<HeroContentRecord> {
  return getPortfolioRepository().getHeroContent();
}

export async function getPublicAboutContent(): Promise<AboutContentRecord> {
  return getPortfolioRepository().getAboutContent();
}

export async function getPublicSkills(): Promise<SkillRecord[]> {
  return getPortfolioRepository().getVisibleSkills();
}

export async function getPublicAITools(): Promise<AIToolRecord[]> {
  return getPortfolioRepository().getVisibleAITools();
}

export async function getPublicExperiences(): Promise<ExperienceRecord[]> {
  return getPortfolioRepository().getVisibleExperiences();
}

export async function getPublicSiteSettings(): Promise<SiteSettingsRecord> {
  return getPortfolioRepository().getSiteSettings();
}
