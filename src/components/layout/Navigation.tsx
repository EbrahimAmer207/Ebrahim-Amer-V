'use client';

import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { useApp, resolveSafeFocusTarget } from '@/context/AppContext';
import { Sun, Moon, Command } from 'lucide-react';
import BrandMark from '@/components/ui/BrandMark';
import styles from './Navigation.module.css';

const DynamicMobileNavigation = dynamic(() => import('./MobileNavigation'), {
  ssr: false,
});

export default function Navigation() {
  const {
    toggleTheme,
    theme,
    toggleCommandPalette,
    isMobileNavOpen,
    openMobileNav,
    closeMobileNav,
    registerMobileTrigger,
    consumeMobileRestoreFocusFlag,
  } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(
    isHomePage ? 'home' : pathname.startsWith('/projects') ? 'projects' : ''
  );
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    registerMobileTrigger(mobileTriggerRef.current);
    return () => registerMobileTrigger(null);
  }, [registerMobileTrigger]);

  useLayoutEffect(() => {
    if (!isMobileNavOpen && consumeMobileRestoreFocusFlag()) {
      resolveSafeFocusTarget(mobileTriggerRef.current)?.focus({ preventScroll: true });
    }
  }, [isMobileNavOpen, consumeMobileRestoreFocusFlag]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const isScrolled = window.scrollY > 30;
          setScrolled((prev) => (prev !== isScrolled ? isScrolled : prev));

          if (!isHomePage) {
            const routeSection = pathname.startsWith('/projects') ? 'projects' : '';
            setActiveSection((prev) => (prev !== routeSection ? routeSection : prev));
            ticking = false;
            return;
          }

          // Track active section on scroll using exact page section order
          const sections = ['home', 'projects', 'approach', 'experience', 'skills', 'contact'];
          const scrollPos = window.scrollY + 250;

          for (let i = sections.length - 1; i >= 0; i--) {
            const sectionId = sections[i];
            const el = document.getElementById(sectionId);
            if (el) {
              const top = el.offsetTop;
              if (scrollPos >= top) {
                setActiveSection((prev) => (prev !== sectionId ? sectionId : prev));
                break;
              }
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage, pathname]);

  const scrollTo = (id: string) => {
    if (!isHomePage) {
      router.push(id === 'home' ? '/' : `/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'projects', label: 'Selected Work' },
    { id: 'approach', label: 'Approach' },
    { id: 'experience', label: 'Experience' },
    { id: 'skills', label: 'Expertise' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <>
      <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`} aria-label="Primary navigation">
        <div className={styles.container}>
          <button type="button" className={styles.logo} onClick={() => scrollTo('home')} aria-label="Ebrahim Amer — Scroll to top">
            <BrandMark size={22} className={styles.logoIcon} />
            <span className={styles.logoText}>EBRAHIM AMER</span>
          </button>

          <ul className={styles.menu}>
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`${styles.menuItem} ${activeSection === item.id ? styles.active : ''}`}
                  onClick={() => scrollTo(item.id)}
                  aria-current={activeSection === item.id ? 'location' : undefined}
                >
                  {item.label}
                  {activeSection === item.id && (
                    <span className={styles.indicator} aria-hidden="true" />
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cmdBtn}
              onClick={toggleCommandPalette}
              title="Open Command Palette (Ctrl+K)"
              aria-label="Open Command Palette"
            >
              <Command size={14} aria-hidden="true" />
              <span>K</span>
            </button>

            <button
              type="button"
              className={styles.themeToggle}
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>

            {/* Custom Mobile Menu Trigger */}
            <button
              ref={mobileTriggerRef}
              type="button"
              className={styles.mobileTriggerBtn}
              onClick={() => (isMobileNavOpen ? closeMobileNav({ restoreFocus: true }) : openMobileNav())}
              title={isMobileNavOpen ? "Close Navigation Menu" : "Open Navigation Menu"}
              aria-expanded={isMobileNavOpen}
              aria-label={isMobileNavOpen ? "Close menu" : "Open menu"}
            >
              <span className={styles.triggerLabel}>{isMobileNavOpen ? 'CLOSE' : 'MENU'}</span>
              <span className={styles.triggerIconWrap} aria-hidden="true">
                <span className={`${styles.triggerBar} ${isMobileNavOpen ? styles.barTopOpen : ''}`} />
                <span className={`${styles.triggerBar} ${isMobileNavOpen ? styles.barBottomOpen : ''}`} />
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Redesigned Fullscreen Editorial Mobile Navigation Overlay */}
      {isMobileNavOpen && (
        <DynamicMobileNavigation
          isOpen={isMobileNavOpen}
          onClose={closeMobileNav}
          activeSection={activeSection}
          onSelectSection={scrollTo}
          navItems={navItems}
        />
      )}
    </>
  );
}

