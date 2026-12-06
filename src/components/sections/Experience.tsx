import React from 'react';
import { Briefcase, GraduationCap, Calendar, ArrowUpRight, Code2 } from 'lucide-react';
import ScrollReveal from '@/components/motion/ScrollReveal';
import { ExperienceRecord } from '@/lib/supabase/types';
import styles from './Experience.module.css';

const VERIFIED_LOCAL_FILES = new Set(['/Files/EBRAHIM_ABDELMONEM_CV.pdf']);

function isVerifiedCertUrl(url?: string): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('https://')) return true;
  return VERIFIED_LOCAL_FILES.has(trimmed);
}

export interface ExperienceProps {
  experiences?: ExperienceRecord[];
}

export default function Experience({ experiences }: ExperienceProps = {}) {
  const dbGrowfetExp = experiences?.find(
    (e) => e.type === 'experience' && e.title.toLowerCase().includes('growfet')
  );

  const productionExperience = {
    badge: 'Commercial Production Work',
    title: dbGrowfetExp
      ? `${dbGrowfetExp.title} — ${dbGrowfetExp.role_or_degree}`
      : 'Growfet — Front-End Developer',
    role: dbGrowfetExp?.institution
      ? `React.js, Next.js & TypeScript · ${dbGrowfetExp.institution}`
      : 'React.js, Next.js & TypeScript · Mansoura, Egypt',
    date: dbGrowfetExp?.date_range || 'June 2026 – Present',
    desc:
      dbGrowfetExp?.description ||
      'Engineered and shipped four commercial React web platforms (Growfet Academy, Rashet Etr Arabic e-commerce storefront, Growtech Digital Services, and Ramz Elshrq Veterinary & Equestrian platform) using Feature-Based Architecture, bilingual RTL/LTR mirroring, SQLite WebAssembly + IndexedDB catalog storage, Leaflet GIS mapping, and custom CSS design tokens.',
  };

  const defaultTraining = [
    {
      badge: 'Industry Fellowship & Team Project',
      title: 'Egypt Digital Pioneers Initiative (DEPI)',
      role: 'Frontend Development Fellow',
      date: 'Jul 2025 - Dec 2025',
      desc: 'Built responsive React.js web applications within an industry-simulated Agile environment, integrating APIs and collaborating in a 4-developer team on the Clinica graduation appointment platform via Git and peer code reviews.',
      certUrl: '/Files/Ebrahim Abdelmonem Ebrahim.pdf',
    },
    {
      badge: 'Technical Training',
      title: 'NTI Creativa Initiative',
      role: 'Frontend Trainee',
      date: 'Aug 2025 - Oct 2025',
      desc: 'Practiced semantic HTML5, responsive CSS3 architecture, and modular JavaScript interfaces focusing on cross-browser compatibility and accessibility fundamentals.',
      certUrl: '/Files/Ebrahim Abdelmonem Ebrahim Ebrahim.pdf',
    },
  ];

  const defaultEducation = [
    {
      badge: 'University Degree',
      title: 'Mansoura University',
      sub: 'B.Sc. in Computer Science & Engineering',
      date: '2022 - 2026 (Graduated)',
      desc: 'Studied algorithms, data structures, object-oriented programming, system design, and relational database systems.',
    },
    {
      badge: 'Frontend Specialization',
      title: 'React.js Advanced Diploma',
      sub: 'T-Square Academy',
      date: 'Jul 2024 - Nov 2024',
      desc: 'Focused on React component architecture, custom Hooks, Context API, React Router, and predictable client state with Redux Toolkit.',
    },
  ];

  // Filter strictly non-frontend historical diplomas & primary Growfet row (rendered in top lead banner)
  const filteredDbExperiences =
    experiences &&
    experiences.filter(
      (e) =>
        e.type === 'experience' &&
        !e.title.toLowerCase().includes('laravel') &&
        !e.title.toLowerCase().includes('growfet')
    ).length > 0
      ? experiences
          .filter(
            (e) =>
              e.type === 'experience' &&
              !e.title.toLowerCase().includes('laravel') &&
              !e.title.toLowerCase().includes('growfet')
          )
          .map((e) => {
            const isDepi = e.title.toLowerCase().includes('depi');
            return {
              badge: isDepi
                ? 'Industry Fellowship & Team Project'
                : 'Technical Training',
              title: e.title,
              role: e.role_or_degree,
              date: e.date_range,
              desc: isDepi
                ? 'Built responsive React.js web applications within an industry-simulated Agile environment, integrating APIs and collaborating in a 4-developer team on the Clinica graduation appointment platform via Git and peer code reviews.'
                : e.description,
              certUrl: e.cert_url,
            };
          })
      : defaultTraining;

  const filteredDbEducation =
    experiences && experiences.filter((e) => e.type !== 'experience').length > 0
      ? experiences
          .filter((e) => e.type !== 'experience' && !e.title.toLowerCase().includes('laravel'))
          .map((e) => ({
            badge: e.type === 'education' ? 'University Degree' : 'Frontend Specialization',
            title: e.title,
            sub:
              e.type === 'education' && e.role_or_degree === 'Bachelor of Computer Science'
                ? 'Bachelor of Computer Science & Engineering'
                : e.type === 'education'
                  ? e.role_or_degree
                  : e.institution,
            date: e.date_range.replace('(Expected)', '(Graduated)'),
            desc: e.description.replace(/^Studying /i, 'Studied '),
            certUrl: e.cert_url,
          }))
      : defaultEducation;

  return (
    <section id="experience" className={styles.section}>
      <div className="container">
        <ScrollReveal as="header" variant="unmask-line" className={styles.header}>
          <div className="pulse-badge">
            <span className={styles.eyebrowCode}>03 / EXPERIENCE &amp; BACKGROUND</span>
          </div>
          <h2 className={styles.title}>Production Work, Training &amp; Education.</h2>
          <p className={styles.subtitle}>
            A transparent breakdown separating shipped commercial frontend work, collaborative
            fellowship delivery, and academic computer science foundations.
          </p>
        </ScrollReveal>

        {/* Commercial Production Lead Card */}
        <ScrollReveal
          as="article"
          variant="stagger-card"
          delay={60}
          className={styles.productionHighlight}
        >
          <div className={styles.productionTop}>
            <span className={styles.categoryLabel}>
              <Code2 size={14} aria-hidden="true" />
              <span>{productionExperience.badge}</span>
            </span>
            <span className={styles.dateTag}>{productionExperience.date}</span>
          </div>
          <div className={styles.productionMain}>
            <div>
              <h3 className={styles.productionTitle}>{productionExperience.title}</h3>
              <p className={styles.nodeSub}>{productionExperience.role}</p>
            </div>
            <p className={styles.productionDesc}>{productionExperience.desc}</p>
          </div>
        </ScrollReveal>

        {/* Two-Column Logical Timeline (Training vs. Education) */}
        <div className={styles.grid}>
          <div className={styles.column}>
            <ScrollReveal variant="fade-up" className={styles.columnHeader}>
              <Briefcase size={18} className={styles.columnIcon} aria-hidden="true" />
              <h3>Training &amp; Collaborative Projects</h3>
            </ScrollReveal>

            <div className={styles.timeline}>
              <ScrollReveal variant="scale-line" delay={80} className={styles.timelineLine} />
              {filteredDbExperiences.map((exp, idx) => (
                <ScrollReveal
                  as="article"
                  key={exp.title}
                  variant="slide-inline"
                  delay={idx * 95}
                  className={styles.timelineNode}
                >
                  <div className={styles.timelinePoint} />
                  <div className={styles.timelineCard}>
                    <div className={styles.cardMetaRow}>
                      <span className={styles.entryKind}>{exp.badge}</span>
                      <span className={styles.date}>
                        <Calendar size={12} aria-hidden="true" />
                        <span>{exp.date}</span>
                      </span>
                    </div>
                    <h4 className={styles.nodeTitle}>{exp.title}</h4>
                    <span className={styles.nodeSub}>{exp.role}</span>
                    <p className={styles.nodeDesc}>{exp.desc}</p>
                    {isVerifiedCertUrl(exp.certUrl) && (
                      <a
                        href={exp.certUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.certLink}
                      >
                        <span>View Certificate</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>

          <div className={styles.column}>
            <ScrollReveal variant="fade-up" delay={70} className={styles.columnHeader}>
              <GraduationCap size={19} className={styles.columnIcon} aria-hidden="true" />
              <h3>Education &amp; Frontend Study</h3>
            </ScrollReveal>

            <div className={styles.timeline}>
              <ScrollReveal variant="scale-line" delay={140} className={styles.timelineLine} />
              {filteredDbEducation.map((edu, idx) => (
                <ScrollReveal
                  as="article"
                  key={edu.title}
                  variant="slide-inline"
                  delay={60 + idx * 95}
                  className={styles.timelineNode}
                >
                  <div className={styles.timelinePoint} />
                  <div className={styles.timelineCard}>
                    <div className={styles.cardMetaRow}>
                      <span className={styles.entryKind}>{edu.badge}</span>
                      <span className={styles.date}>
                        <Calendar size={12} aria-hidden="true" />
                        <span>{edu.date}</span>
                      </span>
                    </div>
                    <h4 className={styles.nodeTitle}>{edu.title}</h4>
                    <span className={styles.nodeSub}>{edu.sub}</span>
                    <p className={styles.nodeDesc}>{edu.desc}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
