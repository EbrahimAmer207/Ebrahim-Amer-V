import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, ExternalLink, Lock } from 'lucide-react';
import ScrollReveal from '@/components/motion/ScrollReveal';
import { SectionScrollButton } from '@/components/navigation/SectionTriggers';
import { getButtonClassName } from '../ui/Button';
import type { Project } from '@/data/projectsData';
import type { ProjectRecord } from '@/lib/supabase/types';
import {
  CURATED_PROJECT_PRESENTATION,
  filterArchivePublicProjects,
  filterCuratedPublicProjects,
  getArchiveClassification,
  type ArchiveCatalogItem,
} from '@/lib/cms/curation';
import { getCaseStudyPresentation, resolveProjectImageMeta } from '@/lib/cms/caseStudies';
import ProjectArchiveCatalog from './ProjectArchiveCatalog';
import styles from './ProjectShowcase.module.css';

export interface ProjectShowcaseProps {
  projects?: ProjectRecord[];
}

function toProjectModel(record: ProjectRecord): Project {
  return {
    slug: record.slug,
    title: record.title,
    category: record.category,
    demoUrl: record.demo_url,
    codeUrl: record.code_url,
    isPrivateCode: record.is_private_code,
    brandNameArabic: record.brand_name_arabic || undefined,
    description: record.description,
    longDescription: record.long_description,
    tech: record.tech || [],
    metrics: record.metrics || [],
    story: record.story || { problem: '', solution: '', result: '' },
    challenges: record.challenges || [],
    outcomes: record.outcomes || [],
    screenshots: record.screenshots || [],
  };
}

