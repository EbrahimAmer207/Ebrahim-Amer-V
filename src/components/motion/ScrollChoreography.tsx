'use client';

import React, { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  SECTION_SCROLL_KEY,
  scrollToSectionCleanly,
  stripUrlHash,
} from '@/lib/navigation/sectionScroll';

gsap.registerPlugin(ScrollTrigger);

/**
 * Enhances below-the-fold sections with GSAP ScrollTrigger continuous scrubs
 * and micro-stagger choreography without clashing with CSS ScrollReveal containers.
 */
export default function ScrollChoreography() {
  const progressRef = useRef<HTMLDivElement>(null);

  // Resolve any cross-route scroll target or legacy hash URL without leaving "#" in address bar
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleHashOrQueued = () => {
      let targetId: string | null = null;
      try {
        targetId = window.sessionStorage.getItem(SECTION_SCROLL_KEY);
        if (targetId) {
          window.sessionStorage.removeItem(SECTION_SCROLL_KEY);
        }
      } catch {
        // Ignore storage restrictions
      }

      if (!targetId && window.location.hash) {
        targetId = window.location.hash.replace(/^#/, '').trim();
      }

      stripUrlHash();

      if (targetId) {
        window.requestAnimationFrame(() => {
          scrollToSectionCleanly(targetId!);
        });
      }
    };

    handleHashOrQueued();
    window.addEventListener('hashchange', handleHashOrQueued);
    return () => {
      window.removeEventListener('hashchange', handleHashOrQueued);
    };
  }, []);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        animate: '(prefers-reduced-motion: no-preference)',
        reduced: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const conditions = context.conditions as { animate?: boolean; reduced?: boolean };
        if (conditions.reduced || !conditions.animate) {
          return;
        }

        // 1. Top reading progress hairline scrubbed across the entire document scroll
        if (progressRef.current) {
          gsap.fromTo(
            progressRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: document.body,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.25,
              },
            }
          );
        }

        // 2. Scrubbed showcase screenshot depth inside overflow-hidden frames
        const projectFrames = gsap.utils.toArray<HTMLElement>('#projects [data-motion="curtain-media"]');
        projectFrames.forEach((frame) => {
          const img = frame.querySelector('img');
          if (!img) return;
          gsap.fromTo(
            img,
            { scale: 1.09 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                start: 'top bottom',
                end: 'center 42%',
                scrub: 0.65,
              },
            }
          );
        });

        // 3. Staggered child cascades for project outcomes & tech pills
        const projectCards = gsap.utils.toArray<HTMLElement>('#projects article');
        projectCards.forEach((card) => {
          const highlights = card.querySelectorAll('li');
          const chips = card.querySelectorAll('[class*="techChip"]');
          if (highlights.length) {
            gsap.fromTo(
              highlights,
              { opacity: 0, x: -16 },
              {
                opacity: 1,
                x: 0,
                duration: 0.55,
                stagger: 0.08,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 84%',
                  toggleActions: 'play none none none',
                },
              }
            );
          }
          if (chips.length) {
            gsap.fromTo(
              chips,
              { opacity: 0, y: 12, scale: 0.92 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.44,
                stagger: 0.045,
                ease: 'back.out(1.4)',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 82%',
                  toggleActions: 'play none none none',
                },
              }
            );
          }
        });

        // 4. Archive catalog cards staggered wave on scroll
        const archiveCards = gsap.utils.toArray<HTMLElement>('#project-archive article');
        if (archiveCards.length) {
          gsap.fromTo(
            archiveCards,
            { opacity: 0, y: 36, scale: 0.94 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.65,
              stagger: 0.09,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: '#project-archive',
                start: 'top 84%',
                toggleActions: 'play none none none',
              },
            }
          );
        }

        // 5. Experience timeline node markers pop in on arrival
        const timelineDots = gsap.utils.toArray<HTMLElement>('#experience [class*="timelinePoint"]');
        timelineDots.forEach((dot) => {
          gsap.fromTo(
            dot,
            { scale: 0.25, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.55,
              ease: 'back.out(2.2)',
              scrollTrigger: {
                trigger: dot,
                start: 'top 88%',
                toggleActions: 'play none none none',
              },
            }
          );
        });

        // 6. Technical expertise pillar tags cascade cleanly inside each card
        const pillarCards = gsap.utils.toArray<HTMLElement>('#skills article');
        pillarCards.forEach((pillar) => {
          const tags = pillar.querySelectorAll('li');
          if (!tags.length) return;
          gsap.fromTo(
            tags,
            { opacity: 0, y: 14, scale: 0.92 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.45,
              stagger: 0.05,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: pillar,
                start: 'top 84%',
                toggleActions: 'play none none none',
              },
            }
          );
        });

        // 7. Contact direct cards slide sweep
        const contactCards = gsap.utils.toArray<HTMLElement>('#contact [class*="contactCard"]');
        if (contactCards.length) {
          gsap.fromTo(
            contactCards,
            { opacity: 0, x: -24 },
            {
              opacity: 1,
              x: 0,
              duration: 0.6,
              stagger: 0.12,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: '#contact',
                start: 'top 84%',
                toggleActions: 'play none none none',
              },
            }
          );
        }

        // Refresh measurements once web fonts/images settle
        const rafRefresh = window.requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });

        return () => {
          window.cancelAnimationFrame(rafRefresh);
        };
      }
    );

    return () => {
      mm.revert();
    };
  }, []);

  return <div ref={progressRef} className="scroll-progress-bar" aria-hidden="true" />;
}
