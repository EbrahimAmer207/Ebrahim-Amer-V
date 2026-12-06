import type { Metadata } from 'next';
import { getPortfolioRepository, getSiteUrl } from '@/lib/cms/repository';
import { resolveOptimizedAssetUrl, toAbsoluteAssetUrl } from '@/lib/cms/imageAssets';
import { isSafePublicUrl } from '@/lib/security/validation';
import PortfolioClient from '@/components/layout/PortfolioClient';

// Enable ISR / cache revalidation (safe with cookie-less PortfolioRepository)
export const revalidate = 60;

const DEFAULT_HOME_TITLE =
  'Ebrahim Amer | Front-End Engineer (React, Next.js & TypeScript)';
const DEFAULT_HOME_DESCRIPTION =
  'Front-End Engineer specializing in React.js, Next.js, TypeScript, modular UI architecture, bilingual RTL/LTR interfaces, and web performance optimization.';

export async function generateMetadata(): Promise<Metadata> {
  const repo = getPortfolioRepository();
  const [settings, hero] = await Promise.all([
    repo.getSiteSettings(),
    repo.getHeroContent(),
  ]);

  const siteUrl = getSiteUrl();
  const title = settings.site_title?.trim() || DEFAULT_HOME_TITLE;
  const description = settings.meta_description?.trim() || DEFAULT_HOME_DESCRIPTION;
  const portraitPath = resolveOptimizedAssetUrl(hero.profile_image_url, '/Img/profile.webp');
  const portraitUrl = toAbsoluteAssetUrl(siteUrl, portraitPath);

  return {
    title,
    description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: siteUrl,
    },
    openGraph: {
      title,
      description,
      url: siteUrl,
      siteName: 'Ebrahim Amer Portfolio',
      locale: 'en_US',
      type: 'website',
      images: [
        {
          url: portraitUrl,
          width: 960,
          height: 1280,
          alt: 'Ebrahim Amer — Front-End Engineer portrait',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [
        {
          url: portraitUrl,
          alt: 'Ebrahim Amer — Front-End Engineer portrait',
        },
      ],
    },
  };
}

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

  const siteUrl = getSiteUrl();
  const portraitPath = resolveOptimizedAssetUrl(hero.profile_image_url, '/Img/profile.webp');
  const portraitUrl = toAbsoluteAssetUrl(siteUrl, portraitPath);
  const sameAs = [settings.github_url, settings.linkedin_url].filter((url) =>
    isSafePublicUrl(url, false)
  );

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${siteUrl}/#person`,
        name: 'Ebrahim Amer',
        alternateName: 'Ebrahim Abdelmonem Amer',
        jobTitle: 'Front-End Engineer',
        description: settings.meta_description?.trim() || DEFAULT_HOME_DESCRIPTION,
        url: siteUrl,
        image: portraitUrl,
        homeLocation: {
          '@type': 'Place',
          name: settings.location || 'Mansoura, Egypt',
        },
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'Mansoura University',
        },
        ...(sameAs.length > 0 ? { sameAs } : {}),
        knowsAbout: [
          'React.js',
          'Next.js',
          'TypeScript',
          'JavaScript (ES6+)',
          'CSS Architecture',
          'Bilingual RTL/LTR Interfaces',
          'Web Performance Optimization',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: 'Ebrahim Amer Portfolio',
        description:
          'Front-End Engineer portfolio showcasing production React.js, Next.js, and TypeScript case studies.',
        inLanguage: 'en',
        publisher: {
          '@id': `${siteUrl}/#person`,
        },
      },
    ],
  };

  const safeJsonLd = JSON.stringify(structuredData).replace(/</g, '\\u003c');

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />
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
    </>
  );
}