export default function ProjectShowcase({ projects = [] }: ProjectShowcaseProps) {
  const curatedProjects = filterCuratedPublicProjects(projects);
  const archiveProjects = filterArchivePublicProjects(projects);
  const leadProject = curatedProjects[0];
  const secondaryProjects = curatedProjects.slice(1);

  if (!leadProject) {
    return null;
  }

  const leadPresentation = CURATED_PROJECT_PRESENTATION[leadProject.slug];
  const leadTitle = leadPresentation?.displayTitle || leadProject.title;
  const leadImage = resolveProjectImageMeta(leadProject.slug, leadProject.screenshots).src;

  const totalPortfolioCount = curatedProjects.length + archiveProjects.length;
  const archiveCatalogItems: ArchiveCatalogItem[] = archiveProjects.map((record, idx) => {
    const presentation = getCaseStudyPresentation(toProjectModel(record));
    const classification = getArchiveClassification(record.slug);
    const sequenceNumber = curatedProjects.length + idx + 1;

    return {
      id: record.id || record.slug,
      slug: record.slug,
      indexLabel: String(sequenceNumber).padStart(2, '0'),
      title: presentation.displayTitle,
      track: classification.track,
      classificationLabel: classification.classificationLabel,
      summary: presentation.leadSummary,
      imagePath: presentation.imagePath,
      techStack: presentation.techStack,
      verifiedLiveUrl: presentation.verifiedLiveUrl,
      verifiedCodeUrl: presentation.verifiedCodeUrl,
    };
  });

  return (
    <section id="projects" className={styles.section}>
      <div className="container">
        {/* Section Header */}
        <ScrollReveal as="header" variant="unmask-line" className={styles.header}>
          <div className={styles.headerBadgeRow}>
            <div className="pulse-badge">
              <span className={styles.eyebrowCode}>01 / SELECTED WORK</span>
            </div>
            {archiveCatalogItems.length > 0 && (
              <SectionScrollButton targetId="project-archive" className={styles.jumpCatalogLink}>
                <span>Browse All {totalPortfolioCount} Projects</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </SectionScrollButton>
            )}
          </div>
          <div className={styles.headerSplit}>
            <h2 className={styles.title}>Production Web Platforms.</h2>
            <p className={styles.subtitle}>
              Four commercial React applications actively deployed in production—focused on
              bilingual RTL/LTR routing, modular Feature-Based Architecture, client-side SQLite WASM
              persistence, Leaflet GIS mapping, and accessible design tokens.
            </p>
          </div>
        </ScrollReveal>

        {/* Flagship Horizontal Lead Feature (Growfet) */}
        <ScrollReveal as="article" variant="stagger-card" className={styles.flagshipCard}>
          <Link
            href={`/projects/${leadProject.slug}`}
            className={styles.flagshipMediaLink}
            aria-label={`Read case study for ${leadTitle}`}
          >
            <ScrollReveal variant="curtain-media" delay={90} className={styles.mediaFrame}>
              <Image
                src={leadImage}
                alt={`${leadTitle} production interface`}
                fill
                loading="lazy"
                sizes="(max-width: 960px) 100vw, 55vw"
                className={styles.mediaImg}
              />
            </ScrollReveal>
          </Link>

          <div className={styles.flagshipBody}>
            <div className={styles.metaStrip}>
              <div className={styles.metaLeftGroup}>
                <span className={styles.catalogIndex}>01</span>
                <span className={styles.domainPill}>
                  <span className={styles.liveDotStatic} aria-hidden="true" />
                  <span>{leadPresentation?.displayUrl || 'growfet.com'}</span>
                </span>
              </div>
              <span className={styles.categoryTag}>{leadProject.category}</span>
            </div>

            {leadPresentation?.roleLabel && (
              <p className={styles.roleLine}>{leadPresentation.roleLabel}</p>
            )}

            <h3 className={styles.flagshipTitle}>
              <Link href={`/projects/${leadProject.slug}`} className={styles.titleLink}>
                {leadTitle}
              </Link>
            </h3>

            <p className={styles.desc}>{leadProject.description}</p>

            {leadProject.outcomes && leadProject.outcomes.length > 0 && (
              <ul className={styles.highlights}>
                {leadProject.outcomes.slice(0, 3).map((item) => (
                  <li key={item.slice(0, 32)}>{item}</li>
                ))}
              </ul>
            )}

            <div className={styles.techRow}>
              {leadProject.tech.slice(0, 5).map((tag) => (
                <span key={tag} className={styles.techChip}>
                  {tag}
                </span>
              ))}
            </div>

            <div className={styles.actions}>
              <Link
                href={`/projects/${leadProject.slug}`}
                className={getButtonClassName('primary')}
              >
                <span>Read Case Study</span>
                <ArrowUpRight size={15} className={styles.actionArrow} aria-hidden="true" />
              </Link>
              {leadProject.demo_url && (
                <a
                  href={leadProject.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={getButtonClassName('secondary')}
                  aria-label={`Open live platform for ${leadTitle}`}
                >
                  <span>Live Platform</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
              {leadProject.is_private_code && (
                <span className={styles.repoNote}>
                  <Lock size={12} aria-hidden="true" />
                  <span>Private Repo</span>
                </span>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Supporting Production Trio (Rashet Etr + Growtech + Ramz Elshrq) */}
        {secondaryProjects.length > 0 && (
          <div className={styles.pairGrid}>
            {secondaryProjects.map((project, idx) => {
              const presentation = CURATED_PROJECT_PRESENTATION[project.slug];
              const displayTitle = presentation?.displayTitle || project.title;
              const imagePath = resolveProjectImageMeta(project.slug, project.screenshots).src;
              const indexLabel = String(idx + 2).padStart(2, '0');

              return (
                <ScrollReveal
                  as="article"
                  key={project.id || project.slug}
                  variant="stagger-card"
                  delay={idx * 100}
                  className={styles.projectCard}
                >
                  <Link
                    href={`/projects/${project.slug}`}
                    className={styles.cardMediaLink}
                    aria-label={`Read case study for ${displayTitle}`}
                  >
                    <ScrollReveal
                      variant="curtain-media"
                      delay={80 + idx * 100}
                      className={styles.mediaFrame}
                    >
                      <Image
                        src={imagePath}
                        alt={`${displayTitle} interface preview`}
                        fill
                        loading="lazy"
                        sizes="(max-width: 960px) 100vw, 48vw"
                        className={styles.mediaImg}
                      />
                    </ScrollReveal>
                  </Link>

                  <div className={styles.cardBody}>
                    <div className={styles.metaStrip}>
                      <div className={styles.metaLeftGroup}>
                        <span className={styles.catalogIndex}>{indexLabel}</span>
                        <span className={styles.domainPill}>
                          <span className={styles.liveDotStatic} aria-hidden="true" />
                          <span>{presentation?.displayUrl || project.slug}</span>
                        </span>
                      </div>
                      {project.brand_name_arabic && (
                        <span className={styles.arabicBrandTag} lang="ar" dir="rtl">
                          {project.brand_name_arabic}
                        </span>
                      )}
                    </div>

                    {presentation?.roleLabel && (
                      <p className={styles.roleLine}>{presentation.roleLabel}</p>
                    )}

                    <h3 className={styles.cardTitle}>
                      <Link href={`/projects/${project.slug}`} className={styles.titleLink}>
                        {displayTitle}
                      </Link>
                    </h3>

                    <p className={styles.desc}>{project.description}</p>

                    <div className={styles.techRow}>
                      {project.tech.slice(0, 4).map((tag) => (
                        <span key={tag} className={styles.techChip}>
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className={styles.cardFooter}>
                      <Link
                        href={`/projects/${project.slug}`}
                        className={styles.caseStudyLink}
                      >
                        <span>Case Study</span>
                        <ArrowUpRight size={15} className={styles.actionArrow} aria-hidden="true" />
                      </Link>

                      {project.demo_url && (
                        <a
                          href={project.demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.liveLink}
                          aria-label={`Open live site for ${displayTitle}`}
                        >
                          <ExternalLink size={13} aria-hidden="true" />
                          <span>Live Site</span>
                        </a>
                      )}
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        )}

        {/* Complete 9-Project Archive & Engineering Studies */}
        <ScrollReveal variant="fade-up" delay={80}>
          <ProjectArchiveCatalog
            items={archiveCatalogItems}
            totalPortfolioCount={totalPortfolioCount}
          />
        </ScrollReveal>
      </div>
    </section>
  );
}
