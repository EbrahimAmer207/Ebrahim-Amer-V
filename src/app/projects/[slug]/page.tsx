import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPortfolioRepository, getSiteUrl } from '@/lib/cms/repository';
import { getCaseStudyPresentation } from '@/lib/cms/caseStudies';
import { toAbsoluteAssetUrl } from '@/lib/cms/imageAssets';
import type { ProjectRecord } from '@/lib/supabase/types';
import type { Project } from '@/data/projectsData';
import CaseStudyClient from './CaseStudyClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

function toProjectModel(projectRecord: ProjectRecord): Project {
  return {
    slug: projectRecord.slug,
    title: projectRecord.title,
    category: projectRecord.category,
    demoUrl: projectRecord.demo_url,
    codeUrl: projectRecord.code_url,
    isPrivateCode: projectRecord.is_private_code,
    brandNameArabic: projectRecord.brand_name_arabic || undefined,
    description: projectRecord.description,
    longDescription: projectRecord.long_description,
    tech: projectRecord.tech || [],
    metrics: projectRecord.metrics || [],
    story: projectRecord.story || { problem: '', solution: '', result: '' },
    challenges: projectRecord.challenges || [],
    outcomes: projectRecord.outcomes || [],
    screenshots: projectRecord.screenshots || [],
  };
}

export async function generateStaticParams() {
  const projects = await getPortfolioRepository().getPublishedProjects();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const projectRecord = await getPortfolioRepository().getPublishedProjectBySlug(slug);
  const siteUrl = getSiteUrl();

  if (!projectRecord) {
    return {
      title: 'Case Study Not Found | Ebrahim Amer',
      description: 'The requested case study could not be found.',
      robots: { index: false, follow: false },
    };
  }

  const project = toProjectModel(projectRecord);
  const presentation = getCaseStudyPresentation(project);
  const canonicalUrl = `${siteUrl}/projects/${project.slug}`;
  const ogImageUrl = toAbsoluteAssetUrl(siteUrl, presentation.imagePath);

  return {
    title: `${presentation.displayTitle} | Case Study | Ebrahim Amer`,
    description: presentation.metaDescription,
    robots: presentation.isPrimaryCommercial
      ? { index: true, follow: true }
      : { index: false, follow: true },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${presentation.displayTitle} — Case Study by Ebrahim Amer`,
      description: presentation.metaDescription,
      url: canonicalUrl,
      locale: 'en_US',
      type: 'article',
      authors: ['Ebrahim Amer'],
      images: [
        {
          url: ogImageUrl,
          width: presentation.imageWidth,
          height: presentation.imageHeight,
          alt: `${presentation.displayTitle} interface preview`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${presentation.displayTitle} — Case Study`,
      description: presentation.metaDescription,
      images: [ogImageUrl],
    },
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const projectRecord = await getPortfolioRepository().getPublishedProjectBySlug(slug);

  if (!projectRecord) {
    notFound();
  }

  const project = toProjectModel(projectRecord);
  const presentation = getCaseStudyPresentation(project);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/projects/${project.slug}`;
  const encodedImageUrl = toAbsoluteAssetUrl(siteUrl, presentation.imagePath);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: presentation.displayTitle,
            item: pageUrl,
          },
        ],
      },
      {
        '@type': 'CreativeWork',
        name: presentation.displayTitle,
        description: presentation.metaDescription,
        url: pageUrl,
        image: encodedImageUrl,
        ...(projectRecord.updated_at ? { dateModified: projectRecord.updated_at } : {}),
        ...(presentation.isPrimaryCommercial && presentation.verifiedLiveUrl
          ? { sameAs: presentation.verifiedLiveUrl }
          : {}),
        author: {
          '@type': 'Person',
          '@id': `${siteUrl}/#person`,
          name: 'Ebrahim Amer',
          jobTitle: 'Front-End Engineer',
          url: siteUrl,
        },
        keywords: presentation.techStack.join(', '),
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
      <CaseStudyClient project={project} presentation={presentation} />
    </>
  );
}
