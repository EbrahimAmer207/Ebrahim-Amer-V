import React from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import BrandMark from '@/components/ui/BrandMark';
import {
  CvDownloadIcon,
  GitHubIcon,
  LinkedInIcon,
  MailDirectIcon,
} from '@/components/ui/BrandIcons';
import { SectionNavTrigger } from '@/components/navigation/SectionTriggers';
import { isSafePublicUrl } from '@/lib/security/validation';
import { SiteSettingsRecord } from '@/lib/supabase/types';
import BackToTopButton from './BackToTopButton';
import styles from './Footer.module.css';

const EXPLORE_ITEMS = [
  { id: 'projects', label: 'Selected Work' },
  { id: 'approach', label: 'Engineering Approach' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Technical Expertise' },
  { id: 'contact', label: 'Contact' },
] as const;

export default function Footer({ settings }: { settings?: SiteSettingsRecord } = {}) {
  const githubUrl =
    settings?.github_url && isSafePublicUrl(settings.github_url, false)
      ? settings.github_url
      : 'https://github.com/EbrahimAmer207';
  const linkedinUrl =
    settings?.linkedin_url && isSafePublicUrl(settings.linkedin_url, false)
      ? settings.linkedin_url
      : 'https://www.linkedin.com/in/ebrahim-amer0/';
  const email = settings?.email?.trim() || 'himaamer937@gmail.com';
  const location = settings?.location?.trim() || 'Mansoura, Egypt';

  return (
    <footer className={styles.footer}>
      <div className={styles.topAccentRule} aria-hidden="true" />
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Column 1: Brand Identity, Status & Quick CV */}
          <div className={styles.brandCol}>
            <div className={styles.brandLockup}>
              <BrandMark size={22} />
              <div className={styles.brandTextWrap}>
                <span className={styles.logo}>EBRAHIM AMER</span>
                <span className={styles.roleTag}>Front-End Developer · React · Next.js · TypeScript</span>
              </div>
            </div>

            <p className={styles.tagline}>
              Architecting modular React &amp; Next.js applications, bilingual RTL/LTR systems,
              and high-craft design token interfaces built for production speed.
            </p>

            <div className={styles.metaRow}>
              <span className={styles.statusChip}>
                <span className="pulse-dot" aria-hidden="true" />
                <span>Open to Opportunities</span>
              </span>
              <span className={styles.locationChip}>
                <MapPin size={13} aria-hidden="true" />
                <span>{location}</span>
              </span>
            </div>

            <a
              href="/Files/EBRAHIM_ABDELMONEM_CV.pdf"
              download="EBRAHIM_ABDELMONEM_CV.pdf"
              className={styles.cvButton}
            >
              <CvDownloadIcon size={15} />
              <span>Download Resume (CV 2026)</span>
              <ArrowUpRight size={14} className={styles.linkArrow} aria-hidden="true" />
            </a>
          </div>

          {/* Column 2: Clean Hash-Free Section Navigation */}
          <nav aria-label="Footer section navigation" className={styles.navCol}>
            <span className={styles.colHeading}>01 / EXPLORE</span>
            <ul className={styles.navList}>
              {EXPLORE_ITEMS.map((item) => (
                <li key={item.id}>
                  <SectionNavTrigger targetId={item.id} className={styles.navTrigger}>
                    <span>{item.label}</span>
                    <ArrowUpRight size={13} className={styles.navArrow} aria-hidden="true" />
                  </SectionNavTrigger>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Direct Social & Communication Channels */}
          <div className={styles.connectCol}>
            <span className={styles.colHeading}>02 / DIRECT CHANNELS</span>
            <div className={styles.channelList}>
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.channelCard}
              >
                <span className={styles.iconWell}>
                  <GitHubIcon size={17} />
                </span>
                <span className={styles.channelMeta}>
                  <span className={styles.channelTitle}>GitHub</span>
                  <span className={styles.channelHandle}>github.com/EbrahimAmer207</span>
                </span>
                <ArrowUpRight size={15} className={styles.linkArrow} aria-hidden="true" />
              </a>

              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.channelCard}
              >
                <span className={styles.iconWell}>
                  <LinkedInIcon size={17} />
                </span>
                <span className={styles.channelMeta}>
                  <span className={styles.channelTitle}>LinkedIn</span>
                  <span className={styles.channelHandle}>in/ebrahim-amer0</span>
                </span>
                <ArrowUpRight size={15} className={styles.linkArrow} aria-hidden="true" />
              </a>

              <a href={`mailto:${email}`} className={styles.channelCard}>
                <span className={styles.iconWell}>
                  <MailDirectIcon size={17} />
                </span>
                <span className={styles.channelMeta}>
                  <span className={styles.channelTitle}>Email</span>
                  <span className={styles.channelHandle}>{email}</span>
                </span>
                <ArrowUpRight size={15} className={styles.linkArrow} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Elevated Back to Top Control */}
        <div className={styles.bottom}>
          <div className={styles.copy}>
            <span>© 2026 Ebrahim Abdelmonem Amer</span>
            <span className={styles.divider} aria-hidden="true">•</span>
            <span>Designed &amp; Engineered from scratch</span>
          </div>

          <BackToTopButton className={styles.scrollBtn} />
        </div>
      </div>
    </footer>
  );
}
