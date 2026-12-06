'use client';

import React from 'react';
import { useScrollReveal } from '@/hooks/useScrollReveal';

export type MotionVariant =
  | 'fade-up'
  | 'unmask-line'
  | 'slide-inline'
  | 'curtain-media'
  | 'stagger-card'
  | 'scale-line';

type MotionElementTag = 'div' | 'header' | 'article' | 'aside' | 'li';

interface ScrollRevealProps {
  children?: React.ReactNode;
  as?: MotionElementTag;
  variant?: MotionVariant;
  delay?: number;
  threshold?: number;
  className?: string;
  style?: React.CSSProperties;
  'aria-label'?: string;
}

export default function ScrollReveal({
  children,
  as = 'div',
  variant = 'fade-up',
  delay = 0,
  threshold = 0.05,
  className = '',
  style,
  'aria-label': ariaLabel,
}: ScrollRevealProps) {
  const { ref, isVisible, isMotionReady } = useScrollReveal<HTMLElement>({ threshold });

  const mergedStyle = {
    ...style,
    '--reveal-delay': `${delay}ms`,
  } as React.CSSProperties;

  const Component = as as React.ElementType;

  return (
    <Component
      ref={ref}
      data-motion={variant}
      data-motion-ready={isMotionReady ? 'true' : 'false'}
      data-revealed={isVisible ? 'true' : 'false'}
      className={className}
      style={mergedStyle}
      aria-label={ariaLabel}
    >
      {children}
    </Component>
  );
}
