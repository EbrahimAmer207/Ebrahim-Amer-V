'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { Check, RefreshCw, FileText } from 'lucide-react';
import { MediaAssetRecord } from '@/lib/supabase/types';
import { AdminDialog } from './AdminDialog';
import styles from '@/app/dashboard/dashboard.module.css';

export interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (publicUrl: string) => void;
  currentValue?: string;
  filterKind?: 'image' | 'all';
}

/**
 * Modal media browser letting admins choose existing uploaded or built-in assets
 * without manually retyping storage URLs.
 */
export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  currentValue,
  filterKind = 'image',
}: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/media');
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Unable to load media assets.');
      setAssets(json.data || []);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load media assets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      loadAssets();
    }
  }, [open, loadAssets]);

  const visibleAssets =
    filterKind === 'image'
      ? assets.filter((a) => !a.filename.toLowerCase().endsWith('.pdf'))
      : assets;

  return (
    <AdminDialog
      open={open}
      onClose={onClose}
      title="Choose from Media Library"
      subtitle="Select a verified image or upload new files in Media Library"
      maxWidth="720px"
    >
      {loading ? (
        <div className={styles.statePanel}>Loading media library...</div>
      ) : errorMsg ? (
        <div className={styles.statePanel}>
          <p>{errorMsg}</p>
          <button type="button" onClick={loadAssets} className={`${styles.btn} ${styles.btnSecondary}`}>
            <RefreshCw size={14} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : visibleAssets.length === 0 ? (
        <div className={styles.statePanel}>No matching media assets available.</div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 175px), 1fr))',
            gap: '0.85rem',
          }}
        >
          {visibleAssets.map((asset) => {
            const isSelected = currentValue === asset.public_url;
            const isPdf = asset.filename.toLowerCase().endsWith('.pdf');
            return (
              <button
                key={asset.id}
                type="button"
                onClick={() => {
                  onSelect(asset.public_url);
                  onClose();
                }}
                className={styles.subCard}
                style={{
                  textAlign: 'start',
                  cursor: 'pointer',
                  padding: '0.6rem',
                  borderColor: isSelected ? 'var(--accent-primary)' : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '16 / 10',
                    borderRadius: '6px',
                    overflow: 'hidden',
                    background: 'var(--surface-canvas)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isPdf ? (
                    <FileText size={28} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
                  ) : (
                    <Image
                      src={asset.public_url}
                      alt={asset.filename}
                      fill
                      sizes="180px"
                      style={{ objectFit: 'cover' }}
                    />
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.35rem', width: '100%' }}>
                  <span
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {asset.filename}
                  </span>
                  {isSelected && <Check size={14} aria-hidden="true" style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </AdminDialog>
  );
}
