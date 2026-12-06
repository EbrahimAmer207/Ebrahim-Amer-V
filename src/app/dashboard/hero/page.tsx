'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Save, Plus, Trash2, Image as ImageIcon, RefreshCw } from 'lucide-react';
import { HeroContentRecord } from '@/lib/supabase/types';
import { resolveOptimizedAssetUrl } from '@/lib/cms/imageAssets';
import { MediaPickerModal } from '@/components/dashboard/MediaPickerModal';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import styles from '../dashboard.module.css';

const DEFAULT_PORTRAIT = '/Img/profile.webp';

export default function HeroManagementPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Form State
  const [heroId, setHeroId] = useState<string | undefined>(undefined);
  const [badgeText, setBadgeText] = useState('');
  const [titleLine1, setTitleLine1] = useState('');
  const [titleLine2, setTitleLine2] = useState('');
  const [titleLine3, setTitleLine3] = useState('');
  const [description, setDescription] = useState('');
  const [primaryLabel, setPrimaryLabel] = useState('');
  const [primaryLink, setPrimaryLink] = useState('');
  const [secondaryLabel, setSecondaryLabel] = useState('');
  const [secondaryLink, setSecondaryLink] = useState('');
  const [cvUrl, setCvUrl] = useState('');
  const [cvFilename, setCvFilename] = useState('');
  const [profileImg, setProfileImg] = useState(DEFAULT_PORTRAIT);
  const [proofMetrics, setProofMetrics] = useState<Array<{ value: string; label: string }>>([]);

  const fetchHero = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/hero');
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to load hero content.');
      const data: HeroContentRecord | undefined = json.data;
      if (data) {
        setHeroId(data.id);
        setBadgeText(data.badge_text || '');
        setTitleLine1(data.title_line_1 || '');
        setTitleLine2(data.title_line_2 || '');
        setTitleLine3(data.title_line_3 || '');
        setDescription(data.description || '');
        setPrimaryLabel(data.primary_cta_label || '');
        setPrimaryLink(data.primary_cta_link || '');
        setSecondaryLabel(data.secondary_cta_label || '');
        setSecondaryLink(data.secondary_cta_link || '');
        setCvUrl(data.cv_download_url || '');
        setCvFilename(data.cv_download_filename || '');
        setProfileImg(data.profile_image_url || DEFAULT_PORTRAIT);
        setProofMetrics(Array.isArray(data.proof_metrics) ? data.proof_metrics.map((m) => ({ ...m })) : []);
      }
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load hero content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHero();
  }, [fetchHero]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const payload = {
      id: heroId,
      badge_text: badgeText.trim(),
      title_line_1: titleLine1.trim(),
      title_line_2: titleLine2.trim(),
      title_line_3: titleLine3.trim(),
      description: description.trim(),
      primary_cta_label: primaryLabel.trim(),
      primary_cta_link: primaryLink.trim(),
      secondary_cta_label: secondaryLabel.trim(),
      secondary_cta_link: secondaryLink.trim(),
      cv_download_url: cvUrl.trim(),
      ...(cvFilename.trim() ? { cv_download_filename: cvFilename.trim() } : {}),
      profile_image_url: profileImg.trim(),
      proof_metrics: proofMetrics
        .map((m) => ({ value: m.value.trim(), label: m.label.trim() }))
        .filter((m) => m.value || m.label),
    };

    try {
      const res = await fetch('/api/admin/hero', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save.');

      setStatusMsg({ type: 'success', text: 'Hero content updated and public homepage revalidated.' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving hero content.';
      setStatusMsg({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.card}>
        <div className={styles.statePanel}>Loading Hero configuration...</div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={styles.card}>
        <div className={styles.statePanel}>
          <p>{loadError}</p>
          <button type="button" onClick={fetchHero} className={`${styles.btn} ${styles.btnSecondary}`}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const previewSrc = resolveOptimizedAssetUrl(profileImg, DEFAULT_PORTRAIT);

  return (
    <div style={{ maxWidth: '940px' }}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Hero &amp; Introduction Settings</h2>
          <p className={styles.pageSubtitle}>
            Manage hero headlines, CTAs, proof metrics, CV link, and portrait framing.
          </p>
        </div>
      </div>

      {statusMsg && (
        <StatusBanner type={statusMsg.type} text={statusMsg.text} onDismiss={() => setStatusMsg(null)} />
      )}

      <form onSubmit={handleSave}>
        <div className={styles.card} style={{ marginBottom: '1.25rem' }}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Headlines &amp; Value Proposition</h3>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="hero-badge" className={styles.label}>
              Status Badge Text
            </label>
            <input
              id="hero-badge"
              type="text"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              className={styles.input}
              placeholder="e.g. Available for junior roles & internships"
            />
          </div>

          <div className={styles.formGrid3}>
            <div className={styles.formGroup}>
              <label htmlFor="hero-t1" className={styles.label}>
                Title Line 1 *
              </label>
              <input
                id="hero-t1"
                type="text"
                value={titleLine1}
                onChange={(e) => setTitleLine1(e.target.value)}
                className={styles.input}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="hero-t2" className={styles.label}>
                Title Line 2
              </label>
              <input
                id="hero-t2"
                type="text"
                value={titleLine2}
                onChange={(e) => setTitleLine2(e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="hero-t3" className={styles.label}>
                Title Line 3 (Accent)
              </label>
              <input
                id="hero-t3"
                type="text"
                value={titleLine3}
                onChange={(e) => setTitleLine3(e.target.value)}
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.formGroup} style={{ marginBottom: 0 }}>
            <label htmlFor="hero-desc" className={styles.label}>
              Hero Subtitle Narrative *
            </label>
            <textarea
              id="hero-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={styles.textarea}
              rows={3}
              required
            />
          </div>
        </div>

        <div className={styles.card} style={{ marginBottom: '1.25rem' }}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>CTA Buttons, CV &amp; Portrait Media</h3>
          </div>

          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="hero-cta1-label" className={styles.label}>
                Primary CTA Label
              </label>
              <input
                id="hero-cta1-label"
                type="text"
                value={primaryLabel}
                onChange={(e) => setPrimaryLabel(e.target.value)}
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="hero-cta1-link" className={styles.label}>
                Primary CTA Link
              </label>
              <input
                id="hero-cta1-link"
                type="text"
                value={primaryLink}
                onChange={(e) => setPrimaryLink(e.target.value)}
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="hero-cta2-label" className={styles.label}>
                Secondary CTA Label
              </label>
              <input
                id="hero-cta2-label"
                type="text"
                value={secondaryLabel}
                onChange={(e) => setSecondaryLabel(e.target.value)}
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="hero-cta2-link" className={styles.label}>
                Secondary CTA Link
              </label>
              <input
                id="hero-cta2-link"
                type="text"
                value={secondaryLink}
                onChange={(e) => setSecondaryLink(e.target.value)}
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="hero-cv-url" className={styles.label}>
                CV Download URL
              </label>
              <input
                id="hero-cv-url"
                type="text"
                value={cvUrl}
                onChange={(e) => setCvUrl(e.target.value)}
                className={styles.input}
                placeholder="/Files/EBRAHIM_ABDELMONEM_CV.pdf"
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="hero-cv-name" className={styles.label}>
                CV Download Filename (optional)
              </label>
              <input
                id="hero-cv-name"
                type="text"
                value={cvFilename}
                onChange={(e) => setCvFilename(e.target.value)}
                className={styles.input}
                placeholder="EBRAHIM_ABDELMONEM_CV.pdf"
              />
            </div>
          </div>

          {/* Portrait Input + Live Aspect Preview */}
          <div className={styles.subCard} style={{ display: 'flex', gap: '1.15rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div
              style={{
                width: '108px',
                aspectRatio: '3 / 4',
                borderRadius: '10px',
                overflow: 'hidden',
                position: 'relative',
                background: 'var(--surface-canvas)',
                border: '1px solid var(--border-default)',
                flexShrink: 0,
              }}
            >
              <Image
                src={previewSrc}
                alt="Hero portrait preview"
                fill
                sizes="108px"
                style={{ objectFit: 'cover', objectPosition: '50% 20%' }}
              />
            </div>

            <div style={{ flex: '1 1 240px', minWidth: 0 }}>
              <label htmlFor="hero-portrait" className={styles.label}>
                Profile Portrait URL / Path
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input
                  id="hero-portrait"
                  type="text"
                  value={profileImg}
                  onChange={(e) => setProfileImg(e.target.value)}
                  className={styles.input}
                  style={{ flex: '1 1 200px' }}
                  placeholder="/Img/profile.webp"
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className={`${styles.btn} ${styles.btnSecondary}`}
                >
                  <ImageIcon size={15} aria-hidden="true" />
                  <span>Browse Media</span>
                </button>
              </div>
              <p className={styles.helpText}>
                Recommended framing: 3:4 portrait aspect ratio (mobile crops cleanly at 4:5 centered upper third).
              </p>
            </div>
          </div>
        </div>

        {/* Proof Metrics */}
        <div className={styles.card} style={{ marginBottom: '1.5rem' }}>
          <div className={styles.cardHeader}>
            <div>
              <h3 className={styles.cardTitle}>Hero Proof Metrics ({proofMetrics.length})</h3>
              <p className={styles.cardSubtitle}>Short factual highlights displayed below the CTA row</p>
            </div>
            <button
              type="button"
              onClick={() => setProofMetrics((prev) => [...prev, { value: '', label: '' }])}
              className={`${styles.btn} ${styles.btnSecondary}`}
            >
              <Plus size={14} aria-hidden="true" />
              <span>Add Metric</span>
            </button>
          </div>

          {proofMetrics.length === 0 ? (
            <p className={styles.helpText}>No proof metrics configured.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {proofMetrics.map((metric, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    aria-label={`Proof metric ${idx + 1} value`}
                    value={metric.value}
                    onChange={(e) =>
                      setProofMetrics((prev) =>
                        prev.map((m, i) => (i === idx ? { ...m, value: e.target.value } : m))
                      )
                    }
                    placeholder="Value (e.g. 9+)"
                    className={styles.input}
                    style={{ flex: '1 1 130px' }}
                  />
                  <input
                    type="text"
                    aria-label={`Proof metric ${idx + 1} label`}
                    value={metric.label}
                    onChange={(e) =>
                      setProofMetrics((prev) =>
                        prev.map((m, i) => (i === idx ? { ...m, label: e.target.value } : m))
                      )
                    }
                    placeholder="Label (e.g. PROJECTS BUILT)"
                    className={styles.input}
                    style={{ flex: '2 1 200px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setProofMetrics((prev) => prev.filter((_, i) => i !== idx))}
                    className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                    aria-label={`Remove metric ${idx + 1}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" disabled={saving} className={`${styles.btn} ${styles.btnPrimary}`}>
            <Save size={16} aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save & Revalidate Hero'}</span>
          </button>
        </div>
      </form>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        currentValue={profileImg}
        onSelect={(url) => setProfileImg(url)}
      />
    </div>
  );
}
