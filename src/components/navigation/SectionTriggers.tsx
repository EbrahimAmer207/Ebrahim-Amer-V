'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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

/**
 * Route-aware section trigger: smoothly scrolls on "/" or routes cleanly to "/"
 * and scrolls without appending "#" to any URL.
 */
export function SectionNavTrigger({
  targetId,
  className,
  ariaLabel,
  children,
}: SectionScrollButtonProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleClick = () => {
    if (pathname === '/') {
      scrollToSectionCleanly(targetId);
      return;
    }
    queueSectionScroll(targetId);
    router.push('/');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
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
