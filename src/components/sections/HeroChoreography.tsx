'use client';

import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

interface HeroChoreographyProps {
  id?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Orchestrates the 4-stage Hero entrance timeline across desktop, tablet, and
 * dedicated mobile compositions using GSAP + SplitText, while maintaining instant
 * legibility and zero motion under prefers-reduced-motion.
 */
export default function HeroChoreography({
  id = 'home',
  className = '',
  children,
}: HeroChoreographyProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof window === 'undefined') return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 961px) and (prefers-reduced-motion: no-preference)',
        isTablet: '(min-width: 641px) and (max-width: 960px) and (prefers-reduced-motion: no-preference)',
        isMobile: '(max-width: 640px) and (prefers-reduced-motion: no-preference)',
        isReduced: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const conditions = context.conditions as {
          isDesktop?: boolean;
          isTablet?: boolean;
          isMobile?: boolean;
          isReduced?: boolean;
        };

        if (conditions.isReduced) {
          gsap.set(section.querySelectorAll('[data-hero-animate]'), {
            clearProps: 'all',
            opacity: 1,
          });
          return;
        }

        const grid = section.querySelector('[data-hero-grid]');
        const aura = section.querySelector('[data-hero-aura]');
        const topRule = section.querySelector('[data-hero-rule]');
        const portraitMask = section.querySelector('[data-hero-portrait-mask]');
        const portraitImg = section.querySelector('[data-hero-portrait-img]');
        const receding = section.querySelector('[data-hero-receding]');
        const svgStrokes = section.querySelectorAll<SVGGeometryElement>('[data-hero-svg-stroke]');
        const sheenSweep = section.querySelector('[data-hero-sheen]');
        const photoMeta = section.querySelector('[data-hero-photo-meta]');
        const line1 = section.querySelector<HTMLElement>('[data-hero-line="1"]');
        const line2 = section.querySelector<HTMLElement>('[data-hero-line="2"]');
        const line3 = section.querySelector<HTMLElement>('[data-hero-line="3"]');
        const underlinePath = section.querySelector<SVGGeometryElement>('[data-hero-underline]');
        const eyebrow = section.querySelector('[data-hero-eyebrow]');
        const desc = section.querySelector('[data-hero-desc]');
        const actions = section.querySelector('[data-hero-actions]');
        const proofs = section.querySelectorAll('[data-hero-proof]');
        const proofValues = section.querySelectorAll<HTMLElement>('[data-hero-proof-val]');

        const splits: SplitText[] = [];
        const split1 = line1
          ? SplitText.create(line1, {
              type: 'words',
              mask: 'words',
              aria: 'none',
              smartWrap: true,
            })
          : null;
        const split2 = line2
          ? SplitText.create(line2, {
              type: 'words',
              mask: 'words',
              aria: 'none',
              smartWrap: true,
            })
          : null;
        const split3 = line3
          ? SplitText.create(line3, {
              type: 'words,chars',
              mask: 'chars',
              aria: 'none',
              smartWrap: true,
            })
          : null;

        if (split1) splits.push(split1);
        if (split2) splits.push(split2);
        if (split3) splits.push(split3);

        // Prepare SVG path stroke lengths cleanly
        const allStrokePaths: SVGGeometryElement[] = [
          ...Array.from(svgStrokes),
          ...(underlinePath ? [underlinePath] : []),
        ];
        allStrokePaths.forEach((path) => {
          const length = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 280;
          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
        });

        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
        });
        let pointerCleanup: (() => void) | undefined;

        if (conditions.isMobile) {
          /* ── Dedicated Mobile Choreography: Snappy Readability First (~0.92s) ── */
          if (grid) tl.fromTo(grid, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0);
          if (topRule) {
            tl.fromTo(
              topRule,
              { scaleX: 0, transformOrigin: '50% 50%' },
              { scaleX: 1, duration: 0.5 },
              0
            );
          }

          if (eyebrow) {
            tl.fromTo(
              eyebrow,
              { opacity: 0, y: 10 },
              { opacity: 1, y: 0, duration: 0.38 },
              0.04
            );
          }

          if (split1?.words.length) {
            tl.fromTo(
              split1.words,
              { yPercent: 108, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.44, stagger: 0.045, ease: 'expo.out' },
              0.08
            );
          }

          if (split2?.words.length) {
            tl.fromTo(
              split2.words,
              { yPercent: 108, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.44, stagger: 0.045, ease: 'expo.out' },
              0.15
            );
          }

          if (split3?.chars.length) {
            tl.fromTo(
              split3.chars,
              { yPercent: 105, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.48, stagger: 0.015, ease: 'expo.out' },
              0.22
            );
          }

          if (underlinePath) {
            tl.to(underlinePath, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }, 0.42);
          }

          if (desc) {
            tl.fromTo(desc, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.42 }, 0.34);
          }

          if (actions) {
            tl.fromTo(actions, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.42 }, 0.42);
          }

          if (proofs.length) {
            tl.fromTo(
              proofs,
              { opacity: 0, y: 16, scale: 0.96 },
              { opacity: 1, y: 0, scale: 1, duration: 0.44, stagger: 0.06, ease: 'back.out(1.25)' },
              0.46
            );
          }

          if (portraitMask) {
            tl.fromTo(
              portraitMask,
              { clipPath: 'inset(14% 0% 0% 0% round 10px)' },
              { clipPath: 'inset(0% 0% 0% 0% round 10px)', duration: 0.58, ease: 'power3.out' },
              0.24
            );
          }

          if (portraitImg) {
            tl.fromTo(portraitImg, { scale: 1.06 }, { scale: 1, duration: 0.72, ease: 'power2.out' }, 0.24);
          }

          if (svgStrokes.length) {
            tl.to(svgStrokes, { strokeDashoffset: 0, duration: 0.6, stagger: 0.06 }, 0.32);
          }

          if (photoMeta) {
            tl.fromTo(photoMeta, { opacity: 0 }, { opacity: 1, duration: 0.36 }, 0.52);
          }
        } else {
          /* ── Desktop & Tablet: 4-Stage Overlapping Cinema Entrance ── */
          const isFullDesktop = Boolean(conditions.isDesktop);

          // Stage 1 — Background Awakening
          if (topRule) {
            tl.fromTo(
              topRule,
              { scaleX: 0, transformOrigin: '50% 50%' },
              { scaleX: 1, duration: 0.75, ease: 'power2.out' },
              0
            );
          }
          if (grid) {
            tl.fromTo(
              grid,
              { opacity: 0, scale: 0.975 },
              { opacity: 1, scale: 1, duration: 0.85, ease: 'power2.out' },
              0.02
            );
          }
          if (aura) {
            tl.fromTo(
              aura,
              { opacity: 0, scale: 0.82 },
              { opacity: 1, scale: 1, duration: 1.05, ease: 'power2.out' },
              0.06
            );
          }

          // Stage 2 — Portrait Reveal & Custom SVG Perimeter Strokes
          if (receding) {
            tl.fromTo(
              receding,
              { opacity: 0, x: 14, y: 14 },
              { opacity: 1, x: 0, y: 0, duration: 0.78, ease: 'power3.out' },
              0.14
            );
          }
          if (portraitMask) {
            tl.fromTo(
              portraitMask,
              { clipPath: 'inset(100% 0% 0% 0% round 10px)' },
              { clipPath: 'inset(0% 0% 0% 0% round 10px)', duration: 0.86, ease: 'expo.out' },
              0.12
            );
          }
          if (portraitImg) {
            tl.fromTo(
              portraitImg,
              { scale: 1.09 },
              { scale: 1, duration: 1.05, ease: 'power3.out' },
              0.12
            );
          }
          if (svgStrokes.length) {
            tl.to(
              svgStrokes,
              { strokeDashoffset: 0, duration: 0.82, stagger: 0.08, ease: 'power2.inOut' },
              0.24
            );
          }
          if (sheenSweep) {
            tl.fromTo(
              sheenSweep,
              { xPercent: -120, opacity: 0 },
              { xPercent: 140, opacity: 0.75, duration: 0.9, ease: 'power2.inOut' },
              0.45
            ).to(sheenSweep, { opacity: 0, duration: 0.25 }, 1.15);
          }
          if (photoMeta) {
            tl.fromTo(photoMeta, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.48 }, 0.62);
          }

          // Stage 3 — Dynamic Typography Formation (3 Distinct Line Personalities)
          if (split1?.words.length) {
            tl.fromTo(
              split1.words,
              {
                yPercent: 112,
                opacity: 0,
                ...(isFullDesktop ? { rotateX: 16, transformPerspective: 800 } : {}),
              },
              {
                yPercent: 0,
                opacity: 1,
                ...(isFullDesktop ? { rotateX: 0 } : {}),
                duration: 0.68,
                stagger: 0.065,
                ease: 'expo.out',
              },
              0.22
            );
          }

          if (split2?.words.length) {
            tl.fromTo(
              split2.words,
              {
                yPercent: 115,
                opacity: 0,
                ...(isFullDesktop ? { letterSpacing: '-0.012em' } : {}),
              },
              {
                yPercent: 0,
                opacity: 1,
                ...(isFullDesktop ? { letterSpacing: '-0.036em' } : {}),
                duration: 0.66,
                stagger: 0.06,
                ease: 'expo.out',
              },
              0.34
            );
          }

          if (split3?.chars.length) {
            tl.fromTo(
              split3.chars,
              {
                yPercent: 116,
                opacity: 0,
                ...(isFullDesktop
                  ? { rotateX: -52, transformPerspective: 900, transformOrigin: '50% 80% -16px' }
                  : {}),
              },
              {
                yPercent: 0,
                opacity: 1,
                ...(isFullDesktop ? { rotateX: 0 } : {}),
                duration: 0.72,
                stagger: 0.022,
                ease: 'expo.out',
              },
              0.46
            );
          }

          if (underlinePath) {
            tl.to(
              underlinePath,
              { strokeDashoffset: 0, duration: 0.62, ease: 'power3.inOut' },
              0.78
            );
          }

          // Stage 4 — Interface Assembly
          if (eyebrow) {
            tl.fromTo(eyebrow, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.48 }, 0.34);
          }
          if (desc) {
            tl.fromTo(desc, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.56 }, 0.66);
          }
          if (actions) {
            tl.fromTo(actions, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.54 }, 0.76);
          }
          if (proofs.length) {
            tl.fromTo(
              proofs,
              { opacity: 0, y: 20, scale: 0.95 },
              { opacity: 1, y: 0, scale: 1, duration: 0.56, stagger: 0.08, ease: 'back.out(1.25)' },
              0.82
            );
          }

          // Desktop fine-pointer micro-parallax for typography depth & atmosphere spotlight
          if (isFullDesktop && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            const setSpotX = gsap.quickTo(section, '--spot-x', { duration: 0.42, ease: 'power3.out' });
            const setSpotY = gsap.quickTo(section, '--spot-y', { duration: 0.42, ease: 'power3.out' });
            const setTypoX = gsap.quickTo(section, '--typo-x', { duration: 0.55, ease: 'power3.out' });
            const setTypoY = gsap.quickTo(section, '--typo-y', { duration: 0.55, ease: 'power3.out' });
            const setAuraX = gsap.quickTo(section, '--aura-x', { duration: 0.75, ease: 'power2.out' });
            const setAuraY = gsap.quickTo(section, '--aura-y', { duration: 0.75, ease: 'power2.out' });

            const onPointerMove = (e: PointerEvent) => {
              const rect = section.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              const normX = x / Math.max(1, rect.width) - 0.5;
              const normY = y / Math.max(1, rect.height) - 0.5;

              setSpotX(Math.round((x / Math.max(1, rect.width)) * 100));
              setSpotY(Math.round((y / Math.max(1, rect.height)) * 100));
              setTypoX(Number((normX * -9).toFixed(2)));
              setTypoY(Number((normY * -5).toFixed(2)));
              setAuraX(Number((normX * 26).toFixed(2)));
              setAuraY(Number((normY * 18).toFixed(2)));
            };

            const onPointerLeave = () => {
              setTypoX(0);
              setTypoY(0);
              setAuraX(0);
              setAuraY(0);
            };

            section.addEventListener('pointermove', onPointerMove, { passive: true });
            section.addEventListener('pointerleave', onPointerLeave);

            pointerCleanup = () => {
              section.removeEventListener('pointermove', onPointerMove);
              section.removeEventListener('pointerleave', onPointerLeave);
            };
          }
        }

        // Numeric counter roll-up on proof values across desktop & mobile (preserves suffixes like '+')
        proofValues.forEach((node, idx) => {
          const raw = (node.dataset.heroProofVal || node.textContent || '').trim();
          const match = raw.match(/^(\d+)(.*)$/);
          if (!match) return;
          const targetNum = Number.parseInt(match[1], 10);
          const suffix = match[2] || '';
          if (!Number.isFinite(targetNum) || targetNum <= 0) return;

          const startNum = targetNum >= 1900 ? targetNum - 12 : 0;
          const counter = { val: startNum };
          node.textContent = `${startNum}${suffix}`;
          tl.to(
            counter,
            {
              val: targetNum,
              duration: 0.82,
              ease: 'power2.out',
              onUpdate: () => {
                node.textContent = `${Math.round(counter.val)}${suffix}`;
              },
              onComplete: () => {
                node.textContent = raw;
              },
            },
            (conditions.isMobile ? 0.5 : 0.86) + idx * 0.07
          );
        });

        return () => {
          pointerCleanup?.();
          proofValues.forEach((node) => {
            if (node.dataset.heroProofVal) {
              node.textContent = node.dataset.heroProofVal;
            }
          });
          splits.forEach((s) => s.revert());
        };
      }
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} id={id} className={className}>
      {children}
    </section>
  );
}
