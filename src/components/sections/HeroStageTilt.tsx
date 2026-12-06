'use client';

import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

interface HeroStageTiltProps {
  className?: string;
  children: React.ReactNode;
}

/**
 * Provides smooth GSAP-interpolated 3D perspective pointer tilt and specular glare
 * on desktop fine-pointer devices only. Stays inert on touch screens, tablets, and
 * prefers-reduced-motion sessions.
 */
export default function HeroStageTilt({ className = '', children }: HeroStageTiltProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof window === 'undefined') return;

    const mm = gsap.matchMedia();

    mm.add(
      '(min-width: 961px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
      () => {
        const setRx = gsap.quickTo(stage, '--rx', { duration: 0.42, ease: 'power3.out' });
        const setRy = gsap.quickTo(stage, '--ry', { duration: 0.42, ease: 'power3.out' });
        const setGlareX = gsap.quickTo(stage, '--glare-x', { duration: 0.35, ease: 'power2.out' });
        const setGlareY = gsap.quickTo(stage, '--glare-y', { duration: 0.35, ease: 'power2.out' });

        const handlePointerMove = (e: PointerEvent) => {
          const rect = stage.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const relY = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          const clampedX = Math.max(-0.5, Math.min(0.5, relX));
          const clampedY = Math.max(-0.5, Math.min(0.5, relY));

          setRx(Number((-clampedY * 9).toFixed(2)));
          setRy(Number((clampedX * 11).toFixed(2)));
          setGlareX(Math.round((clampedX + 0.5) * 100));
          setGlareY(Math.round((clampedY + 0.5) * 100));
        };

        const handlePointerLeave = () => {
          setRx(2);
          setRy(-3);
          setGlareX(68);
          setGlareY(28);
        };

        stage.addEventListener('pointermove', handlePointerMove, { passive: true });
        stage.addEventListener('pointerleave', handlePointerLeave);

        return () => {
          stage.removeEventListener('pointermove', handlePointerMove);
          stage.removeEventListener('pointerleave', handlePointerLeave);
        };
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={stageRef} className={className}>
      {children}
    </div>
  );
}
