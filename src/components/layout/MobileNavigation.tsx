'use client';

import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { 
  Sun, 
  Moon, 
  Command, 
  X, 
  ArrowUpRight, 
  Check, 
  Copy, 
  GitBranch, 
  Mail,
  ArrowRight
} from 'lucide-react';
import BrandMark from '@/components/ui/BrandMark';
import styles from './MobileNavigation.module.css';

interface NavItem {
  id: string;
  label: string;
}

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: (options?: { restoreFocus?: boolean }) => void;
  activeSection: string;
  onSelectSection: (id: string) => void;
  navItems: NavItem[];
}

const LinkedinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function MobileNavigation({
  isOpen,
  onClose,
  activeSection,
  onSelectSection,
  navItems,
}: MobileNavigationProps) {
  const { theme, toggleTheme, requestCommandPaletteFromMobileNav } = useApp();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  const email = 'himaamer937@gmail.com';

  const handleDismiss = () => {
    onCloseRef.current({ restoreFocus: true });
  };

  const handleOpenCommandPalette = () => {
    requestCommandPaletteFromMobileNav();
  };

  // Prevent background scroll safely, focus close button, trap Tab, and handle Escape
  useLayoutEffect(() => {
    if (!isOpen) return;

    const activeLocks = Number(document.body.dataset.modalScrollLocks || '0');
    if (activeLocks === 0) {
      document.body.dataset.prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    document.body.dataset.modalScrollLocks = String(activeLocks + 1);

    closeBtnRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current({ restoreFocus: true });
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!modalRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      const currentLocks = Number(document.body.dataset.modalScrollLocks || '1');
      const nextLocks = Math.max(0, currentLocks - 1);
      if (nextLocks === 0) {
        document.body.style.overflow = document.body.dataset.prevOverflow ?? '';
        delete document.body.dataset.prevOverflow;
        delete document.body.dataset.modalScrollLocks;
      } else {
        document.body.dataset.modalScrollLocks = String(nextLocks);
      }
    };
  }, [isOpen]);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopiedEmail(false);
      }, 2200);
    } else {
      window.location.href = `mailto:${email}`;
    }
  };

  const handleNavItemClick = (id: string) => {
    onSelectSection(id);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={modalRef}
      className={styles.drawerOverlay}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation Menu"
    >
      {/* Subtle Ambient Background Mesh */}
      <div className={styles.ambientGlow} aria-hidden="true" />
      <div className={styles.ambientGlowBottom} aria-hidden="true" />
      <div className="bg-grid" style={{ opacity: 0.15 }} aria-hidden="true" />

      <div className={styles.container}>
        {/* Header Bar */}
        <header className={styles.drawerHeader}>
          <button
            type="button"
            className={styles.logo}
            onClick={() => handleNavItemClick('home')}
            title="Go to home"
            aria-label="Ebrahim Amer — Go to top"
          >
            <BrandMark size={22} className={styles.logoIcon} />
            <span className={styles.logoText}>EBRAHIM AMER</span>
          </button>

          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.actionBtn}
              onClick={handleOpenCommandPalette}
              title="Open Command Palette"
              aria-label="Open Command Palette"
            >
              <Command size={13} aria-hidden="true" />
              <span>K</span>
            </button>

            <button
              type="button"
              className={styles.actionBtn}
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              className={styles.closeBtn}
              onClick={handleDismiss}
              aria-label="Close navigation menu"
              title="Close Menu"
            >
              <X size={15} aria-hidden="true" />
              <span>CLOSE</span>
            </button>
          </div>
        </header>

        {/* Editorial Main Navigation Body */}
        <div className={styles.drawerBody}>
          <nav aria-label="Mobile sections">
            <ul className={styles.navList}>
              {navItems.map((item, idx) => {
                const numStr = String(idx + 1).padStart(2, '0');
                const isActive = activeSection === item.id;

                return (
                  <li
                    key={item.id}
                    className={`${styles.navItem} ${isActive ? styles.activeItem : ''}`}
                  >
                    <button
                      type="button"
                      className={styles.navLink}
                      onClick={() => handleNavItemClick(item.id)}
                      aria-current={isActive ? 'location' : undefined}
                    >
                      <span className={styles.navNumber}>{numStr}</span>
                      <span className={styles.navLabel}>{item.label}</span>
                      {isActive && (
                        <span className={styles.activeIndicator} aria-hidden="true">
                          <ArrowUpRight size={16} aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Brand & Personal Metadata Section */}
          <div className={styles.metaSection}>
            <div className={styles.availabilityBadge}>
              <span className={styles.statusDot} aria-hidden="true" />
              <span>AVAILABLE FOR NEW PROJECTS</span>
            </div>

            <div className={styles.brandDetails}>
              <span className={styles.brandRole}>Front-End Engineer</span>
              <span className={styles.brandLocation}>
                Computer Science @ Mansoura University • Mansoura, Egypt
              </span>
            </div>
          </div>
        </div>

        {/* Footer Contact & Social Actions */}
        <footer className={styles.drawerFooter}>
          <div className={styles.contactActions}>
            <button
              type="button"
              className={styles.primaryCta}
              onClick={() => handleNavItemClick('contact')}
            >
              <span>Let&apos;s Work Together</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>

            <button
              type="button"
              className={styles.copyEmailBtn}
              onClick={handleCopyEmail}
              title="Copy email address to clipboard"
            >
              {copiedEmail ? (
                <Check size={14} style={{ color: '#10b981' }} aria-hidden="true" />
              ) : (
                <Copy size={14} aria-hidden="true" />
              )}
              <span>{copiedEmail ? 'Email Copied ✓' : 'Copy Email'}</span>
            </button>
            <span className="sr-only" aria-live="polite">
              {copiedEmail ? `Copied ${email} to clipboard` : ''}
            </span>
          </div>

          <div className={styles.socialRow}>
            <a
              href="https://github.com/EbrahimAmer207"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              <GitBranch size={14} aria-hidden="true" />
              <span>GitHub</span>
            </a>

            <a
              href="https://www.linkedin.com/in/ebrahim-amer0/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              <LinkedinIcon />
              <span>LinkedIn</span>
            </a>

            <a
              href={`mailto:${email}`}
              className={styles.socialLink}
            >
              <Mail size={14} aria-hidden="true" />
              <span>Mail</span>
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
