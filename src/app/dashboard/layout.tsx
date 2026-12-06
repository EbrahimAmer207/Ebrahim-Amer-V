'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  PanelTop,
  User,
  Wrench,
  Briefcase,
  Image as ImageIcon,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import BrandMark from '@/components/ui/BrandMark';
import { useApp } from '@/context/AppContext';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import styles from './dashboard.module.css';

interface NavLinkItem {
  href: string;
  label: string;
  heading: string;
  icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;
}

const NAV_LINKS: NavLinkItem[] = [
  { href: '/dashboard', label: 'Overview', heading: 'CMS Overview', icon: LayoutDashboard },
  { href: '/dashboard/projects', label: 'Projects', heading: 'Projects', icon: FolderKanban },
  { href: '/dashboard/hero', label: 'Hero & Intro', heading: 'Hero & Intro', icon: PanelTop },
  { href: '/dashboard/about', label: 'About Me', heading: 'About Me', icon: User },
  { href: '/dashboard/skills', label: 'Skills & AI', heading: 'Skills & AI Tools', icon: Wrench },
  { href: '/dashboard/experience', label: 'Experience & Edu', heading: 'Experience & Education', icon: Briefcase },
  { href: '/dashboard/media', label: 'Media Library', heading: 'Media Library', icon: ImageIcon },
  { href: '/dashboard/settings', label: 'Settings & SEO', heading: 'Settings & SEO', icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const sidebarCloseRef = useRef<HTMLButtonElement>(null);

  const isLoginPage = pathname === '/dashboard/login';

  useEffect(() => {
    if (isLoginPage) return;
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      supabase.auth.getUser().then(({ data }) => {
        if (data.user?.email) {
          setUserEmail(data.user.email);
        }
      });
    }
  }, [isLoginPage]);

  const closeDrawer = useCallback((restoreFocus = true) => {
    setMobileOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        menuTriggerRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      sidebarCloseRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDrawer(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
    };
  }, [mobileOpen, closeDrawer]);

  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push('/dashboard/login');
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  const currentNav = NAV_LINKS.find((item) => item.href === pathname);
  const currentHeading = currentNav?.heading || 'Admin Dashboard';

  return (
    <div className={styles.wrapper}>
      {mobileOpen && (
        <div
          className={styles.sidebarBackdrop}
          onClick={() => closeDrawer(true)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        id="dashboard-sidebar"
        aria-label="Dashboard navigation"
        className={`${styles.sidebar} ${mobileOpen ? styles.sidebarMobileOpen : ''}`}
      >
        <div className={styles.brand}>
          <div className={styles.brandLogo}>
            <BrandMark size={20} accentColor="var(--accent-primary)" inkColor="var(--text-primary)" />
            <div className={styles.brandTextWrap}>
              <span className={styles.brandName}>PORTFOLIO CMS</span>
              <span className={styles.brandSub}>Admin Console</span>
            </div>
          </div>
          <button
            ref={sidebarCloseRef}
            type="button"
            onClick={() => closeDrawer(true)}
            className={styles.sidebarCloseBtn}
            aria-label="Close dashboard menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className={styles.nav} aria-label="Content management sections">
          <span className={styles.navGroup}>Content Management</span>
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`${styles.navItem} ${isActive ? styles.navActive : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={16} aria-hidden={true} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <Link href="/" target="_blank" rel="noopener noreferrer" className={styles.publicLink}>
            <ExternalLink size={14} aria-hidden="true" />
            <span>View Live Site</span>
          </Link>
          <button type="button" onClick={handleLogout} className={styles.logoutBtn}>
            <LogOut size={14} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className={styles.main}>
        <header className={styles.topBar}>
          <div className={styles.topLeft}>
            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => (mobileOpen ? closeDrawer(true) : setMobileOpen(true))}
              className={`${styles.btn} ${styles.btnSecondary} ${styles.mobileMenuBtn}`}
              aria-label={mobileOpen ? 'Close dashboard menu' : 'Open dashboard menu'}
              aria-expanded={mobileOpen}
              aria-controls="dashboard-sidebar"
            >
              {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
            <h1 className={styles.pageHeading}>{currentHeading}</h1>
          </div>

          <div className={styles.topActions}>
            {userEmail && (
              <span className={styles.userBadge} title={userEmail}>
                {userEmail}
              </span>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              className={styles.themeBtn}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            </button>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.btn} ${styles.btnSecondary}`}
              aria-label="Open public portfolio in new tab"
            >
              <ExternalLink size={15} aria-hidden="true" />
              <span className={styles.topLiveLabel}>Live Site</span>
            </Link>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
