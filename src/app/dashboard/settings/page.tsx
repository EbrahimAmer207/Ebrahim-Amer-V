'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Save, Database, RefreshCw } from 'lucide-react';
import { SiteSettingsRecord } from '@/lib/supabase/types';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import styles from '../dashboard.module.css';

export default function SettingsManagementPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [settingsId, setSettingsId] = useState<string | undefined>(undefined);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [siteTitle, setSiteTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/settings');
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to load site settings.');
      const data: SiteSettingsRecord | undefined = json.data;
      if (data) {
        setSettingsId(data.id);
        setEmail(data.email || '');
        setPhone(data.phone || '');
        setLocation(data.location || '');
        setLinkedinUrl(data.linkedin_url || '');
        setGithubUrl(data.github_url || '');
        setSiteTitle(data.site_title || '');
        setMetaDescription(data.meta_description || '');
      }
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load site settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const payload = {
      id: settingsId,
      email: email.trim(),
      phone: phone.trim(),
      location: location.trim(),
      linkedin_url: linkedinUrl.trim(),
      github_url: githubUrl.trim(),
      site_title: siteTitle.trim(),
      meta_description: metaDescription.trim(),
    };

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save.');

      setStatusMsg({ type: 'success', text: 'Site settings and global SEO metadata saved.' });
    } catch (err: unknown) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error saving settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.card}>
        <div className={styles.statePanel}>Loading site settings...</div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={styles.card}>
        <div className={styles.statePanel}>
          <p>{loadError}</p>
          <button type="button" onClick={fetchSettings} className={`${styles.btn} ${styles.btnSecondary}`}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Global Settings &amp; SEO Metadata</h2>
          <p className={styles.pageSubtitle}>
            Manage public contact details, social profile URLs, and default search metadata.
          </p>
        </div>
      </div>

      {statusMsg && (
        <StatusBanner type={statusMsg.type} text={statusMsg.text} onDismiss={() => setStatusMsg(null)} />
      )}

      <form onSubmit={handleSave}>
        <div className={styles.card} style={{ marginBottom: '1.25rem' }}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Contact Details</h3>
          </div>

          <div className={styles.formGrid3}>
            <div className={styles.formGroup} style={{ marginBottom: 0 }}>
              <label htmlFor="set-email" className={styles.label}>
                Primary Email Address *
              </label>
              <input
                id="set-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                required
              />
            </div>

            <div className={styles.formGroup} style={{ marginBottom: 0 }}>
              <label htmlFor="set-phone" className={styles.label}>
                Phone Number
              </label>
              <input
                id="set-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup} style={{ marginBottom: 0 }}>
              <label htmlFor="set-location" className={styles.label}>
                Location
              </label>
              <input
                id="set-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={styles.input}
              />
            </div>
          </div>
        </div>

        <div className={styles.card} style={{ marginBottom: '1.25rem' }}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Social Profiles</h3>
          </div>

          <div className={styles.formGrid2}>
            <div className={styles.formGroup} style={{ marginBottom: 0 }}>
              <label htmlFor="set-linkedin" className={styles.label}>
                LinkedIn Profile URL
              </label>
              <input
                id="set-linkedin"
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className={styles.input}
                placeholder="https://www.linkedin.com/in/..."
              />
            </div>

            <div className={styles.formGroup} style={{ marginBottom: 0 }}>
              <label htmlFor="set-github" className={styles.label}>
                GitHub Profile URL
              </label>
              <input
                id="set-github"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                className={styles.input}
                placeholder="https://github.com/..."
              />
            </div>
          </div>
        </div>

        <div className={styles.card} style={{ marginBottom: '1.25rem' }}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Global SEO &amp; Meta Tags</h3>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="set-title" className={styles.label}>
              Default Site Title
            </label>
            <input
              id="set-title"
              type="text"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup} style={{ marginBottom: 0 }}>
            <label htmlFor="set-meta" className={styles.label}>
              Meta Description
            </label>
            <textarea
              id="set-meta"
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              className={styles.textarea}
              rows={3}
            />
          </div>
        </div>

        {/* Non-secret Environment Variable Reference */}
        <div className={styles.card} style={{ marginBottom: '1.5rem' }}>
          <div className={styles.cardHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Database size={18} aria-hidden="true" style={{ color: 'var(--accent-primary)' }} />
              <h3 className={styles.cardTitle}>Deployment Environment Variable Reference</h3>
            </div>
          </div>

          <p className={styles.pageSubtitle} style={{ marginTop: 0 }}>
            Required environment variable names for Supabase Postgres, Storage uploads, Admin auth, and on-demand ISR revalidation (never expose secrets in client code):
          </p>

          <pre className={styles.codeBlock}>
{`NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
ADMIN_EMAIL
SUPABASE_SERVICE_ROLE_KEY
REVALIDATION_SECRET`}
          </pre>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" disabled={saving} className={`${styles.btn} ${styles.btnPrimary}`}>
            <Save size={16} aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
