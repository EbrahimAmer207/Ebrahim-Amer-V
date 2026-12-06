'use client';

import React from 'react';
import Link from 'next/link';
import {
  queueSectionScroll,
  scrollToSectionCleanly,
} from '@/lib/navigation/sectionScroll';

interface SectionScrollButtonProps {
  targetId: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

export function SectionScrollButton({
  targetId,
  className,
  ariaLabel,
  children,
}: SectionScrollButtonProps) {
  return (
    <button
      type="button"
      onClick={() => scrollToSectionCleanly(targetId)}
      className={className}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

interface SectionRouteLinkProps {
  targetSection: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

export function SectionRouteLink({
  targetSection,
  className,
  ariaLabel,
  children,
}: SectionRouteLinkProps) {
  return (
    <Link
      href="/"
      onClick={() => queueSectionScroll(targetSection)}
      className={className}
      aria-label={ariaLabel}
    >
      {children}
    </Link>
  );
}

export function SkipToContentButton() {
  return (
    <button
      type="button"
      className="skip-to-content"
      onClick={() => scrollToSectionCleanly('main-content', true)}
    >
      Skip to main content
    </button>
  );
}
