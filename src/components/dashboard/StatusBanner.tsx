'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import styles from '@/app/dashboard/dashboard.module.css';

export interface StatusBannerProps {
  type: 'success' | 'error' | 'info';
  text: string;
  onDismiss?: () => void;
}

/**
 * Accessible inline status feedback banner for dashboard forms and list views.
 */
export function StatusBanner({ type, text, onDismiss }: StatusBannerProps) {
  const variantClass =
    type === 'success'
      ? styles.statusSuccess
      : type === 'error'
        ? styles.statusError
        : styles.statusInfo;

  const Icon = type === 'success' ? CheckCircle2 : type === 'error' ? AlertCircle : Info;

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className={`${styles.statusBanner} ${variantClass}`}
    >
      <div className={styles.statusBannerBody}>
        <Icon size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
        <span>{text}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className={styles.statusDismissBtn}
          aria-label="Dismiss message"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
