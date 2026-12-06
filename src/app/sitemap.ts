import type { MetadataRoute } from 'next';
import { getPortfolioRepository, getSiteUrl } from '@/lib/cms/repository';
import { isPrimaryCaseStudySlug } from '@/lib/cms/caseStudies';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const projects = await getPortfolioRepository().getPublishedProjects();

  const projectRoutes: MetadataRoute.Sitemap = projects
    .filter((project) => isPrimaryCaseStudySlug(project.slug))
    .map((project) => ({
      url: `${siteUrl}/projects/${project.slug}`,
      lastModified: project.updated_at ? new Date(project.updated_at) : new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    }));

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...projectRoutes,
  ];
}
