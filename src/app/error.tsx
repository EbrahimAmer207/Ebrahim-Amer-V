'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import Navigation from '@/components/layout/Navigation';
import Footer from '@/components/layout/Footer';
import CommandPaletteLoader from '@/components/ui/CommandPaletteLoader';
import { Button, getButtonClassName } from '@/components/ui/Button';

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Portfolio route error:', error?.digest || error?.name || 'Unexpected error');
  }, [error]);

  return (
    <div
      style={{
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--surface-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      <CommandPaletteLoader />
      <Navigation />

      <main
        id="main-content"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBlock: 'calc(var(--nav-height) + var(--space-12)) var(--space-16)',
          paddingInline: 'var(--container-px)',
        }}
      >
        <section
          role="alert"
          aria-labelledby="route-error-heading"
          style={{
            width: '100%',
            maxWidth: '38rem',
            padding: 'clamp(1.75rem, 4vw, 3rem)',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--surface-elevated)',
            border: '1px solid var(--border-default)',
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <div className="pulse-badge" style={{ marginBottom: '1.25rem' }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
                color: 'var(--accent-primary)',
              }}
            >
              APPLICATION RECOVERY
            </span>
          </div>

          <h1
            id="route-error-heading"
            style={{
              fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.12,
              marginBottom: '1rem',
              color: 'var(--text-primary)',
            }}
          >
            Something Went Wrong.
          </h1>

          <p
            style={{
              fontSize: '1rem',
              lineHeight: 1.7,
              color: 'var(--text-secondary)',
              marginBottom: '2rem',
            }}
          >
            An unexpected rendering issue interrupted this view. You can try reloading the section
            safely or return to the main portfolio page.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            <Button type="button" variant="primary" onClick={() => reset()}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>Try Again</span>
            </Button>

            <Link href="/" className={getButtonClassName('secondary')}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Return to Homepage</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
