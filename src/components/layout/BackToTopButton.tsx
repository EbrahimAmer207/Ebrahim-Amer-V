'use client';

import React from 'react';
import { ArrowUp } from 'lucide-react';

export default function BackToTopButton({ className }: { className: string }) {
  const scrollUp = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <button type="button" className={className} onClick={scrollUp} title="Back to top">
      <span>Back to top</span>
      <ArrowUp size={14} aria-hidden="true" />
    </button>
  );
}
