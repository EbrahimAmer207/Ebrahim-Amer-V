'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

interface ScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: ScrollRevealOptions = {}
) {
  const { threshold = 0.06, rootMargin = '0px 0px -48px 0px', once = true } = options;
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isMotionReady, setIsMotionReady] = useState(false);

  // Progressive enhancement: elements stay completely visible when JS fails/is disabled;
  // only below-the-fold sections stage into pre-entrance state once hydration succeeds.
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      setIsMotionReady(false);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.94 || rect.bottom <= 0) {
      setIsVisible(true);
      setIsMotionReady(false);
      return;
    }

    setIsMotionReady(true);

    let cleanedUp = false;
    let rafId: number | null = null;

    const cleanupListeners = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      observer.disconnect();
      window.removeEventListener('scroll', handleViewportCheck);
      window.removeEventListener('resize', handleViewportCheck);
      el.removeEventListener('focusin', handleFocusReveal);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };

    const triggerReveal = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        setIsVisible(true);
        if (once) cleanupListeners();
      });
    };

    const handleViewportCheck = () => {
      const currentRect = el.getBoundingClientRect();
      if (currentRect.top <= window.innerHeight * 0.95 || currentRect.bottom <= 0) {
        triggerReveal();
      }
    };

    const handleFocusReveal = () => {
      triggerReveal();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting ||
          entry.boundingClientRect.top <= window.innerHeight * 0.95 ||
          entry.boundingClientRect.bottom <= 0
        ) {
          triggerReveal();
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    window.addEventListener('scroll', handleViewportCheck, { passive: true });
    window.addEventListener('resize', handleViewportCheck, { passive: true });
    el.addEventListener('focusin', handleFocusReveal);

    return cleanupListeners;
  }, [threshold, rootMargin, once]);

  return { ref, isVisible, isMotionReady };
}
