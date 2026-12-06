import React from 'react';
import ScrollReveal from '@/components/motion/ScrollReveal';
import { AboutContentRecord } from '@/lib/supabase/types';
import styles from './EngineeringApproach.module.css';

export interface EngineeringApproachProps {
  content?: AboutContentRecord;
}

interface ApproachPrinciple {
  index: string;
  title: string;
  detail: string;
}

const DEFAULT_PRINCIPLES: ApproachPrinciple[] = [
  {
    index: '01',
    title: 'Modular React & Next.js Boundaries',
    detail:
      'Organizing applications by feature with strict TypeScript contracts, Server Components for static/ISR content, and TanStack Query where client async caching is needed.',
  },
  {
    index: '02',
    title: 'Bilingual RTL & LTR Architecture',
    detail:
      'Building Arabic and English interfaces from shared logical CSS layouts, bidirectional routing (/ar/*), and typography rules tested cleanly on both scripts.',
  },
  {
    index: '03',
    title: 'Resilient Data & Offline Persistence',
    detail:
      'Structuring resilient fetch layers, explicit empty/error states, and in-browser persistence (such as sql.js SQLite WASM + IndexedDB in Rashet Etr) so interactions stay responsive.',
  },
  {
    index: '04',
    title: 'Design Tokens, Restraint & Accessibility',
    detail:
      'Engineering reusable UI primitives with WCAG AA Light/Dark contrast, keyboard focus paths, predictable tab order, semantic landmarks, and compositor-safe motion.',
  },
];

export default function EngineeringApproach({ content }: EngineeringApproachProps = {}) {
  return (
    <section id="approach" className={styles.section}>
      <div className="container">
        <div className={styles.grid}>
          {/* Left Sticky Editorial Summary */}
          <div className={styles.storyColumn}>
            <ScrollReveal variant="fade-up" threshold={0.08} className={styles.storyInner}>
              <div className="pulse-badge">
                <span className={styles.eyebrowCode}>02 / ENGINEERING APPROACH</span>
              </div>

              <h2 className={styles.title}>
                {content?.title || 'How I Engineer Frontend Systems.'}
              </h2>

              <p className={styles.paragraph}>
                {(content?.paragraph_1 ||
                  "I'm Ebrahim Abdelmonem Amer, a Computer Science & Engineering graduate from Mansoura University (Class of 2026) focused on frontend architecture, React, Next.js, and TypeScript.")
                  .replace('a Computer Science student at Mansoura University (graduating in 2026)', 'a Computer Science & Engineering graduate from Mansoura University (Class of 2026)')}
              </p>

              <p className={styles.paragraph}>
                {content?.paragraph_2 ||
                  'In production work for Growfet platforms, my focus stays on readable component boundaries, dual-language RTL/LTR usability, fast initial paint, and zero visual bloat.'}
              </p>
            </ScrollReveal>
          </div>

          {/* Right Architectural Rulebook Ledger (Distinct Hairline Rows) */}
          <div className={styles.ledger}>
            {DEFAULT_PRINCIPLES.map((item, idx) => (
              <ScrollReveal
                key={item.index}
                variant="slide-inline"
                delay={idx * 85}
                threshold={0.06}
                className={styles.ledgerRow}
              >
                <span className={styles.rowIndex}>{item.index}</span>
                <div className={styles.rowBody}>
                  <h3 className={styles.rowTitle}>{item.title}</h3>
                  <p className={styles.rowDesc}>{item.detail}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
