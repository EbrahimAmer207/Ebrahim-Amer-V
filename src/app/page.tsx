import { getPortfolioRepository } from '@/lib/cms/repository';
import PortfolioClient from '@/components/layout/PortfolioClient';

// Enable ISR / cache revalidation (safe with cookie-less PortfolioRepository)
export const revalidate = 60;

export default async function Home() {
  const repo = getPortfolioRepository();
  const [projects, hero, about, skills, aiTools, experiences, settings] = await Promise.all([
    repo.getPublishedProjects(),
    repo.getHeroContent(),
    repo.getAboutContent(),
    repo.getVisibleSkills(),
    repo.getVisibleAITools(),
    repo.getVisibleExperiences(),
    repo.getSiteSettings(),
  ]);

  return (
    <PortfolioClient
      initialData={{
        projects,
        hero,
        about,
        skills,
        aiTools,
        experiences,
        settings,
      }}
    />
  );
}
