import React from 'react';
import { Layers, Palette, Database, Gauge, Cpu } from 'lucide-react';
import ScrollReveal from '@/components/motion/ScrollReveal';
import { AIToolRecord, SkillRecord } from '@/lib/supabase/types';
import styles from './TechnicalExpertise.module.css';

export interface TechnicalExpertiseProps {
  skills?: SkillRecord[];
  aiTools?: AIToolRecord[];
}

interface ExpertisePillar {
  index: string;
  id: string;
  title: string;
  summary: string;
  items: string[];
  icon: React.ReactNode;
}

const EXCLUDED_SKILL_PATTERN = /\b(php|laravel|bootstrap|mysql|full[-\s]?stack|sql\s*server)\b/i;

const CORE_PILLARS: ExpertisePillar[] = [
  {
    index: '01',
    id: 'core-ui',
    title: 'UI Core & Type Systems',
    summary: 'Component boundaries, strict type contracts, and declarative React interfaces.',
    items: [
      'React.js (v19)',
      'Next.js (App Router & ISR)',
      'TypeScript',
      'JavaScript (ES6+)',
      'Semantic HTML5',
    ],
    icon: <Layers size={18} aria-hidden="true" />,
  },
  {
    index: '02',
    id: 'styling-rtl',
    title: 'CSS Systems & Bilingual UI',
    summary: 'Tokenized Light/Dark themes, logical layouts, and accessible contrast.',
    items: [
      'CSS Modules & Design Tokens',
      'Logical CSS (RTL / LTR)',
      'Responsive Grid & Flexbox',
      'Tailwind CSS',
      'WCAG AA Contrast & A11y',
    ],
    icon: <Palette size={18} aria-hidden="true" />,
  },
  {
    index: '03',
    id: 'state-data',
    title: 'State, Data & Persistence',
    summary: 'Predictable async state, validated API clients, and browser-native storage.',
    items: [
      'TanStack Query',
      'Redux Toolkit & Context',
      'REST API Integration',
      'SQLite WASM (sql.js) & IndexedDB',
      'Structured Form Validation',
    ],
    icon: <Database size={18} aria-hidden="true" />,
  },
  {
    index: '04',
    id: 'perf-tooling',
    title: 'Performance & Delivery',
    summary: 'Rendering strategy, bundle discipline, version control, and browser debugging.',
    items: [
      'Core Web Vitals Optimization',
      'SSR, Static & ISR Rendering',
      'Git & GitHub Workflows',
      'Vite & Next.js Bundling',
      'Chrome DevTools Profiling',
    ],
    icon: <Gauge size={18} aria-hidden="true" />,
  },
];

const SAFE_AI_WORKFLOW_NAMES = new Set(['Antigravity', 'ChatGPT']);

export function filterAllowedFrontendSkillNames(skills: SkillRecord[] = []): string[] {
  return skills
    .filter((skill) => skill.is_visible && skill.category !== 'backend')
    .map((skill) => skill.name.trim())
    .filter((name) => Boolean(name) && !EXCLUDED_SKILL_PATTERN.test(name));
}

export default function TechnicalExpertise({
  skills = [],
  aiTools = [],
}: TechnicalExpertiseProps) {
  // Keep CMS visibility filtering sanitized while maintaining deterministic frontend pillars.
  const sanitizedCmsSkills = filterAllowedFrontendSkillNames(skills);
  const hasCmsSkillData = sanitizedCmsSkills.length > 0;

  const verifiedAiNames = aiTools
    .filter((tool) => tool.is_visible && SAFE_AI_WORKFLOW_NAMES.has(tool.name))
    .map((tool) => tool.name);

  const aiWorkflowLabel =
    verifiedAiNames.length > 0 ? verifiedAiNames.join(' & ') : 'Antigravity & ChatGPT';

  return (
    <section
      id="skills"
      className={styles.section}
      data-cms-skills-count={hasCmsSkillData ? sanitizedCmsSkills.length : undefined}
    >
      <div className="container">
        <ScrollReveal as="header" variant="fade-up" className={styles.header}>
          <div className="pulse-badge">
            <span className={styles.eyebrowCode}>04 / TECHNICAL EXPERTISE</span>
          </div>
          <div className={styles.headerSplit}>
            <h2 className={styles.title}>Frontend Engineering Specification.</h2>
            <p className={styles.subtitle}>
              Core technologies applied across production React and Next.js builds—grouped by
              architectural responsibility rather than self-assigned percentage bars.
            </p>
          </div>
        </ScrollReveal>

        <div className={styles.grid}>
          {CORE_PILLARS.map((pillar, idx) => (
            <ScrollReveal
              as="article"
              key={pillar.id}
              variant="stagger-card"
              delay={idx * 85}
              className={styles.pillarCard}
            >
              <div className={styles.pillarTop}>
                <span className={styles.pillarIndex}>{pillar.index}</span>
                <span className={styles.pillarIcon}>{pillar.icon}</span>
              </div>

              <h3 className={styles.pillarTitle}>{pillar.title}</h3>
              <p className={styles.pillarSummary}>{pillar.summary}</p>

              <ul className={styles.specList}>
                {pillar.items.map((item) => (
                  <li key={item} className={styles.specItem}>
                    {item}
                  </li>
                ))}
              </ul>
            </ScrollReveal>
          ))}
        </div>

        {/* Concise Secondary AI Workflow Note */}
        <ScrollReveal
          as="aside"
          variant="fade-up"
          delay={160}
          className={styles.workflowNote}
          aria-label="Engineering workflow note"
        >
          <span className={styles.workflowBadge}>
            <Cpu size={14} aria-hidden="true" />
            <span>AI-Assisted Workflow</span>
          </span>
          <p className={styles.workflowText}>
            Used selectively ({aiWorkflowLabel}) to accelerate scaffolding, documentation, and
            edge-case review while keeping architecture, type safety, and accessibility decisions
            under manual engineering control.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
