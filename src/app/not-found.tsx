import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import Navigation from '@/components/layout/Navigation';
import Footer from '@/components/layout/Footer';
import CommandPaletteLoader from '@/components/ui/CommandPaletteLoader';
import { getButtonClassName } from '@/components/ui/Button';
import { SectionRouteLink } from '@/components/navigation/SectionTriggers';

export default function NotFound() {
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
          aria-labelledby="not-found-heading"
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
              404 / ROUTE NOT FOUND
            </span>
          </div>

          <h1
            id="not-found-heading"
            style={{
              fontSize: 'clamp(1.85rem, 4vw, 2.75rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.12,
              marginBottom: '1rem',
              color: 'var(--text-primary)',
            }}
          >
            This Page Doesn&rsquo;t Exist.
          </h1>

          <p
            style={{
              fontSize: '1rem',
              lineHeight: 1.7,
              color: 'var(--text-secondary)',
              marginBottom: '2rem',
            }}
          >
            The portfolio section or case study URL you requested is unavailable or has been moved.
            Return to the homepage or jump straight into the flagship case studies below.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            <Link href="/" className={getButtonClassName('primary')}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Return to Homepage</span>
            </Link>

            <SectionRouteLink targetSection="projects" className={getButtonClassName('secondary')}>
              <Compass size={16} aria-hidden="true" />
              <span>Selected Case Studies</span>
            </SectionRouteLink>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
