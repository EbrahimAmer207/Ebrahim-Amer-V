import React from 'react';
import Navigation from '@/components/layout/Navigation';
import Hero from '@/components/sections/Hero';
import ProjectShowcase from '@/components/sections/ProjectShowcase';
import EngineeringApproach from '@/components/sections/EngineeringApproach';
import Experience from '@/components/sections/Experience';
import TechnicalExpertise from '@/components/sections/TechnicalExpertise';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/layout/Footer';
import CommandPaletteLoader from '@/components/ui/CommandPaletteLoader';
import ScrollChoreography from '@/components/motion/ScrollChoreography';
import {
  ProjectRecord,
  HeroContentRecord,
  AboutContentRecord,
  SkillRecord,
  AIToolRecord,
  ExperienceRecord,
  SiteSettingsRecord,
} from '@/lib/supabase/types';

interface PortfolioClientProps {
  initialData: {
    projects: ProjectRecord[];
    hero: HeroContentRecord;
    about: AboutContentRecord;
    skills: SkillRecord[];
    aiTools: AIToolRecord[];
    experiences: ExperienceRecord[];
    settings: SiteSettingsRecord;
  };
}

export default function PortfolioClient({ initialData }: PortfolioClientProps) {
  return (
    <>
      {/* Command Palette (lazy-loaded when opened) */}
      <CommandPaletteLoader />

      {/* Navigation floating menu */}
      <Navigation />

      {/* Scrolling Section Stack */}
      <ScrollChoreography />
      <main id="main-content" tabIndex={-1} style={{ position: 'relative', zIndex: 2 }}>
        <Hero content={initialData.hero} projects={initialData.projects} />
        <ProjectShowcase projects={initialData.projects} />
        <EngineeringApproach content={initialData.about} />
        <Experience experiences={initialData.experiences} />
        <TechnicalExpertise skills={initialData.skills} aiTools={initialData.aiTools} />
        <Contact settings={initialData.settings} />
      </main>

      {/* Footer block */}
      <Footer settings={initialData.settings} />
    </>
  );
}
