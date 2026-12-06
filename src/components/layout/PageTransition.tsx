import React from 'react';

/**
 * Lightweight passthrough wrapper avoiding render-phase state mutations and
 * full-viewport GPU curtain overlays across Light/Dark navigations.
 */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
