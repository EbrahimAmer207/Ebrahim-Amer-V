'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, Eye, EyeOff, Sun, Moon, LogOut } from 'lucide-react';
import BrandMark from '@/components/ui/BrandMark';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import { useApp } from '@/context/AppContext';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import styles from '../dashboard.module.css';

function getSafeDashboardRedirect(rawRedirect: string | null): string {
  if (!rawRedirect) return '/dashboard';
  const trimmed = rawRedirect.trim();
  if (trimmed.startsWith('/dashboard') && !trimmed.startsWith('//') && trimmed !== '/dashboard/login') {
    return trimmed;
  }
  return '/dashboard';
}

function LoginFormContent() {
  const searchParams = useSearchParams();
  const { theme, toggleTheme } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeSessionEmail, setActiveSessionEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseConfigured();
  const urlError = searchParams.get('error');
  const redirectTarget = getSafeDashboardRedirect(searchParams.get('redirect'));

  useEffect(() => {
    if (urlError === 'unauthorized_account') {
      setErrorMsg(
        'Signed-in account lacks admin access. Set ADMIN_EMAIL in environment variables or assign app_metadata.role = "admin" in Supabase Auth.'
      );
    } else if (urlError === 'auth_unavailable') {
      setErrorMsg('Authentication service environment variables are not configured.');
    }
  }, [urlError]);

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) {
        setActiveSessionEmail(data.user.email);
      }
    });
  }, [configured]);

  const handleSignOutSession = async () => {
    if (!configured) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    setActiveSessionEmail(null);
    setErrorMsg('');
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const form = e.currentTarget;
    const emailInput = form.elements.namedItem('email') as HTMLInputElement | null;
    const passwordInput = form.elements.namedItem('password') as HTMLInputElement | null;
    const targetEmail = (emailInput?.value || email || '').trim();
    const targetPassword = passwordInput?.value || password || '';

    if (!configured) {
      setErrorMsg('Authentication service is unavailable. Configure authentication environment variables first.');
      setLoading(false);
      return;
    }

    if (!targetEmail || !targetPassword) {
      setErrorMsg('Please enter both your admin email and password.');
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: targetEmail,
        password: targetPassword,
      });

      if (error) {
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          setErrorMsg('Invalid email or password. Verify the user exists and is confirmed in Supabase Auth.');
        } else {
          setErrorMsg(error.message);
        }
        return;
      }

      if (data.user) {
        setActiveSessionEmail(data.user.email || targetEmail);
        // Verify server-side admin authorization & cookie persistence before full navigation
        const verifyRes = await fetch('/api/admin/stats', { cache: 'no-store' });
        if (verifyRes.ok) {
          window.location.assign(redirectTarget);
          return;
        }
        if (verifyRes.status === 403) {
          setErrorMsg(
            `Signed in as ${data.user.email || targetEmail}, but server denied admin access (403). Add ADMIN_EMAIL=${data.user.email || targetEmail} to .env.local (and Vercel env vars) or grant app_metadata.role = "admin".`
          );
          return;
        }
        if (verifyRes.status === 401) {
          setErrorMsg('Session signed in, but auth cookies were rejected by the server. Check browser cookies and retry.');
          return;
        }
        setErrorMsg('Authentication service is currently unavailable on the server (503).');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      style={{
        position: 'relative',
        zIndex: 10,
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
        background: 'var(--surface-canvas)',
      }}
    >
      <div style={{ position: 'absolute', top: '1rem', insetInlineEnd: '1rem' }}>
        <button
          type="button"
          onClick={toggleTheme}
          className={styles.themeBtn}
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
        </button>
      </div>

      <div
        className={styles.card}
        style={{
          maxWidth: '430px',
          width: '100%',
          padding: 'clamp(1.5rem, 4vw, 2.25rem)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '12px',
              background: 'var(--surface-subtle)',
              border: '1px solid var(--border-default)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.15rem',
            }}
          >
            <BrandMark size={28} accentColor="var(--accent-primary)" inkColor="var(--text-primary)" />
          </div>
          <h1 className={styles.pageTitle} style={{ fontSize: '1.35rem', marginBottom: '0.35rem' }}>
            Portfolio CMS Login
          </h1>
          <p className={styles.pageSubtitle} style={{ fontSize: '0.84rem' }}>
            Sign in with your administrator credentials
          </p>
        </div>

        {!configured && (
          <StatusBanner
            type="error"
            text="Unavailable: Authentication service is disabled because required environment variables are missing."
          />
        )}

        {errorMsg && <StatusBanner type="error" text={errorMsg} onDismiss={() => setErrorMsg('')} />}

        {activeSessionEmail && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.6rem',
              padding: '0.65rem 0.85rem',
              marginBottom: '1rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-default)',
              background: 'var(--surface-subtle)',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Active session: <strong style={{ color: 'var(--text-primary)' }}>{activeSessionEmail}</strong>
            </span>
            <button
              type="button"
              onClick={handleSignOutSession}
              className={`${styles.btn} ${styles.btnSecondary}`}
              style={{ padding: '0.35rem 0.65rem', minHeight: '32px', fontSize: '0.74rem', flexShrink: 0 }}
            >
              <LogOut size={13} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Admin Email
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className={styles.input}
                style={{ paddingInlineStart: '2.5rem' }}
                required
              />
              <Mail size={16} aria-hidden="true" className={styles.searchIcon} />
            </div>
          </div>

          <div className={styles.formGroup} style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="password" className={styles.label}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={styles.input}
                style={{ paddingInlineStart: '2.5rem', paddingInlineEnd: '2.75rem' }}
                required={configured}
              />
              <Lock size={16} aria-hidden="true" className={styles.searchIcon} />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  insetInlineEnd: '0.35rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  minWidth: '36px',
                  minHeight: '36px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  borderRadius: '6px',
                }}
              >
                {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !configured}
            className={`${styles.btn} ${styles.btnPrimary}`}
            style={{ width: '100%', minHeight: '44px', fontSize: '0.88rem' }}
          >
            <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>

        <div style={{ marginTop: '1.35rem', textAlign: 'center' }}>
          <Link
            href="/"
            style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              minHeight: '40px',
              paddingInline: '0.5rem',
            }}
          >
            <span>&larr; Return to Public Portfolio</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginFormContent />
    </Suspense>
  );
}
