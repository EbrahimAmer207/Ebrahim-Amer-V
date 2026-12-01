'use client';

import React from 'react';
import Navigation from '@/components/layout/Navigation';
import Hero from '@/components/sections/Hero';
import ProjectShowcase from '@/components/sections/ProjectShowcase';
import Expertise from '@/components/sections/Expertise';
import Process from '@/components/sections/Process';
import About from '@/components/sections/About';
import Experience from '@/components/sections/Experience';
import InteractiveSkills from '@/components/sections/InteractiveSkills';
import Availability from '@/components/sections/Availability';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/layout/Footer';
import CommandPalette from '@/components/ui/CommandPalette';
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
      {/* Command Palette */}
      <CommandPalette />

      {/* Navigation floating menu */}
      <Navigation />

      {/* Scrolling Section Stack */}
      <main style={{ position: 'relative', zIndex: 2 }}>
        <Hero content={initialData.hero} />
        <ProjectShowcase projects={initialData.projects} />
        <Expertise />
        <Process />
        <About content={initialData.about} />
        <Experience experiences={initialData.experiences} />
        <InteractiveSkills skills={initialData.skills} aiTools={initialData.aiTools} />
        <Availability />
        <Contact settings={initialData.settings} />
      </main>

      {/* Footer block */}
      <Footer settings={initialData.settings} />
    </>
  );
}
