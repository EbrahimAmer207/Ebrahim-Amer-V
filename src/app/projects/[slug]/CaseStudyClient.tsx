import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Info,
  Layers,
  Lock,
  ShieldCheck,
  Users,
  Code2,
} from 'lucide-react';
import type { Project } from '@/data/projectsData';
import type { CaseStudyPresentation } from '@/lib/cms/caseStudies';
import Navigation from '@/components/layout/Navigation';
import Footer from '@/components/layout/Footer';
import CommandPaletteLoader from '@/components/ui/CommandPaletteLoader';
import { getButtonClassName } from '@/components/ui/Button';
import { SectionRouteLink } from '@/components/navigation/SectionTriggers';
import styles from './CaseStudy.module.css';

interface CaseStudyClientProps {
  project: Project;
  presentation: CaseStudyPresentation;
}

export default function CaseStudyClient({ project, presentation }: CaseStudyClientProps) {
  const {
    isPrimaryCommercial,
    variant,
    eyebrow,
    displayTitle,
    arabicMark,
    shortSlugLabel,
    displayUrlLabel,
    verifiedLiveUrl,
    verifiedCodeUrl,
    imagePath,
    imageWidth,
    imageHeight,
    imageHasKnownDimensions,
    leadSummary,
    productContext,
    productAudience,
    myContribution,
    collaborationScope,
    scopeCaveat,
    architectureSpecs,
    engineeringChallenges,
    implementationDecisions,
    verifiedOutcomes,
    techStack,
    architectureModules,
    screenshots,
    nextCaseStudy,
  } = presentation;

  const extraScreenshots = screenshots.slice(1);
  const frameSizes =
    variant === 'rtl-editorial' || variant === 'interactive-systems'
      ? '(max-width: 1024px) 100vw, 1160px'
      : '(max-width: 1024px) 100vw, 600px';

  const actionControls = (
    <div className={styles.actionButtons}>
      {verifiedLiveUrl ? (
        <a
          href={verifiedLiveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={getButtonClassName('primary')}
        >
          <span>{isPrimaryCommercial ? 'Launch Live Platform' : 'Open Archived Demo'}</span>
          <ExternalLink size={15} className={styles.btnIcon} aria-hidden="true" />
        </a>
      ) : null}

      {verifiedCodeUrl ? (
        <a
          href={verifiedCodeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={getButtonClassName('secondary')}
        >
          <span>Inspect Source Code</span>
          <GitBranch size={15} className={styles.btnIcon} aria-hidden="true" />
        </a>
      ) : (
        <span className={styles.privateCodeTag}>
          <Lock size={14} className={styles.privateCodeIcon} aria-hidden="true" />
          <span>
            {project.isPrivateCode
              ? 'Private Commercial Codebase'
              : 'Historical Repository Archived'}
          </span>
        </span>
      )}
    </div>
  );

  const primaryVisualStage = (
    <figure className={styles.visualStage}>
      <div
        className={styles.visualFrame}
        style={
          imageHasKnownDimensions
            ? { aspectRatio: `${imageWidth} / ${imageHeight}` }
            : undefined
        }
      >
        <Image
          src={imagePath}
          alt={screenshots[0]?.caption || `${displayTitle} user interface`}
          width={imageWidth}
          height={imageHeight}
          sizes={frameSizes}
          className={`${styles.visualImg} ${
            imageHasKnownDimensions ? '' : styles.visualImgAdaptive
          }`.trim()}
          preload
          fetchPriority="high"
        />
      </div>
      <figcaption className={styles.visualCaption}>
        {screenshots[0]?.caption || `${displayTitle} production interface`}
      </figcaption>
    </figure>
  );

  return (
    <div className={styles.page} data-variant={variant}>
      <CommandPaletteLoader />
      <Navigation />

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <div className="container">
          {/* Top Route Breadcrumb & Host Context */}
          <nav aria-label="Breadcrumb" className={styles.breadcrumbNav}>
            <div className={styles.breadcrumbTrail}>
              <SectionRouteLink targetSection="projects" className={styles.breadcrumbBack}>
                <ArrowLeft size={14} aria-hidden="true" />
                <span>Back to Selected Work</span>
              </SectionRouteLink>
              <span className={styles.breadcrumbSep} aria-hidden="true">
                /
              </span>
              <span className={styles.breadcrumbCurrent}>{shortSlugLabel}</span>
            </div>

            {displayUrlLabel ? (
              <span className={styles.breadcrumbHostPill}>
                <span className={styles.liveDot} aria-hidden="true" />
                <span>{displayUrlLabel} · Live Production</span>
              </span>
            ) : (
              <span className={styles.breadcrumbHostPill}>
                <span>Archived Reference Record</span>
              </span>
            )}
          </nav>

          {/* Honest Archive Banner for Slugs Outside Curated Commercial Showcase */}
          {!isPrimaryCommercial && (
            <aside className={styles.archiveNotice} aria-label="Archive classification notice">
              <Info size={18} className={styles.archiveNoticeIcon} aria-hidden="true" />
              <div className={styles.archiveNoticeBody}>
                <p className={styles.archiveNoticeTitle}>
                  Archived Study Record — Excluded From Flagship Commercial Showcase
                </p>
                <p className={styles.archiveNoticeText}>
                  This page preserves an earlier study or prototype entry for route continuity. For
                  verified React and TypeScript commercial work, inspect{' '}
                  <Link href="/projects/growfet" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                    Growfet
                  </Link>
                  ,{' '}
                  <Link href="/projects/rashet-etr" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                    Rashet Etr
                  </Link>
                  , or{' '}
                  <Link href="/projects/growfet-tech" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                    Growtech
                  </Link>
                  .
                </p>
              </div>
            </aside>
          )}

          {/* Variant-Specific Case Study Mastheads */}
          {variant === 'rtl-editorial' ? (
            <header className={styles.mastheadEditorial}>
              <div className={styles.editorialIntro}>
                <span className={styles.eyebrowKicker}>
                  <span className={styles.eyebrowDot} aria-hidden="true" />
                  <span>{eyebrow}</span>
                </span>
                <div className={styles.titleRow}>
                  <h1 className={styles.title}>{displayTitle}</h1>
                  {arabicMark ? (
                    <span lang="ar" dir="rtl" className={styles.arabicBrandTag}>
                      {arabicMark}
                    </span>
                  ) : null}
                </div>
                <p className={styles.lead}>{leadSummary}</p>
                {actionControls}
              </div>
              {primaryVisualStage}
            </header>
          ) : variant === 'interactive-systems' ? (
            <header className={styles.mastheadSystems}>
              <div className={styles.systemsHeaderRow}>
                <div className={styles.mastheadCopy}>
                  <span className={styles.eyebrowKicker}>
                    <span className={styles.eyebrowDot} aria-hidden="true" />
                    <span>{eyebrow}</span>
                  </span>
                  <h1 className={styles.title}>{displayTitle}</h1>
                  <p className={styles.lead}>{leadSummary}</p>
                  {actionControls}
                </div>

                {architectureModules && architectureModules.length > 0 ? (
                  <aside className={styles.systemsQuickPanel} aria-label="Interactive system modules">
                    <span className={styles.panelHeading}>Engineered Frontend Modules</span>
                    <ul className={styles.panelList}>
                      {architectureModules.map((mod) => (
                        <li key={mod.step} className={styles.panelItem}>
                          <span className={styles.panelItemLabel}>
                            {mod.step} · {mod.label}
                          </span>
                          <span className={styles.panelItemDetail}>{mod.detail}</span>
                        </li>
                      ))}
                    </ul>
                  </aside>
                ) : null}
              </div>
              {primaryVisualStage}
            </header>
          ) : (
            <header className={styles.mastheadSplit}>
              <div className={styles.mastheadCopy}>
                <span className={styles.eyebrowKicker}>
                  <span className={styles.eyebrowDot} aria-hidden="true" />
                  <span>{eyebrow}</span>
                </span>
                <div className={styles.titleRow}>
                  <h1 className={styles.title}>{displayTitle}</h1>
                  {arabicMark ? (
                    <span lang="ar" dir="rtl" className={styles.arabicBrandTag}>
                      {arabicMark}
                    </span>
                  ) : null}
                </div>
                <p className={styles.lead}>{leadSummary}</p>
                {variant === 'bilingual-academy' ? (
                  <p className={styles.bilingualMeta}>
                    Bilingual Route Architecture · EN (LTR) &harr; /ar (RTL)
                  </p>
                ) : null}
                {actionControls}
              </div>

              {primaryVisualStage}
            </header>
          )}

          {/* Editorial Two-Column Body + Sticky Technical Spec Rail */}
          <div className={styles.bodyLayout}>
            <div className={styles.proseColumn}>
              {/* 01 Product Context */}
              <section className={styles.proseSection} aria-labelledby="section-context">
                <span className={styles.sectionEyebrow}>01 / Product Context</span>
                <h2 id="section-context" className={styles.sectionTitle}>
                  What the Platform Does &amp; Who It Serves
                </h2>
                <p className={styles.bodyParagraph}>{productContext}</p>
                <p className={styles.audienceNote}>
                  <strong>Primary Audience:</strong> {productAudience}
                </p>
              </section>

              {/* 02 Role & Collaboration Boundaries */}
              <section className={styles.proseSection} aria-labelledby="section-ownership">
                <span className={styles.sectionEyebrow}>02 / Role &amp; Ownership</span>
                <h2 id="section-ownership" className={styles.sectionTitle}>
                  Frontend Implementation vs. Collaboration Scope
                </h2>
                <div className={styles.ownershipGrid}>
                  <article className={styles.ownershipCard}>
                    <h3 className={styles.ownershipTitle}>
                      <Code2 size={16} className={styles.ownershipIcon} aria-hidden="true" />
                      <span>My Front-End Contribution</span>
                    </h3>
                    <p className={styles.ownershipText}>{myContribution}</p>
                  </article>
                  <article className={styles.ownershipCard}>
                    <h3 className={styles.ownershipTitle}>
                      <Users size={16} className={styles.ownershipIcon} aria-hidden="true" />
                      <span>Team &amp; System Boundary</span>
                    </h3>
                    <p className={styles.ownershipText}>{collaborationScope}</p>
                  </article>
                </div>
                {scopeCaveat ? <p className={styles.scopeCaveat}>{scopeCaveat}</p> : null}
              </section>

              {/* 03 Product Architecture Modules (shown on Growfet & Rashet Etr here since Growtech surfaces in hero) */}
              {architectureModules &&
                architectureModules.length > 0 &&
                variant !== 'interactive-systems' && (
                  <section className={styles.proseSection} aria-labelledby="section-architecture">
                    <span className={styles.sectionEyebrow}>03 / System Architecture</span>
                    <h2 id="section-architecture" className={styles.sectionTitle}>
                      {variant === 'rtl-editorial'
                        ? 'Local SQLite WASM & IndexedDB Persistence Pipeline'
                        : 'Key Frontend Modules & Data Boundaries'}
                    </h2>
                    <div className={styles.modulesGrid}>
                      {architectureModules.map((mod) => (
                        <article key={mod.step} className={styles.moduleCard}>
                          <span className={styles.moduleStep}>{mod.step}</span>
                          <h3 className={styles.moduleTitle}>{mod.label}</h3>
                          <p className={styles.moduleDetail}>{mod.detail}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

              {/* 04 Engineering Challenges */}
              {engineeringChallenges.length > 0 && (
                <section className={styles.proseSection} aria-labelledby="section-challenges">
                  <span className={styles.sectionEyebrow}>Engineering Challenges</span>
                  <h2 id="section-challenges" className={styles.sectionTitle}>
                    Problems Addressed in Implementation
                  </h2>
                  <ul className={styles.ledgerList}>
                    {engineeringChallenges.map((item, idx) => (
                      <li key={item.slice(0, 32)} className={styles.ledgerRow}>
                        <span className={styles.ledgerIndex}>{`0${idx + 1}`}</span>
                        <p className={styles.ledgerText}>{item}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* 05 Implementation Decisions */}
              {implementationDecisions.length > 0 && (
                <section className={styles.proseSection} aria-labelledby="section-decisions">
                  <span className={styles.sectionEyebrow}>Implementation Decisions</span>
                  <h2 id="section-decisions" className={styles.sectionTitle}>
                    Architectural Choices &amp; Tradeoffs
                  </h2>
                  <ul className={styles.ledgerList}>
                    {implementationDecisions.map((item, idx) => (
                      <li key={item.slice(0, 32)} className={styles.ledgerRow}>
                        <span className={styles.ledgerIndex}>{`0${idx + 1}`}</span>
                        <p className={styles.ledgerText}>{item}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Additional Screenshots if project has distinct secondary frames */}
              {extraScreenshots.length > 0 && (
                <section className={styles.proseSection} aria-labelledby="section-gallery">
                  <span className={styles.sectionEyebrow}>Visual Evidence</span>
                  <h2 id="section-gallery" className={styles.sectionTitle}>
                    Additional Interface Captures
                  </h2>
                  <div className={styles.galleryGrid}>
                    {extraScreenshots.map((shot) => {
                      const hasShotDims = Boolean(shot.width && shot.height);
                      return (
                        <figure key={shot.src} className={styles.visualStage}>
                          <div
                            className={styles.visualFrame}
                            style={
                              hasShotDims
                                ? { aspectRatio: `${shot.width} / ${shot.height}` }
                                : undefined
                            }
                          >
                            <Image
                              src={shot.src}
                              alt={`${displayTitle} — ${shot.caption || 'Interface capture'}`}
                              width={shot.width ?? 1600}
                              height={shot.height ?? 900}
                              sizes="(max-width: 768px) 100vw, 45vw"
                              className={`${styles.visualImg} ${
                                hasShotDims ? '' : styles.visualImgAdaptive
                              }`.trim()}
                            />
                          </div>
                          <figcaption className={styles.visualCaption}>
                            {shot.caption || `${displayTitle} interface capture`}
                          </figcaption>
                        </figure>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Verified Outcomes (Only rendered for verified primary deliverables) */}
              {verifiedOutcomes.length > 0 && (
                <section className={styles.proseSection} aria-labelledby="section-outcomes">
                  <span className={styles.sectionEyebrow}>Verified Outcomes</span>
                  <h2 id="section-outcomes" className={styles.sectionTitle}>
                    Observable Production &amp; UX Results
                  </h2>
                  <ul className={styles.ledgerList}>
                    {verifiedOutcomes.map((item) => (
                      <li key={item.slice(0, 32)} className={styles.ledgerRow}>
                        <CheckCircle2 size={17} className={styles.ledgerCheck} aria-hidden="true" />
                        <p className={styles.ledgerText}>{item}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* Sticky Technical Sidebar */}
            <aside className={styles.metaRail} aria-label="Technical specifications and links">
              <div className={styles.metaCard}>
                <div className={styles.titleRow}>
                  <ShieldCheck size={16} className={styles.privateCodeIcon} aria-hidden="true" />
                  <span className={styles.metaCardTitle}>Technical Specifications</span>
                </div>
                <ul className={styles.specPairs}>
                  {architectureSpecs.map((spec) => (
                    <li key={spec.label} className={styles.specPair}>
                      <span className={styles.specLabel}>{spec.label}</span>
                      <span className={styles.specValue}>{spec.value}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.metaCard}>
                <div className={styles.titleRow}>
                  <Layers size={16} className={styles.privateCodeIcon} aria-hidden="true" />
                  <span className={styles.metaCardTitle}>Technology Stack</span>
                </div>
                <ul className={styles.techList}>
                  {techStack.map((tech) => (
                    <li key={tech} className={styles.techTag}>
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          {/* Bottom Launch Banner (Primary Production Only) & Next Case Study */}
          <div className={styles.progressionWrap}>
            {isPrimaryCommercial && verifiedLiveUrl ? (
              <div className={styles.launchBanner}>
                <div className={styles.launchInfo}>
                  <h2 className={styles.launchTitle}>Inspect {displayTitle} Live</h2>
                  <p className={styles.launchDesc}>
                    Explore the live production deployment at{' '}
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                      {displayUrlLabel}
                    </span>{' '}
                    to review the responsive layouts and frontend flows directly in your browser.
                  </p>
                </div>
                <a
                  href={verifiedLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={getButtonClassName('primary')}
                >
                  <span>Visit Live Site</span>
                  <ExternalLink size={15} className={styles.btnIcon} aria-hidden="true" />
                </a>
              </div>
            ) : null}

            <Link href={`/projects/${nextCaseStudy.slug}`} className={styles.nextCard}>
              <div>
                <span className={styles.nextEyebrow}>
                  {isPrimaryCommercial ? 'Next Flagship Case Study' : 'Explore Flagship Case Study'}
                </span>
                <p className={styles.nextTitle}>{nextCaseStudy.title}</p>
                <p className={styles.nextSubtitle}>{nextCaseStudy.subtitle}</p>
              </div>
              <span className={styles.nextArrowWrap}>
                <span>Read Case Study</span>
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
