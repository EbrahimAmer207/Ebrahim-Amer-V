'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import styles from './Hero.module.css';

export interface HeroFeaturedPlate {
  slug: string;
  shortTitle: string;
  displayTitle: string;
  domain: string;
  subtitle: string;
  image: string;
  href: string;
}

interface HeroShowcaseSwitcherProps {
  plates: HeroFeaturedPlate[];
}

export default function HeroShowcaseSwitcher({ plates }: HeroShowcaseSwitcherProps) {
  const [activeSlug, setActiveSlug] = useState<string>(plates[0]?.slug || 'growfet');

  if (plates.length === 0) {
    return null;
  }

  const activeIndex = Math.max(
    0,
    plates.findIndex((p) => p.slug === activeSlug)
  );
  const activePlate = plates[activeIndex];
  const activeTabId = `hero-plate-tab-${activePlate.slug}`;
  const activePanelId = `hero-plate-panel-${activePlate.slug}`;

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = plates[(currentIndex + 1) % plates.length];
      setActiveSlug(next.slug);
      document.getElementById(`hero-plate-tab-${next.slug}`)?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = plates[(currentIndex - 1 + plates.length) % plates.length];
      setActiveSlug(prev.slug);
      document.getElementById(`hero-plate-tab-${prev.slug}`)?.focus();
    }
  };

  return (
    <div className={styles.showcaseDock} role="region" aria-label="Featured commercial platforms">
      <div className={styles.dockHeader}>
        <span className={styles.dockLabel}>Production Showcase</span>
        <Link href={activePlate.href} className={styles.dockDirectDomain}>
          <span>{activePlate.domain}</span>
          <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className={styles.dockTabs} role="tablist" aria-label="Select featured production platform">
        {plates.map((plate, index) => {
          const isSelected = plate.slug === activePlate.slug;
          return (
            <button
              key={plate.slug}
              id={`hero-plate-tab-${plate.slug}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`hero-plate-panel-${plate.slug}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveSlug(plate.slug)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={`${styles.dockTab} ${isSelected ? styles.dockTabActive : ''}`}
            >
              <span className={styles.dockTabNum}>0{index + 1}</span>
              <span className={styles.dockTabName}>{plate.shortTitle}</span>
            </button>
          );
        })}
      </div>

      <div
        id={activePanelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
      >
        <Link href={activePlate.href} className={styles.dockPreviewLink}>
          <div className={styles.dockThumbWrap}>
            <Image
              key={activePlate.slug}
              src={activePlate.image}
              alt={`${activePlate.displayTitle} production preview`}
              width={160}
              height={90}
              sizes="84px"
              loading="eager"
              className={styles.dockThumb}
            />
          </div>
          <div className={styles.dockPreviewMeta}>
            <span className={styles.dockPreviewTitle}>{activePlate.displayTitle}</span>
            <span className={styles.dockPreviewSub}>{activePlate.subtitle}</span>
          </div>
          <ArrowUpRight size={16} className={styles.dockArrow} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
