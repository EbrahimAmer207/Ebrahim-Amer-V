import React from 'react';
import Image from 'next/image';
import { ArrowRight, Download, Mail } from 'lucide-react';
import BrandMark from '@/components/ui/BrandMark';
import { getButtonClassName } from '@/components/ui/Button';
import { resolveOptimizedAssetUrl } from '@/lib/cms/imageAssets';
import { resolveSectionTarget } from '@/lib/navigation/sectionScroll';
import { SectionScrollButton } from '@/components/navigation/SectionTriggers';
import type { ProjectRecord } from '@/lib/supabase/types';
import HeroChoreography from './HeroChoreography';
import HeroStageTilt from './HeroStageTilt';
import styles from './Hero.module.css';

function renderHeroCta(
  link: string | undefined,
  fallbackId: string,
  className: string,
  children: React.ReactNode
) {
  const target = resolveSectionTarget(link, fallbackId);
  if (target.isSection) {
    return (
      <SectionScrollButton targetId={target.id} className={className}>
        {children}
      </SectionScrollButton>
    );
  }
  return (
    <a href={target.href} className={className}>
      {children}
    </a>
  );
}

export interface HeroProps {
  content?: {
    badge_text?: string;
    title_line_1?: string;
    title_line_2?: string;
    title_line_3?: string;
    description?: string;
    primary_cta_label?: string;
    primary_cta_link?: string;
    secondary_cta_label?: string;
    secondary_cta_link?: string;
    cv_download_url?: string;
    cv_download_filename?: string;
    profile_image_url?: string;
    proof_metrics?: { value: string; label: string }[];
  };
  projects?: ProjectRecord[];
}

