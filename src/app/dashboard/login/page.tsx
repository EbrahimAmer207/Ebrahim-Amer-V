'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, Eye, EyeOff, Sun, Moon } from 'lucide-react';
import BrandMark from '@/components/ui/BrandMark';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import { useApp } from '@/context/AppContext';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import styles from '../dashboard.module.css';

export default function LoginPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err === 'unauthorized_account') {
      setErrorMsg('Your signed-in account does not have administrator permissions.');
    } else if (err === 'auth_unavailable') {
      setErrorMsg('Authentication service environment variables are not configured.');
    }
  }, []);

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
          setErrorMsg('Invalid login credentials.');
        } else {
          setErrorMsg(error.message);
        }
      } else if (data.user) {
        router.push('/dashboard');
        router.refresh();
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
