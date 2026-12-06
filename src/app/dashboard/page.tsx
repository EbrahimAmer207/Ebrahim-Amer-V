'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FolderKanban,
  Wrench,
  Briefcase,
  Plus,
  ExternalLink,
  PanelTop,
  Database,
  FileText,
  RefreshCw,
  User,
  Settings,
} from 'lucide-react';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import styles from './dashboard.module.css';

interface DashboardStats {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  totalSkills: number;
  totalExperiences: number;
  totalCertifications: number;
  totalEducation: number;
  isConfigured: boolean;
  recentUpdates: { item: string; type: string; time: string }[];
}

export default function DashboardOverviewPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/stats');
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Unable to load dashboard summary.');
      }
      if (!json.data) {
        throw new Error('Dashboard summary payload was empty.');
      }
      setStats(json.data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to load dashboard summary.';
      setErrorMsg(msg);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const milestoneCount = stats
    ? stats.totalExperiences + stats.totalEducation + stats.totalCertifications
    : 0;

  return (
    <div>
      {stats && !stats.isConfigured && (
        <div className={styles.banner}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: '1 1 260px' }}>
            <Database size={18} aria-hidden="true" style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>Local Fallback Mode Active:</strong>{' '}
              Configure Supabase environment variables to persist CMS edits in Postgres and Storage.
            </div>
          </div>
          <Link href="/dashboard/settings" className={`${styles.btn} ${styles.btnSecondary}`}>
            Setup Guide
          </Link>
        </div>
      )}

      {errorMsg && (
        <StatusBanner type="error" text={errorMsg} onDismiss={() => setErrorMsg(null)} />
      )}

      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Portfolio Control Center</h2>
          <p className={styles.pageSubtitle}>
            Manage projects, homepage copy, technical stack, timeline entries, and media assets.
          </p>
        </div>
        <div className={styles.pageActions}>
          <Link href="/dashboard/projects" className={`${styles.btn} ${styles.btnPrimary}`}>
            <Plus size={16} aria-hidden="true" />
            <span>Manage Projects</span>
          </Link>
          <Link href="/" target="_blank" rel="noopener noreferrer" className={`${styles.btn} ${styles.btnSecondary}`}>
            <ExternalLink size={16} aria-hidden="true" />
            <span>Preview Portfolio</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>Loading live CMS summary...</div>
        </div>
      ) : !stats ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>
            <p>Could not load CMS overview metrics.</p>
            <button type="button" onClick={loadStats} className={`${styles.btn} ${styles.btnSecondary}`}>
              <RefreshCw size={15} aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Data-Backed Summary Cards */}
          <div className={styles.statGrid}>
            <div className={styles.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div>
                  <span className={styles.cardSubtitle}>Projects</span>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.35rem 0' }}>
                    {stats.totalProjects}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.78rem', flexWrap: 'wrap' }}>
                    <span style={{ color: 'var(--status-live)', fontWeight: 600 }}>
                      {stats.publishedProjects} Published
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>·</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {stats.draftProjects} Drafts
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    padding: '0.65rem',
                    borderRadius: '8px',
                    background: 'rgba(var(--accent-rgb), 0.1)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <FolderKanban size={20} aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className={styles.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div>
                  <span className={styles.cardSubtitle}>Technical Skills</span>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.35rem 0' }}>
                    {stats.totalSkills}
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Indexed skills across categories
                  </span>
                </div>
                <div
                  style={{
                    padding: '0.65rem',
                    borderRadius: '8px',
                    background: 'rgba(var(--accent-rgb), 0.1)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <Wrench size={20} aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className={styles.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div>
                  <span className={styles.cardSubtitle}>Experience &amp; Credentials</span>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.35rem 0' }}>
                    {milestoneCount}
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {stats.totalExperiences} Roles · {stats.totalEducation} Education · {stats.totalCertifications} Diplomas
                  </span>
                </div>
                <div
                  style={{
                    padding: '0.65rem',
                    borderRadius: '8px',
                    background: 'rgba(var(--accent-rgb), 0.1)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <Briefcase size={20} aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className={styles.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div>
                  <span className={styles.cardSubtitle}>Data Backend</span>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.45rem 0' }}>
                    {stats.isConfigured ? 'Supabase Cloud' : 'Fallback Mode'}
                  </div>
                  <span style={{ fontSize: '0.78rem', color: stats.isConfigured ? 'var(--status-live)' : 'var(--text-secondary)' }}>
                    {stats.isConfigured ? 'Connected to PostgreSQL & Storage' : 'Read-only fallback fixtures'}
                  </span>
                </div>
                <div
                  style={{
                    padding: '0.65rem',
                    borderRadius: '8px',
                    background: 'rgba(var(--accent-rgb), 0.1)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <Database size={20} aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          {/* Two Column Layout: Section Shortcuts & Recent Project Activity */}
          <div className={styles.overviewGrid}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <h3 className={styles.cardTitle}>CMS Sections</h3>
                  <p className={styles.cardSubtitle}>Jump directly to edit portfolio content</p>
                </div>
              </div>

              <div className={styles.quickGrid}>
                <Link href="/dashboard/projects" className={styles.quickLinkCard}>
                  <FolderKanban size={18} aria-hidden="true" style={{ color: 'var(--accent-primary)' }} />
                  <span className={styles.quickLinkTitle}>Projects</span>
                  <span className={styles.quickLinkDesc}>Case studies, media &amp; publishing</span>
                </Link>

                <Link href="/dashboard/hero" className={styles.quickLinkCard}>
                  <PanelTop size={18} aria-hidden="true" style={{ color: 'var(--accent-primary)' }} />
                  <span className={styles.quickLinkTitle}>Hero &amp; Intro</span>
                  <span className={styles.quickLinkDesc}>Headlines, CTAs, portrait &amp; CV</span>
                </Link>

                <Link href="/dashboard/about" className={styles.quickLinkCard}>
                  <User size={18} aria-hidden="true" style={{ color: 'var(--accent-primary)' }} />
                  <span className={styles.quickLinkTitle}>About &amp; Approach</span>
                  <span className={styles.quickLinkDesc}>Biography copy &amp; focus pillars</span>
                </Link>

                <Link href="/dashboard/skills" className={styles.quickLinkCard}>
                  <Wrench size={18} aria-hidden="true" style={{ color: 'var(--accent-primary)' }} />
                  <span className={styles.quickLinkTitle}>Skills &amp; AI Tools</span>
                  <span className={styles.quickLinkDesc}>Stack matrix &amp; workflow tools</span>
                </Link>

                <Link href="/dashboard/experience" className={styles.quickLinkCard}>
                  <Briefcase size={18} aria-hidden="true" style={{ color: 'var(--accent-primary)' }} />
                  <span className={styles.quickLinkTitle}>Experience &amp; Edu</span>
                  <span className={styles.quickLinkDesc}>Roles, education &amp; certificates</span>
                </Link>

                <Link href="/dashboard/media" className={styles.quickLinkCard}>
                  <FileText size={18} aria-hidden="true" style={{ color: 'var(--accent-primary)' }} />
                  <span className={styles.quickLinkTitle}>Media Library</span>
                  <span className={styles.quickLinkDesc}>Screenshots &amp; PDF documents</span>
                </Link>

                <Link href="/dashboard/settings" className={styles.quickLinkCard}>
                  <Settings size={18} aria-hidden="true" style={{ color: 'var(--accent-primary)' }} />
                  <span className={styles.quickLinkTitle}>Settings &amp; SEO</span>
                  <span className={styles.quickLinkDesc}>Contact links &amp; global metadata</span>
                </Link>
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <h3 className={styles.cardTitle}>Recent Project Activity</h3>
                  <p className={styles.cardSubtitle}>Latest updated records from the CMS</p>
                </div>
                <Link href="/dashboard/projects" className={`${styles.btn} ${styles.btnSecondary}`}>
                  View All
                </Link>
              </div>

              {stats.recentUpdates.length === 0 ? (
                <div className={styles.statePanel} style={{ padding: '1.75rem 1rem' }}>
                  <p>No recent project updates recorded yet.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {stats.recentUpdates.map((entry, idx) => (
                    <Link
                      key={`${entry.item}-${idx}`}
                      href="/dashboard/projects"
                      className={styles.subCard}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        textDecoration: 'none',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <strong
                          style={{
                            fontSize: '0.86rem',
                            color: 'var(--text-primary)',
                            display: 'block',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {entry.item}
                        </strong>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {entry.type} · Updated {entry.time}
                        </span>
                      </div>
                      <span className={`${styles.badge} ${styles.badgeAccent}`}>{entry.type}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