export default function Hero({ content, projects }: HeroProps = {}) {
  const projectCount = projects && projects.length > 0 ? `${projects.length}+` : '10+';
  const defaultProofItems = [
    { value: projectCount, label: 'Projects Built' },
    { value: '4+', label: 'Production Platforms' },
    { value: '2026', label: 'CS Graduation' },
  ];

  const rawProofItems =
    content?.proof_metrics && content.proof_metrics.length > 0
      ? content.proof_metrics
      : defaultProofItems;

  const proofItems = rawProofItems.map((item) =>
    item.label.toLowerCase().includes('project') && projects && projects.length >= 10
      ? { ...item, value: projectCount }
      : item
  );

  const line1Text = content?.title_line_1 || 'Building Digital';
  const line2Text = content?.title_line_2 || 'Experiences That';
  const line3Text = content?.title_line_3 || 'Feel Effortless.';
  const fullHeadline = `${line1Text} ${line2Text} ${line3Text}`;

  const cvHref =
    content?.cv_download_url === '/Files/Ebrahim_Amer_CV.pdf'
      ? '/Files/EBRAHIM_ABDELMONEM_CV.pdf'
      : content?.cv_download_url || '/Files/EBRAHIM_ABDELMONEM_CV.pdf';

  const profileSrc = resolveOptimizedAssetUrl(content?.profile_image_url, '/Img/profile.webp');

  return (
    <HeroChoreography id="home" className={styles.hero}>
      {/* Stage 1 — Background Awakening Layers */}
      <div className={styles.gridBackdrop} data-hero-grid data-hero-animate aria-hidden="true" />
      <div className={styles.blueAtmosphere} data-hero-aura data-hero-animate aria-hidden="true" />
      <div className={styles.surfaceHighlight} aria-hidden="true" />
      <div className={styles.ambientRuleTop} data-hero-rule data-hero-animate aria-hidden="true" />

      <div className={`container ${styles.inner}`}>
        {/* ── PRIMARY COLUMN: Dynamic Typography & Value Proposition ── */}
        <div className={styles.left}>
          <div className={styles.eyebrowRow} data-hero-eyebrow data-hero-animate>
            <span className={styles.identityTag}>
              <BrandMark size={16} />
              <span>Ebrahim Amer · Front-End Developer</span>
            </span>
            <span className={`pulse-badge ${styles.badge}`}>
              <span className="pulse-dot" aria-hidden="true" />
              <span>{content?.badge_text || 'Available for junior roles & internships'}</span>
            </span>
          </div>

          <h1 className={styles.title}>
            <span className={styles.srOnly}>{fullHeadline}</span>
            <span className={`${styles.titleLineOuter} ${styles.titleLine1}`} aria-hidden="true">
              <span className={styles.titleLineText} data-hero-line="1" data-hero-animate>
                {line1Text}
              </span>
            </span>

            <span className={`${styles.titleLineOuter} ${styles.titleLine2}`} aria-hidden="true">
              <span className={styles.titleLineText} data-hero-line="2" data-hero-animate>
                {line2Text}
              </span>
            </span>

            <span className={`${styles.titleLineOuter} ${styles.titleLine3}`} aria-hidden="true">
              <span className={styles.accentLineWrap}>
                <span
                  className={`${styles.titleLineText} ${styles.accent}`}
                  data-hero-line="3"
                  data-hero-animate
                >
                  {line3Text}
                </span>
                <svg
                  className={styles.accentUnderlineSvg}
                  viewBox="0 0 320 14"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    data-hero-underline
                    d="M2 10.5C72 3.8 188 2.6 318 8.4"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </h1>

          <p className={styles.description} data-hero-desc data-hero-animate>
            {content?.description ||
              'Front-End Developer specializing in React.js, Next.js, and TypeScript—engineering modular UI systems, bilingual RTL/LTR architectures, and fast production web platforms.'}
          </p>

          <div className={styles.actions} data-hero-actions data-hero-animate>
            {renderHeroCta(
              content?.primary_cta_link,
              'projects',
              getButtonClassName('primary', styles.primaryAction),
              <>
                <span>{content?.primary_cta_label || 'View Selected Work'}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </>
            )}
            {renderHeroCta(
              content?.secondary_cta_link,
              'contact',
              getButtonClassName('secondary', styles.secondaryAction),
              <>
                <span>{content?.secondary_cta_label || "Let's Connect"}</span>
                <Mail size={15} aria-hidden="true" />
              </>
            )}
            <a
              href={cvHref}
              download={content?.cv_download_filename || 'EBRAHIM_ABDELMONEM_CV.pdf'}
              className={getButtonClassName('minimal', `${styles.cvLink} ${styles.secondaryAction}`)}
            >
              <Download size={15} aria-hidden="true" />
              <span>Download CV</span>
            </a>
          </div>

          <dl className={styles.proofs}>
            {proofItems.map((item, idx) => (
              <div key={item.label} className={styles.proofCard} data-hero-proof data-hero-animate>
                <div className={styles.proofMeta} aria-hidden="true">
                  <span className={styles.proofIndex}>{String(idx + 1).padStart(2, '0')}</span>
                  <span className={styles.proofAccentTick} />
                </div>
                <dd className={styles.proofVal} data-hero-proof-val={item.value}>
                  {item.value}
                </dd>
                <dt className={styles.proofLabel}>{item.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        {/* ── SECONDARY COLUMN: Interactive Portrait Stage ── */}
        <div className={styles.visualColumn}>
          <HeroStageTilt className={styles.perspectiveStage}>
            <div className={styles.rigAssembly}>
              {/* Layer -1: Receding Wireframe System Plane (Z:-26px) */}
              <div
                className={styles.recedingPlate}
                data-hero-receding
                data-hero-animate
                aria-hidden="true"
              />

              {/* Layer 0: Framed Editorial Portrait Stage */}
              <figure className={styles.photoCard}>
                {/* Custom SVG Architectural Corner Frame */}
                <svg
                  className={styles.frameSvg}
                  viewBox="0 0 400 460"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    data-hero-svg-stroke
                    d="M2 34V14C2 7.37258 7.37258 2 14 2H46"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    data-hero-svg-stroke
                    d="M354 2H386C392.627 2 398 7.37258 398 14V34"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    data-hero-svg-stroke
                    d="M398 426V446C398 452.627 392.627 458 386 458H354"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    data-hero-svg-stroke
                    d="M46 458H14C7.37258 458 2 452.627 2 446V426"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>

                <div className={styles.photoFrame} data-hero-portrait-mask>
                  <Image
                    src={profileSrc}
                    alt="Ebrahim Amer — Front-End Developer"
                    fill
                    preload
                    fetchPriority="high"
                    sizes="(max-width: 640px) 270px, (max-width: 960px) 320px, 370px"
                    className={styles.photo}
                    data-hero-portrait-img
                    style={{ objectFit: 'cover', objectPosition: '50% 18%' }}
                  />
                  <div className={styles.photoSheenSweep} data-hero-sheen aria-hidden="true" />
                  <div className={styles.specularSheen} aria-hidden="true" />
                  <div className={styles.photoScrim} aria-hidden="true" />
                  <div className={styles.photoOverlayTags} aria-hidden="true">
                    <span>MANSOURA, EG</span>
                    <span>REACT · NEXT.JS · TS</span>
                  </div>
                </div>

                <figcaption className={styles.photoMeta} data-hero-photo-meta data-hero-animate>
                  <span className={styles.statusItem}>
                    <span className="pulse-dot" aria-hidden="true" />
                    <span>Open to Work</span>
                  </span>
                  <span className={styles.stackTag}>Front-End Specialist</span>
                </figcaption>
              </figure>
            </div>
          </HeroStageTilt>
        </div>
      </div>
    </HeroChoreography>
  );
}
