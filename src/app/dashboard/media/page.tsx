'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import {
  Upload,
  Trash2,
  Copy,
  Check,
  FileText,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { HeroContentRecord, MediaAssetRecord, ProjectRecord } from '@/lib/supabase/types';
import { createClient } from '@/lib/supabase/client';
import { resolveOptimizedAssetUrl } from '@/lib/cms/imageAssets';
import {
  DIRECT_UPLOAD_THRESHOLD_BYTES,
  MAX_MEDIA_UPLOAD_BYTES,
} from '@/lib/security/validation';
import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import styles from '../dashboard.module.css';

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
]);

function formatFileSize(bytes?: number): string | null {
  if (!bytes || !Number.isFinite(bytes)) return null;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

export default function MediaLibraryPage() {
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [usageMap, setUsageMap] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filterKind, setFilterKind] = useState<'all' | 'image' | 'pdf'>('all');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<MediaAssetRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [mediaRes, projectsRes, heroRes] = await Promise.all([
        fetch('/api/admin/media'),
        fetch('/api/admin/projects').catch(() => null),
        fetch('/api/admin/hero').catch(() => null),
      ]);

      const mediaJson = await mediaRes.json();
      if (!mediaRes.ok) throw new Error(mediaJson.message || 'Failed to load media library.');
      setAssets(mediaJson.data || []);

      // Cross-reference URLs cleanly so admins see where assets are actively used
      const nextUsage: Record<string, string[]> = {};
      const addRef = (url: string | undefined | null, label: string) => {
        if (!url) return;
        const normalized = resolveOptimizedAssetUrl(url, url);
        for (const candidate of [url.trim(), normalized]) {
          if (!candidate) continue;
          if (!nextUsage[candidate]) nextUsage[candidate] = [];
          if (!nextUsage[candidate].includes(label)) {
            nextUsage[candidate].push(label);
          }
        }
      };

      if (projectsRes && projectsRes.ok) {
        const pJson = await projectsRes.json().catch(() => ({}));
        const projects: ProjectRecord[] = pJson.data || [];
        for (const proj of projects) {
          for (const shot of proj.screenshots || []) {
            addRef(shot.src, proj.title);
          }
        }
      }

      if (heroRes && heroRes.ok) {
        const hJson = await heroRes.json().catch(() => ({}));
        const hero: HeroContentRecord | undefined = hJson.data;
        if (hero) {
          addRef(hero.profile_image_url, 'Hero Portrait');
          addRef(hero.cv_download_url, 'Hero CV');
        }
      }

      setUsageMap(nextUsage);
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load media library.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssets();
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [fetchAssets]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setStatusMsg({
        type: 'error',
        text: 'Unsupported file type. Allowed formats: PNG, JPEG, WebP, and PDF.',
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_MEDIA_UPLOAD_BYTES) {
      setStatusMsg({ type: 'error', text: 'File size exceeds maximum 8MB limit.' });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setUploading(true);
    setStatusMsg(null);

    try {
      if (file.size <= DIRECT_UPLOAD_THRESHOLD_BYTES) {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/admin/media', {
          method: 'POST',
          body: formData,
        });

        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'Upload failed.');
      } else {
        // Bypass Vercel's 4.5MB serverless request body limit via Supabase signed upload URL.
        const signRes = await fetch('/api/admin/media/sign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            mimeType: file.type,
            sizeBytes: file.size,
          }),
        });
        const signJson = await signRes.json();
        if (!signRes.ok || !signJson.data?.storagePath || !signJson.data?.token) {
          throw new Error(signJson.message || 'Failed to prepare direct storage upload.');
        }

        const supabase = createClient();
        const { error: uploadError } = await supabase.storage
          .from('portfolio-media')
          .uploadToSignedUrl(signJson.data.storagePath, signJson.data.token, file, {
            contentType: file.type,
          });

        if (uploadError) {
          throw new Error(uploadError.message || 'Direct storage upload failed.');
        }

        const completeRes = await fetch('/api/admin/media/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            storagePath: signJson.data.storagePath,
            fileName: file.name,
            mimeType: file.type,
            sizeBytes: file.size,
          }),
        });
        const completeJson = await completeRes.json();
        if (!completeRes.ok) {
          throw new Error(completeJson.message || 'Uploaded file verification failed.');
        }
      }

      setStatusMsg({ type: 'success', text: `File "${file.name}" uploaded and verified.` });
      await fetchAssets();
    } catch (err: unknown) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error uploading file.',
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const copyUrl = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setStatusMsg({ type: 'error', text: 'Clipboard permission denied. Copy the link from "Open" instead.' });
    }
  };

  const confirmDelete = async () => {
    if (!deleteCandidate) return;
    setDeleting(true);
    try {
      const res = await fetch('/api/admin/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: deleteCandidate.id,
          storage_path: deleteCandidate.storage_path,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Delete failed.');
      setAssets((prev) => prev.filter((a) => a.id !== deleteCandidate.id));
      setStatusMsg({ type: 'success', text: `Removed "${deleteCandidate.filename}".` });
      setDeleteCandidate(null);
    } catch (err: unknown) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not delete asset.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredAssets = assets.filter((asset) => {
    const isPdf = asset.filename.toLowerCase().endsWith('.pdf');
    if (filterKind === 'image') return !isPdf;
    if (filterKind === 'pdf') return isPdf;
    return true;
  });

  const deleteUsage = deleteCandidate ? usageMap[deleteCandidate.public_url] || [] : [];

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Media &amp; Asset Library</h2>
          <p className={styles.pageSubtitle}>
            Browse built-in assets and Supabase Storage uploads (PNG, JPEG, WebP, PDF up to 8 MB; 4–8 MB uses signed direct upload).
          </p>
        </div>

        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            accept="image/png,image/jpeg,image/webp,application/pdf"
            aria-label="Upload media file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            <Upload size={16} aria-hidden="true" />
            <span>{uploading ? 'Uploading...' : 'Upload Asset'}</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <StatusBanner type={statusMsg.type} text={statusMsg.text} onDismiss={() => setStatusMsg(null)} />
      )}

      {/* Filter Pills */}
      <div className={styles.filterGroup} style={{ marginBottom: '1.25rem' }} role="group" aria-label="Filter media assets">
        <button
          type="button"
          onClick={() => setFilterKind('all')}
          aria-pressed={filterKind === 'all'}
          className={`${styles.btn} ${filterKind === 'all' ? styles.btnPrimary : styles.btnSecondary}`}
        >
          All ({assets.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterKind('image')}
          aria-pressed={filterKind === 'image'}
          className={`${styles.btn} ${filterKind === 'image' ? styles.btnPrimary : styles.btnSecondary}`}
        >
          Images ({assets.filter((a) => !a.filename.toLowerCase().endsWith('.pdf')).length})
        </button>
        <button
          type="button"
          onClick={() => setFilterKind('pdf')}
          aria-pressed={filterKind === 'pdf'}
          className={`${styles.btn} ${filterKind === 'pdf' ? styles.btnPrimary : styles.btnSecondary}`}
        >
          PDFs ({assets.filter((a) => a.filename.toLowerCase().endsWith('.pdf')).length})
        </button>
      </div>

      {loading ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>Loading media assets...</div>
        </div>
      ) : loadError ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>
            <p>{loadError}</p>
            <button type="button" onClick={fetchAssets} className={`${styles.btn} ${styles.btnSecondary}`}>
              <RefreshCw size={15} aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>No media assets match this filter.</div>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 245px), 1fr))',
            gap: '1rem',
          }}
        >
          {filteredAssets.map((asset) => {
            const isPdf = asset.filename.toLowerCase().endsWith('.pdf');
            const isLocal = asset.storage_path.startsWith('local/');
            const refs = usageMap[asset.public_url] || [];
            const sizeLabel = formatFileSize(asset.size_bytes);

            return (
              <div
                key={asset.id}
                className={styles.card}
                style={{
                  padding: '0.85rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '16 / 10',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    background: 'var(--surface-canvas)',
                    border: '1px solid var(--border-subtle)',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isPdf ? (
                    <div style={{ textAlign: 'center', color: 'var(--status-danger)' }}>
                      <FileText size={36} aria-hidden="true" />
                      <span style={{ display: 'block', fontSize: '0.72rem', marginTop: '0.35rem', color: 'var(--text-secondary)' }}>
                        PDF Document
                      </span>
                    </div>
                  ) : (
                    <Image
                      src={asset.public_url}
                      alt={asset.filename}
                      fill
                      sizes="(max-width: 640px) 100vw, 280px"
                      style={{ objectFit: 'cover' }}
                    />
                  )}
                </div>

                <div style={{ minWidth: 0 }}>
                  <strong
                    style={{
                      fontSize: '0.84rem',
                      color: 'var(--text-primary)',
                      display: 'block',
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                    }}
                    title={asset.filename}
                  >
                    {asset.filename}
                  </strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                    <span className={`${styles.badge} ${isLocal ? styles.badgeNeutral : styles.badgeAccent}`}>
                      {isLocal ? 'Built-in Repo' : 'Supabase Storage'}
                    </span>
                    {sizeLabel && (
                      <span className={`${styles.badge} ${styles.badgeNeutral}`}>{sizeLabel}</span>
                    )}
                    {refs.length > 0 && (
                      <span className={`${styles.badge} ${styles.badgeSuccess}`} title={refs.join(', ')}>
                        In Use ({refs.length})
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', marginTop: 'auto' }}>
                  <button
                    type="button"
                    onClick={() => copyUrl(asset.public_url, asset.id)}
                    className={`${styles.btn} ${styles.btnSecondary}`}
                    style={{ flex: 1 }}
                  >
                    {copiedId === asset.id ? (
                      <Check size={14} aria-hidden="true" style={{ color: 'var(--status-live)' }} />
                    ) : (
                      <Copy size={14} aria-hidden="true" />
                    )}
                    <span>{copiedId === asset.id ? 'Copied' : 'Copy URL'}</span>
                  </button>

                  <a
                    href={asset.public_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                    aria-label={`Open ${asset.filename} in new tab`}
                    title="Open full asset"
                  >
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>

                  {!isLocal && (
                    <button
                      type="button"
                      onClick={() => setDeleteCandidate(asset)}
                      className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                      aria-label={`Delete ${asset.filename}`}
                      title="Delete asset"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteCandidate)}
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={confirmDelete}
        title="Delete Media Asset"
        message={
          deleteUsage.length > 0
            ? `Warning: "${deleteCandidate?.filename}" is currently referenced by ${deleteUsage.join(', ')}. Deleting it may break live thumbnails. Delete anyway?`
            : `Delete "${deleteCandidate?.filename || ''}" from Supabase Storage?`
        }
        confirmLabel="Delete Asset"
        busy={deleting}
      />
    </div>
  );
}
