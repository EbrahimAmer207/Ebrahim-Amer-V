'use client';

import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useApp, resolveSafeFocusTarget } from '@/context/AppContext';
import { queueSectionScroll, scrollToSectionCleanly as scrollClean } from '@/lib/navigation/sectionScroll';
import { Search, Compass, Terminal, FileText, Mail, GitBranch, Sun, Moon, ArrowRight } from 'lucide-react';
import styles from './CommandPalette.module.css';

// Inline LinkedIn icon
const LinkedinIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

interface CommandItem {
  id: string;
  title: string;
  category: 'Navigation' | 'Case Studies' | 'Actions' | 'Socials';
  icon: React.ReactNode;
  action: () => void;
}

export function getNextCommandIndex(
  currentIndex: number,
  key: 'ArrowDown' | 'ArrowUp',
  totalCount: number
): number {
  if (totalCount <= 0) return 0;
  const safeCurrent = Number.isInteger(currentIndex) && currentIndex >= 0 && currentIndex < totalCount
    ? currentIndex
    : 0;
  return key === 'ArrowDown'
    ? (safeCurrent + 1) % totalCount
    : (safeCurrent - 1 + totalCount) % totalCount;
}

export default function CommandPalette() {
  const {
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    toggleTheme,
    theme,
    acknowledgeCommandPaletteLock,
    handoffReturnFocusRef,
  } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDialogReady, setIsDialogReady] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  // Lock background scroll atomically before rendering dialog, acknowledge drawer handoff, and restore focus on close
  useLayoutEffect(() => {
    if (isCommandPaletteOpen) {
      if (!wasOpenRef.current) {
        const handoffTarget = handoffReturnFocusRef.current;
        previousFocusRef.current =
          handoffTarget ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
        wasOpenRef.current = true;
      }

      const activeLocks = Number(document.body.dataset.modalScrollLocks || '0');
      if (activeLocks === 0) {
        document.body.dataset.prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      }
      document.body.dataset.modalScrollLocks = String(activeLocks + 1);

      acknowledgeCommandPaletteLock();
      setIsDialogReady(true);

      return () => {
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
    }

    setIsDialogReady(false);
    setSearch('');
    setSelectedIndex(0);
    handoffReturnFocusRef.current = null;

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const triggerEl = previousFocusRef.current;
      previousFocusRef.current = null;
      resolveSafeFocusTarget(triggerEl)?.focus({ preventScroll: true });
    }
  }, [isCommandPaletteOpen, acknowledgeCommandPaletteLock, handoffReturnFocusRef]);

  useLayoutEffect(() => {
    if (isCommandPaletteOpen && isDialogReady) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [isCommandPaletteOpen, isDialogReady]);

  const scrollToSection = (id: string) => {
    setIsCommandPaletteOpen(false);
    if (pathname !== '/') {
      queueSectionScroll(id);
      router.push('/');
      return;
    }
    scrollClean(id);
  };

  const openCaseStudy = (slug: string) => {
    setIsCommandPaletteOpen(false);
    router.push(`/projects/${slug}`);
  };

  const openLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    setIsCommandPaletteOpen(false);
  };

  const commands: CommandItem[] = [
    {
      id: 'nav-home',
      title: 'Jump to Home',
      category: 'Navigation',
      icon: <Compass size={18} />,
      action: () => scrollToSection('home'),
    },
    {
      id: 'nav-projects',
      title: 'Jump to Selected Work',
      category: 'Navigation',
      icon: <Compass size={18} />,
      action: () => scrollToSection('projects'),
    },
    {
      id: 'nav-approach',
      title: 'Jump to Engineering Approach',
      category: 'Navigation',
      icon: <Compass size={18} />,
      action: () => scrollToSection('approach'),
    },
    {
      id: 'nav-experience',
      title: 'Jump to Experience & Background',
      category: 'Navigation',
      icon: <Compass size={18} />,
      action: () => scrollToSection('experience'),
    },
    {
      id: 'nav-skills',
      title: 'Jump to Technical Expertise',
      category: 'Navigation',
      icon: <Compass size={18} />,
      action: () => scrollToSection('skills'),
    },
    {
      id: 'nav-contact',
      title: 'Jump to Contact Section',
      category: 'Navigation',
      icon: <Compass size={18} />,
      action: () => scrollToSection('contact'),
    },
    {
      id: 'case-growfet',
      title: 'Case Study: Growfet — EdTech Academy',
      category: 'Case Studies',
      icon: <FileText size={18} />,
      action: () => openCaseStudy('growfet'),
    },
    {
      id: 'case-rashet',
      title: 'Case Study: Rashet Etr — Fragrance Storefront',
      category: 'Case Studies',
      icon: <FileText size={18} />,
      action: () => openCaseStudy('rashet-etr'),
    },
    {
      id: 'case-growtech',
      title: 'Case Study: Growtech — Digital Services',
      category: 'Case Studies',
      icon: <FileText size={18} />,
      action: () => openCaseStudy('growfet-tech'),
    },
    {
      id: 'case-ramz',
      title: 'Case Study: Ramz Elshrq — Veterinary & Equestrian',
      category: 'Case Studies',
      icon: <FileText size={18} />,
      action: () => openCaseStudy('ramz-elshrq'),
    },
    {
      id: 'launch-growfet',
      title: 'Open Growfet — EdTech Academy (Live Platform)',
      category: 'Actions',
      icon: <ArrowRight size={18} />,
      action: () => openLink('https://www.growfet.com/'),
    },
    {
      id: 'launch-rashet',
      title: 'Open Rashet Etr — Luxury Fragrance Store (Live Platform)',
      category: 'Actions',
      icon: <ArrowRight size={18} />,
      action: () => openLink('https://rashet-etr.growfet.com/'),
    },
    {
      id: 'launch-growtech',
      title: 'Open Growtech — Digital Services (Live Platform)',
      category: 'Actions',
      icon: <ArrowRight size={18} />,
      action: () => openLink('https://tech.growfet.com/'),
    },
    {
      id: 'launch-ramz',
      title: 'Open Ramz Elshrq — Veterinary & Equestrian (Live Platform)',
      category: 'Actions',
      icon: <ArrowRight size={18} />,
      action: () => openLink('https://ramz-ebrahim.growfet.com/'),
    },
    {
      id: 'action-theme',
      title: `Toggle Theme (Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode)`,
      category: 'Actions',
      icon: theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />,
      action: () => {
        toggleTheme();
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'action-cv',
      title: 'Download Curriculum Vitae (CV)',
      category: 'Actions',
      icon: <FileText size={18} />,
      action: () => openLink('/Files/EBRAHIM_ABDELMONEM_CV.pdf'),
    },
    {
      id: 'action-email',
      title: 'Send Email (Direct Contact)',
      category: 'Actions',
      icon: <Mail size={18} />,
      action: () => {
        window.location.assign('mailto:himaamer937@gmail.com');
        setIsCommandPaletteOpen(false);
      },
    },
    {
      id: 'social-github',
      title: 'View GitHub Repositories',
      category: 'Socials',
      icon: <GitBranch size={18} />,
      action: () => openLink('https://github.com/EbrahimAmer207'),
    },
    {
      id: 'social-linkedin',
      title: 'Connect on LinkedIn',
      category: 'Socials',
      icon: <LinkedinIcon />,
      action: () => openLink('https://www.linkedin.com/in/ebrahim-amer0/'),
    },
  ];

  // Filtering
  const filteredCommands = commands.filter((cmd) =>
    cmd.title.toLowerCase().includes(search.toLowerCase()) ||
    cmd.category.toLowerCase().includes(search.toLowerCase())
  );

  const keyboardStateRef = useRef({ selectedIndex, filteredCommands });
  useLayoutEffect(() => {
    keyboardStateRef.current = { selectedIndex, filteredCommands };
  }, [selectedIndex, filteredCommands]);

  // Keyboard navigation & focus trapping inside Command Palette (registered once per active session)
  useEffect(() => {
    if (!isCommandPaletteOpen || !isDialogReady) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        const container = dialogRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        if (!container.contains(document.activeElement)) {
          focusables[0]?.focus({ preventScroll: true });
          return;
        }
        const currentIndex = focusables.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey) {
          const prevIndex = currentIndex <= 0 ? focusables.length - 1 : currentIndex - 1;
          focusables[prevIndex]?.focus({ preventScroll: true });
        } else {
          const nextIndex =
            currentIndex === -1 || currentIndex >= focusables.length - 1 ? 0 : currentIndex + 1;
          focusables[nextIndex]?.focus({ preventScroll: true });
        }
        return;
      }

      const { selectedIndex: currentSelected, filteredCommands: currentCommands } =
        keyboardStateRef.current;
      if (currentCommands.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => getNextCommandIndex(prev, 'ArrowDown', currentCommands.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => getNextCommandIndex(prev, 'ArrowUp', currentCommands.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (currentCommands[currentSelected]) {
          currentCommands[currentSelected].action();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, isDialogReady]);

  // Keep active element in view
  useEffect(() => {
    const activeEl = listRef.current?.querySelector(`.${styles.selected}`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!isCommandPaletteOpen || !isDialogReady) {
    return null;
  }

  return (
    <div className={styles.overlay}>
      <div
        className={styles.backdrop}
        onClick={() => setIsCommandPaletteOpen(false)}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
        className={styles.palette}
      >
        <div className={styles.searchWrap}>
          <Search className={styles.searchIcon} size={20} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            aria-label="Search commands"
            aria-controls="cmd-palette-listbox"
            aria-activedescendant={
              filteredCommands[selectedIndex]
                ? `cmd-option-${filteredCommands[selectedIndex].id}`
                : undefined
            }
            placeholder="Type a command or search..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            className={styles.input}
          />
          <span className={styles.esc} aria-hidden="true">ESC</span>
        </div>

        <div ref={listRef} id="cmd-palette-listbox" role="listbox" aria-label="Available commands" className={styles.list}>
          {filteredCommands.length > 0 ? (
            // Group by category
            ['Navigation', 'Case Studies', 'Actions', 'Socials'].map((cat) => {
              const items = filteredCommands.filter((c) => c.category === cat);
              if (items.length === 0) return null;
              const groupId = `cmd-group-${cat.toLowerCase().replace(/\s+/g, '-')}`;

              return (
                <div key={cat} role="group" aria-labelledby={groupId} className={styles.group}>
                  <div id={groupId} className={styles.groupTitle}>{cat}</div>
                  {items.map((cmd) => {
                    const globalIndex = filteredCommands.indexOf(cmd);
                    const isSelected = globalIndex === selectedIndex;

                    return (
                      <button
                        type="button"
                        id={`cmd-option-${cmd.id}`}
                        role="option"
                        aria-selected={isSelected}
                        key={cmd.id}
                        className={`${styles.item} ${isSelected ? styles.selected : ''}`}
                        style={{ width: '100%', textAlign: 'left' }}
                        onClick={cmd.action}
                        onMouseEnter={() => setSelectedIndex(globalIndex)}
                      >
                        <div className={styles.itemLeft}>
                          <span className={styles.itemIcon} aria-hidden="true">{cmd.icon}</span>
                          <span className={styles.itemTitle}>{cmd.title}</span>
                        </div>
                        {isSelected && (
                          <span className={styles.itemArrow} aria-hidden="true">
                            <ArrowRight size={14} aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })
          ) : (
            <div className={styles.noResults}>
              <Terminal size={24} aria-hidden="true" style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
              <p>No results found for &ldquo;{search}&rdquo;</p>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <span>Use <kbd>↑</kbd> <kbd>↓</kbd> to navigate</span>
          <span><kbd>Enter</kbd> to select</span>
        </div>
      </div>
    </div>
  );
}
