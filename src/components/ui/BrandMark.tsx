import React from 'react';

export interface BrandMarkProps {
  /** Rendered width and height in pixels (square). Defaults to 24px for navbar clarity. */
  size?: number;
  className?: string;
  /** Decorative mark inside a labelled button/link by default. */
  decorative?: boolean;
  /** Override ink fill color (defaults to primary design token with currentColor fallback). */
  inkColor?: string;
  /** Override corner-bracket accent color (defaults to accent token). */
  accentColor?: string;
}

/**
 * Custom architectural EA geometric monogram tied to Hero portrait viewfinder brackets.
 * Replaces generic icon marks across public navigation and admin surfaces.
 */
export default function BrandMark({
  size = 24,
  className = '',
  decorative = true,
  inkColor = 'var(--text-primary, currentColor)',
  accentColor = 'var(--accent, #38bdf8)',
}: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'Ebrahim Amer EA Monogram'}
      focusable="false"
      style={{ display: 'block', flexShrink: 0 }}
    >
      {/* Architectural viewfinder corner ticks */}
      <path d="M2 10V2H10V4.6H4.6V10H2Z" fill={accentColor} />
      <path d="M30 22V30H22V27.4H27.4V22H30Z" fill={accentColor} />

      {/* Geometric E */}
      <path
        d="M7 9H15V11.6H9.7V14.7H14.2V17.3H9.7V20.4H15V23H7V9Z"
        fill={inkColor}
      />

      {/* Geometric A */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20.4 9H22.8L26.8 23H24.1L23.2 19.6H20L19.1 23H16.4L20.4 9ZM20.5 17.1H22.7L21.6 12.6L20.5 17.1Z"
        fill={inkColor}
      />
    </svg>
  );
}
