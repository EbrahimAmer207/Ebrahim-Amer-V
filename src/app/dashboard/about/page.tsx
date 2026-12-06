'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Save, Plus, Trash2, RefreshCw } from 'lucide-react';
import { AboutContentRecord } from '@/lib/supabase/types';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import styles from '../dashboard.module.css';

export default function AboutManagementPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [aboutId, setAboutId] = useState<string | undefined>(undefined);
  const [tag, setTag] = useState('');
  const [title, setTitle] = useState('');
  const [para1, setPara1] = useState('');
  const [para2, setPara2] = useState('');
  const [focusBlocks, setFocusBlocks] = useState<Array<{ label: string; text: string }>>([]);

  const fetchAbout = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/about');
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to load About content.');
      const data: AboutContentRecord | undefined = json.data;
      if (data) {
        setAboutId(data.id);
        setTag(data.tag || '02 / ENGINEERING APPROACH');
        setTitle(data.title || '');
        setPara1(data.paragraph_1 || '');
        setPara2(data.paragraph_2 || '');
        setFocusBlocks(
          Array.isArray(data.focus_blocks) && data.focus_blocks.length > 0
            ? data.focus_blocks.map((b) => ({ ...b }))
            : [
                { label: '01 / CLEAN CODE', text: '' },
                { label: '02 / PERFORMANCE', text: '' },
              ]
        );
      }
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load About content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAbout();
  }, [fetchAbout]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const payload = {
      id: aboutId,
      tag: tag.trim(),
      title: title.trim(),
      paragraph_1: para1.trim(),
      paragraph_2: para2.trim(),
      focus_blocks: focusBlocks
        .map((b) => ({ label: b.label.trim(), text: b.text.trim() }))
        .filter((b) => b.label || b.text),
    };

    try {
      const res = await fetch('/api/admin/about', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save.');

      setStatusMsg({ type: 'success', text: 'About section updated and homepage revalidated.' });
    } catch (err: unknown) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error saving about content.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.card}>
        <div className={styles.statePanel}>Loading About content...</div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={styles.card}>
        <div className={styles.statePanel}>
          <p>{loadError}</p>
          <button type="button" onClick={fetchAbout} className={`${styles.btn} ${styles.btnSecondary}`}>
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
          <h2 className={styles.pageTitle}>About &amp; Engineering Approach</h2>
          <p className={styles.pageSubtitle}>
            Manage biography narrative and structured focus pillars.
          </p>
        </div>
      </div>

      {statusMsg && (
        <StatusBanner type={statusMsg.type} text={statusMsg.text} onDismiss={() => setStatusMsg(null)} />
      )}

      <form onSubmit={handleSave}>
        <div className={styles.card} style={{ marginBottom: '1.25rem' }}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Headline &amp; Biography Copy</h3>
          </div>

          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="about-tag" className={styles.label}>
                Section Eyebrow Tag
              </label>
              <input
                id="about-tag"
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="about-title" className={styles.label}>
                Main Heading *
              </label>
              <input
                id="about-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={styles.input}
                required
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="about-p1" className={styles.label}>
              Primary Biography Paragraph *
            </label>
            <textarea
              id="about-p1"
              value={para1}
              onChange={(e) => setPara1(e.target.value)}
              className={styles.textarea}
              rows={4}
              required
            />
          </div>

          <div className={styles.formGroup} style={{ marginBottom: 0 }}>
            <label htmlFor="about-p2" className={styles.label}>
              Engineering Philosophy Paragraph
            </label>
            <textarea
              id="about-p2"
              value={para2}
              onChange={(e) => setPara2(e.target.value)}
              className={styles.textarea}
              rows={4}
            />
          </div>
        </div>

        <div className={styles.card} style={{ marginBottom: '1.5rem' }}>
          <div className={styles.cardHeader}>
            <div>
              <h3 className={styles.cardTitle}>Focus Pillars ({focusBlocks.length})</h3>
              <p className={styles.cardSubtitle}>All existing focus blocks are preserved on save</p>
            </div>
            <button
              type="button"
              onClick={() => setFocusBlocks((prev) => [...prev, { label: '', text: '' }])}
              className={`${styles.btn} ${styles.btnSecondary}`}
            >
              <Plus size={14} aria-hidden="true" />
              <span>Add Pillar</span>
            </button>
          </div>

          {focusBlocks.length === 0 ? (
            <p className={styles.helpText}>No focus blocks configured.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {focusBlocks.map((block, idx) => (
                <div key={idx} className={styles.subCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <span className={`${styles.badge} ${styles.badgeNeutral}`}>Pillar #{idx + 1}</span>
                    {focusBlocks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setFocusBlocks((prev) => prev.filter((_, i) => i !== idx))}
                        className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                        aria-label={`Remove focus pillar ${idx + 1}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <div className={styles.formGrid2}>
                    <div className={styles.formGroup} style={{ marginBottom: 0 }}>
                      <label htmlFor={`focus-label-${idx}`} className={styles.label}>
                        Label
                      </label>
                      <input
                        id={`focus-label-${idx}`}
                        type="text"
                        value={block.label}
                        onChange={(e) =>
                          setFocusBlocks((prev) =>
                            prev.map((b, i) => (i === idx ? { ...b, label: e.target.value } : b))
                          )
                        }
                        className={styles.input}
                      />
                    </div>
                    <div className={styles.formGroup} style={{ marginBottom: 0 }}>
                      <label htmlFor={`focus-text-${idx}`} className={styles.label}>
                        Description
                      </label>
                      <input
                        id={`focus-text-${idx}`}
                        type="text"
                        value={block.text}
                        onChange={(e) =>
                          setFocusBlocks((prev) =>
                            prev.map((b, i) => (i === idx ? { ...b, text: e.target.value } : b))
                          )
                        }
                        className={styles.input}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" disabled={saving} className={`${styles.btn} ${styles.btnPrimary}`}>
            <Save size={16} aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save & Revalidate About'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
