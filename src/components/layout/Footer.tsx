import React from 'react';
import { GitBranch, Mail } from 'lucide-react';
import { SiteSettingsRecord } from '@/lib/supabase/types';
import BackToTopButton from './BackToTopButton';
import styles from './Footer.module.css';

// Inline LinkedIn SVG since lucide-react v1.x has no brand icons
const LinkedinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function Footer({ settings }: { settings?: SiteSettingsRecord } = {}) {
  const githubUrl = settings?.github_url || 'https://github.com/EbrahimAmer207';
  const linkedinUrl = settings?.linkedin_url || 'https://www.linkedin.com/in/ebrahim-amer0/';
  const email = settings?.email || 'himaamer937@gmail.com';

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          <div className={styles.info}>
            <span className={styles.logo}>EBRAHIM AMER</span>
            <p className={styles.tagline}>
              Front-End Engineer specializing in React, Next.js, and premium design implementations.
            </p>
          </div>

          <div className={styles.linksBlock}>
            <span className={styles.label}>Connect</span>
            <div className={styles.socials}>
              <a href={githubUrl} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <GitBranch size={16} aria-hidden="true" /> <span>GitHub</span>
              </a>
              <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                <LinkedinIcon /> <span>LinkedIn</span>
              </a>
              <a href={`mailto:${email}`} className={styles.socialLink}>
                <Mail size={16} aria-hidden="true" /> <span>Email</span>
              </a>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <div className={styles.copy}>
            <span>© 2026 Ebrahim Amer. All rights reserved.</span>
            <span className={styles.divider}>•</span>
            <span>Designed & Engineered from scratch.</span>
          </div>

          <BackToTopButton className={styles.scrollBtn} />
        </div>
      </div>
    </footer>
  );
}
