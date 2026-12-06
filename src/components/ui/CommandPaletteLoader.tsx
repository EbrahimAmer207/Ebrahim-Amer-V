'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useApp } from '@/context/AppContext';

const DynamicCommandPalette = dynamic(() => import('./CommandPalette'), {
  ssr: false,
});

/**
 * Defers downloading and hydrating CommandPalette until the user actually
 * opens it via Ctrl/Cmd+K or the navbar trigger.
 */
export default function CommandPaletteLoader() {
  const { isCommandPaletteOpen } = useApp();
  const [hasActivated, setHasActivated] = useState(false);

  useEffect(() => {
    if (isCommandPaletteOpen && !hasActivated) {
      setHasActivated(true);
    }
  }, [isCommandPaletteOpen, hasActivated]);

  if (!hasActivated && !isCommandPaletteOpen) {
    return null;
  }

  return <DynamicCommandPalette />;
}
