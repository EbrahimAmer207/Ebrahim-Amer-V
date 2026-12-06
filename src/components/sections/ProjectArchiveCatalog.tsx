'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import gsap from 'gsap';
import { ArrowUpRight, ExternalLink, GitBranch, Layers } from 'lucide-react';
import type { ArchiveCatalogItem, ArchiveTrackKey } from '@/lib/cms/curation';
import styles from './ProjectShowcase.module.css';

interface ProjectArchiveCatalogProps {
  items: ArchiveCatalogItem[];
  totalPortfolioCount: number;
}

type FilterKey = 'all' | ArchiveTrackKey;

interface FilterTabConfig {
  key: FilterKey;
  label: string;
}

const FILTER_TABS: FilterTabConfig[] = [
  { key: 'all', label: 'All Archive Studies' },
  { key: 'storefront', label: 'Storefront & Listing UI' },
  { key: 'systems', label: 'Dashboards, APIs & v4 CMS' },
];

export default function ProjectArchiveCatalog({
  items,
  totalPortfolioCount,
}: ProjectArchiveCatalogProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const hasInteractedRef = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  const visibleItems =
    activeFilter === 'all' ? items : items.filter((item) => item.track === activeFilter);

  const countFor = (key: FilterKey) =>
    key === 'all' ? items.length : items.filter((item) => item.track === key).length;

  useEffect(() => {
    if (!hasInteractedRef.current) return;
    const grid = gridRef.current;
    if (!grid || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll('article');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 14, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, grid);

    return () => ctx.revert();
  }, [activeFilter]);

  const selectFilter = (key: FilterKey) => {
    hasInteractedRef.current = true;
    setActiveFilter(key);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex = currentIndex;
    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % FILTER_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + FILTER_TABS.length) % FILTER_TABS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = FILTER_TABS.length - 1;
    } else {
      return;
    }

    e.preventDefault();
    const nextTab = FILTER_TABS[nextIndex];
    selectFilter(nextTab.key);
    const nextButton = document.getElementById(`${baseId}-tab-${nextTab.key}`);
    nextButton?.focus();
  };

  if (items.length === 0) return null;

  return (
    <div id="project-archive" className={styles.archiveSection}>
      <div className={styles.archiveTopBar}>
        <div className={styles.archiveHeadingGroup}>
          <div className={styles.archiveEyebrowRow}>
            <span className={styles.archiveBadge}>
              <Layers size={13} aria-hidden="true" />
              <span>COMPLETE CATALOG · 01–0{totalPortfolioCount}</span>
            </span>
            <span className={styles.archiveCountMeta}>
              Showing {visibleItems.length} of {items.length} study records ({totalPortfolioCount}{' '}
              total portfolio entries)
            </span>
          </div>

          <h3 className={styles.archiveHeading}>Engineering Studies &amp; Historical Builds</h3>
          <p className={styles.archiveLead}>
            Earlier React, API-integration, dashboard CRUD, and v4 portfolio builds preserved as
            transparent archive entries—separated cleanly from current commercial production work.
          </p>
        </div>

        <div
          className={styles.archiveTabs}
          role="tablist"
          aria-label="Filter archived engineering studies by focus"
        >
          {FILTER_TABS.map((tab, index) => {
            const isActive = activeFilter === tab.key;
            const tabId = `${baseId}-tab-${tab.key}`;
            return (
              <button
                key={tab.key}
                id={tabId}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`${baseId}-panel`}
                tabIndex={isActive ? 0 : -1}
                className={`${styles.archiveTab} ${isActive ? styles.archiveTabActive : ''}`}
                onClick={() => selectFilter(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
              >
                <span>{tab.label}</span>
                <span className={styles.archiveTabCount}>{countFor(tab.key)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        ref={gridRef}
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeFilter}`}
        className={styles.archiveGrid}
      >
        {visibleItems.map((item) => (
          <article key={item.id || item.slug} className={styles.archiveCard}>
            <Link
              href={`/projects/${item.slug}`}
              className={styles.archiveMediaLink}
              aria-label={`Inspect archive study ${item.title}`}
            >
              <div className={styles.archiveMediaFrame}>
                <Image
                  src={item.imagePath}
                  alt={`${item.title} archived interface preview`}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1060px) 48vw, 32vw"
                  className={styles.archiveMediaImg}
                />
                <div className={styles.archiveMediaOverlay} aria-hidden="true">
                  <span className={styles.archiveIndexChip}>{item.indexLabel}</span>
                  <span className={styles.archiveClassChip}>{item.classificationLabel}</span>
                </div>
              </div>
            </Link>

            <div className={styles.archiveCardBody}>
              <div className={styles.archiveTitleRow}>
                <h4 className={styles.archiveCardTitle}>
                  <Link href={`/projects/${item.slug}`} className={styles.titleLink}>
                    {item.title}
                  </Link>
                </h4>
              </div>

              <p className={styles.archiveCardSummary}>{item.summary}</p>

              {item.techStack.length > 0 && (
                <div className={styles.techRow}>
                  {item.techStack.slice(0, 3).map((tag) => (
                    <span key={tag} className={styles.techChip}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className={styles.archiveCardFooter}>
                <Link href={`/projects/${item.slug}`} className={styles.caseStudyLink}>
                  <span>Study Record</span>
                  <ArrowUpRight size={15} className={styles.actionArrow} aria-hidden="true" />
                </Link>

                <div className={styles.archiveExternalGroup}>
                  {item.verifiedCodeUrl && (
                    <a
                      href={item.verifiedCodeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.archiveActionBtn}
                      aria-label={`View source repository for ${item.title}`}
                    >
                      <GitBranch size={13} aria-hidden="true" />
                      <span>Source</span>
                    </a>
                  )}
                  {item.verifiedLiveUrl && (
                    <a
                      href={item.verifiedLiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.archiveActionBtn}
                      aria-label={`Open demo preview for ${item.title}`}
                    >
                      <ExternalLink size={13} aria-hidden="true" />
                      <span>Demo</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
