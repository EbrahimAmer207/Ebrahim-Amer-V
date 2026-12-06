'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  ArrowUpRight,
  Star,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  RefreshCw,
} from 'lucide-react';
import { ProjectMetric, ProjectRecord, ProjectScreenshot, ProjectStory } from '@/lib/supabase/types';
import { resolveOptimizedAssetUrl } from '@/lib/cms/imageAssets';
import { AdminDialog } from '@/components/dashboard/AdminDialog';
import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';
import { MediaPickerModal } from '@/components/dashboard/MediaPickerModal';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import styles from '../dashboard.module.css';

const DEFAULT_PROJECT_THUMBNAIL = '/Img/growfet.webp';
const EMPTY_STORY: ProjectStory = { problem: '', solution: '', result: '' };

type ProjectFormTab = 'basics' | 'content' | 'caseStudy' | 'media';

export default function ProjectsManagementPage() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');

  // Feedback & Dialog State
  const [pageBanner, setPageBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [modalBanner, setModalBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [editingProject, setEditingProject] = useState<Partial<ProjectRecord> | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formTab, setFormTab] = useState<ProjectFormTab>('basics');
  const [deleteCandidate, setDeleteCandidate] = useState<ProjectRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  // Media Picker target index
  const [mediaTargetIdx, setMediaTargetIdx] = useState<number | null>(null);

  // Full Form State (preserves every ProjectRecord field)
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('');
  const [brandNameArabic, setBrandNameArabic] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [codeUrl, setCodeUrl] = useState('');
  const [isPrivateCode, setIsPrivateCode] = useState(false);
  const [description, setDescription] = useState('');
  const [longDescription, setLongDescription] = useState('');
  const [techString, setTechString] = useState('');
  const [metrics, setMetrics] = useState<ProjectMetric[]>([]);
  const [story, setStory] = useState<ProjectStory>(EMPTY_STORY);
  const [challengesText, setChallengesText] = useState('');
  const [outcomesText, setOutcomesText] = useState('');
  const [screenshots, setScreenshots] = useState<ProjectScreenshot[]>([
    { src: DEFAULT_PROJECT_THUMBNAIL, caption: '' },
  ]);
  const [displayOrder, setDisplayOrder] = useState(1);
  const [featured, setFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/projects');
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to load projects.');
      setProjects(json.data || []);
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const openCreateModal = () => {
    setEditingProject(null);
    setFormTab('basics');
    setTitle('');
    setSlug('');
    setCategory('Engineering Build');
    setBrandNameArabic('');
    setDemoUrl('');
    setCodeUrl('');
    setIsPrivateCode(false);
    setDescription('');
    setLongDescription('');
    setTechString('React 19, TypeScript, Vite');
    setMetrics([]);
    setStory({ ...EMPTY_STORY });
    setChallengesText('');
    setOutcomesText('');
    setScreenshots([{ src: DEFAULT_PROJECT_THUMBNAIL, caption: '' }]);
    setDisplayOrder(projects.length + 1);
    setFeatured(false);
    setIsPublished(true);
    setModalBanner(null);
    setIsModalOpen(true);
  };

  const openEditModal = (p: ProjectRecord) => {
    setEditingProject(p);
    setFormTab('basics');
    setTitle(p.title);
    setSlug(p.slug);
    setCategory(p.category);
    setBrandNameArabic(p.brand_name_arabic || '');
    setDemoUrl(p.demo_url || '');
    setCodeUrl(p.code_url || '');
    setIsPrivateCode(Boolean(p.is_private_code));
    setDescription(p.description);
    setLongDescription(p.long_description || p.description);
    setTechString(Array.isArray(p.tech) ? p.tech.join(', ') : '');
    setMetrics(Array.isArray(p.metrics) ? p.metrics.map((m) => ({ ...m })) : []);
    setStory({
      problem: p.story?.problem || '',
      solution: p.story?.solution || '',
      result: p.story?.result || '',
    });
    setChallengesText(Array.isArray(p.challenges) ? p.challenges.join('\n') : '');
    setOutcomesText(Array.isArray(p.outcomes) ? p.outcomes.join('\n') : '');
    const existingShots =
      Array.isArray(p.screenshots) && p.screenshots.length > 0
        ? p.screenshots.map((s) => ({
            src: resolveOptimizedAssetUrl(s.src, DEFAULT_PROJECT_THUMBNAIL),
            caption: s.caption || '',
          }))
        : [{ src: DEFAULT_PROJECT_THUMBNAIL, caption: `${p.title} preview.` }];
    setScreenshots(existingShots);
    setDisplayOrder(p.display_order || 1);
    setFeatured(Boolean(p.featured));
    setIsPublished(Boolean(p.is_published));
    setModalBanner(null);
    setIsModalOpen(true);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    if (!editingProject) {
      const autoSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(autoSlug);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim() || !description.trim()) {
      setFormTab(!title.trim() || !slug.trim() ? 'basics' : 'content');
      setModalBanner({
        type: 'error',
        text: 'Please fill in all required fields (Title, Slug, Short Description).',
      });
      return;
    }

    setSaving(true);
    setModalBanner(null);

    const techArray = techString
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const cleanedMetrics = metrics
      .map((m) => ({ label: m.label.trim(), value: m.value.trim() }))
      .filter((m) => m.label || m.value);

    const cleanedChallenges = challengesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const cleanedOutcomes = outcomesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const cleanedShots = screenshots
      .map((s) => ({
        src: resolveOptimizedAssetUrl(s.src, DEFAULT_PROJECT_THUMBNAIL),
        caption: s.caption.trim() || `${title.trim()} preview.`,
      }))
      .filter((s) => Boolean(s.src));

    const payload: Partial<ProjectRecord> = {
      id: editingProject?.id,
      title: title.trim(),
      slug: slug.trim(),
      category: category.trim(),
      brand_name_arabic: brandNameArabic.trim(),
      demo_url: demoUrl.trim(),
      code_url: codeUrl.trim(),
      is_private_code: isPrivateCode,
      description: description.trim(),
      long_description: (longDescription || description).trim(),
      tech: techArray,
      metrics: cleanedMetrics,
      story: {
        problem: story.problem.trim(),
        solution: story.solution.trim(),
        result: story.result.trim(),
      },
      challenges: cleanedChallenges,
      outcomes: cleanedOutcomes,
      screenshots:
        cleanedShots.length > 0
          ? cleanedShots
          : [{ src: DEFAULT_PROJECT_THUMBNAIL, caption: `${title.trim()} preview.` }],
      display_order: Number(displayOrder),
      featured,
      is_published: isPublished,
    };

    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Failed to save project.');
      }

      setPageBanner({ type: 'success', text: `"${title.trim()}" saved and public cache revalidated.` });
      setIsModalOpen(false);
      await fetchProjects();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving project.';
      setModalBanner({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: ProjectRecord) => {
    const newStatus = !p.is_published;
    setProjects((prev) =>
      prev.map((item) => (item.id === p.id ? { ...item, is_published: newStatus } : item))
    );
    try {
      const res = await fetch(`/api/admin/projects/${p.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_published: newStatus }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to update status.');
      setPageBanner({
        type: 'success',
        text: `"${p.title}" is now ${newStatus ? 'Published' : 'Draft'}.`,
      });
    } catch (err: unknown) {
      setProjects((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, is_published: !newStatus } : item))
      );
      setPageBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not update publish status.',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteCandidate) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/projects/${deleteCandidate.id}`, {
        method: 'DELETE',
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Failed to delete project.');

      setProjects((prev) => prev.filter((item) => item.id !== deleteCandidate.id));
      setPageBanner({ type: 'success', text: `Deleted project "${deleteCandidate.title}".` });
      setDeleteCandidate(null);
    } catch (err: unknown) {
      setPageBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error deleting project.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q);
    if (filterStatus === 'published') return matchesSearch && p.is_published;
    if (filterStatus === 'draft') return matchesSearch && !p.is_published;
    return matchesSearch;
  });

  const moveScreenshot = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= screenshots.length) return;
    const next = [...screenshots];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setScreenshots(next);
  };

  return (
    <div>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Projects Directory</h2>
          <p className={styles.pageSubtitle}>
            Manage commercial case studies, ordering, media galleries, and publishing status.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className={`${styles.btn} ${styles.btnPrimary}`}>
          <Plus size={16} aria-hidden="true" />
          <span>New Project</span>
        </button>
      </div>

      {pageBanner && (
        <StatusBanner
          type={pageBanner.type}
          text={pageBanner.text}
          onDismiss={() => setPageBanner(null)}
        />
      )}

      {/* Search & Filter Toolbar */}
      <div className={`${styles.card} ${styles.toolbar}`}>
        <div className={styles.searchWrap}>
          <Search size={16} aria-hidden="true" className={styles.searchIcon} />
          <label htmlFor="projects-search" className={styles.label} style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
            Search projects
          </label>
          <input
            id="projects-search"
            type="search"
            placeholder="Search by title, category, or slug..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.input}
            style={{ paddingInlineStart: '2.5rem' }}
          />
        </div>

        <div className={styles.filterGroup} role="group" aria-label="Filter projects by status">
          <button
            type="button"
            onClick={() => setFilterStatus('all')}
            aria-pressed={filterStatus === 'all'}
            className={`${styles.btn} ${filterStatus === 'all' ? styles.btnPrimary : styles.btnSecondary}`}
          >
            All ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('published')}
            aria-pressed={filterStatus === 'published'}
            className={`${styles.btn} ${filterStatus === 'published' ? styles.btnPrimary : styles.btnSecondary}`}
          >
            Published ({projects.filter((p) => p.is_published).length})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('draft')}
            aria-pressed={filterStatus === 'draft'}
            className={`${styles.btn} ${filterStatus === 'draft' ? styles.btnPrimary : styles.btnSecondary}`}
          >
            Drafts ({projects.filter((p) => !p.is_published).length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>Loading projects...</div>
        </div>
      ) : loadError ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>
            <p>{loadError}</p>
            <button type="button" onClick={fetchProjects} className={`${styles.btn} ${styles.btnSecondary}`}>
              <RefreshCw size={15} aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>
            <p>No projects match your current search or filter.</p>
            {(searchTerm || filterStatus !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('all');
                }}
                className={`${styles.btn} ${styles.btnSecondary}`}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className={`${styles.card} ${styles.desktopTableWrap}`} style={{ padding: 0, overflow: 'hidden' }}>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th style={{ width: '64px' }}>Order</th>
                    <th>Project Details</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Links</th>
                    <th style={{ textAlign: 'end' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          #{p.display_order || 1}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                          <div
                            style={{
                              width: '48px',
                              height: '32px',
                              borderRadius: '6px',
                              overflow: 'hidden',
                              background: 'var(--surface-subtle)',
                              border: '1px solid var(--border-subtle)',
                              position: 'relative',
                              flexShrink: 0,
                            }}
                          >
                            <Image
                              src={resolveOptimizedAssetUrl(
                                Array.isArray(p.screenshots) ? p.screenshots[0]?.src : undefined,
                                DEFAULT_PROJECT_THUMBNAIL
                              )}
                              alt={p.title}
                              fill
                              sizes="48px"
                              style={{ objectFit: 'cover' }}
                            />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                              <strong style={{ color: 'var(--text-primary)', fontSize: '0.88rem' }}>{p.title}</strong>
                              {p.featured && (
                                <span className={`${styles.badge} ${styles.badgeAccent}`}>
                                  <Star size={11} aria-hidden="true" />
                                  Featured
                                </span>
                              )}
                            </div>
                            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                              /projects/{p.slug}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{p.category}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => togglePublish(p)}
                          className={`${styles.badge} ${p.is_published ? styles.badgeSuccess : styles.badgeWarning}`}
                          style={{ cursor: 'pointer' }}
                          title="Click to toggle publish status"
                          aria-label={`Toggle publish status for ${p.title}`}
                        >
                          {p.is_published ? <Eye size={12} aria-hidden="true" /> : <EyeOff size={12} aria-hidden="true" />}
                          <span>{p.is_published ? 'Published' : 'Draft'}</span>
                        </button>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          {p.demo_url && (
                            <a
                              href={p.demo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                              title={`Open live URL for ${p.title}`}
                              aria-label={`Open live URL for ${p.title}`}
                            >
                              <ArrowUpRight size={15} aria-hidden="true" />
                            </a>
                          )}
                          <Link
                            href={`/projects/${p.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                            title={`Preview case study for ${p.title}`}
                            aria-label={`Preview case study for ${p.title}`}
                          >
                            <Eye size={15} aria-hidden="true" />
                          </Link>
                        </div>
                      </td>
                      <td style={{ textAlign: 'end' }}>
                        <div style={{ display: 'inline-flex', gap: '0.45rem' }}>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                            title={`Edit ${p.title}`}
                            aria-label={`Edit ${p.title}`}
                          >
                            <Edit size={15} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteCandidate(p)}
                            className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                            title={`Delete ${p.title}`}
                            aria-label={`Delete ${p.title}`}
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card Layout (<= 768px) */}
          <div className={styles.mobileCards}>
            {filteredProjects.map((p) => (
              <div key={p.id} className={styles.card} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: '64px',
                      height: '44px',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      background: 'var(--surface-subtle)',
                      border: '1px solid var(--border-subtle)',
                      position: 'relative',
                      flexShrink: 0,
                    }}
                  >
                    <Image
                      src={resolveOptimizedAssetUrl(
                        Array.isArray(p.screenshots) ? p.screenshots[0]?.src : undefined,
                        DEFAULT_PROJECT_THUMBNAIL
                      )}
                      alt={p.title}
                      fill
                      sizes="64px"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        #{p.display_order || 1} · {p.category}
                      </span>
                      {p.featured && (
                        <span className={`${styles.badge} ${styles.badgeAccent}`}>Featured</span>
                      )}
                    </div>
                    <strong style={{ color: 'var(--text-primary)', fontSize: '0.95rem', display: 'block', marginTop: '0.2rem' }}>
                      {p.title}
                    </strong>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      /projects/{p.slug}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => togglePublish(p)}
                    className={`${styles.badge} ${p.is_published ? styles.badgeSuccess : styles.badgeWarning}`}
                    style={{ cursor: 'pointer', minHeight: '36px', paddingInline: '0.75rem' }}
                  >
                    {p.is_published ? <Eye size={13} aria-hidden="true" /> : <EyeOff size={13} aria-hidden="true" />}
                    <span>{p.is_published ? 'Published' : 'Draft'}</span>
                  </button>

                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <Link
                      href={`/projects/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                      aria-label={`Preview ${p.title}`}
                    >
                      <Eye size={15} aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className={`${styles.btn} ${styles.btnSecondary}`}
                    >
                      <Edit size={15} aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteCandidate(p)}
                      className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                      aria-label={`Delete ${p.title}`}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Create / Edit Modal */}
      <AdminDialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProject ? `Edit: ${editingProject.title}` : 'Create New Project'}
        subtitle="Changes preserve all structured case-study fields and revalidate public routes"
        maxWidth="760px"
      >
        {modalBanner && (
          <StatusBanner
            type={modalBanner.type}
            text={modalBanner.text}
            onDismiss={() => setModalBanner(null)}
          />
        )}

        {/* Form Tabs */}
        <div
          role="tablist"
          aria-label="Project form sections"
          style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}
        >
          {(
            [
              { id: 'basics', label: 'Basics & Links' },
              { id: 'content', label: 'Description & Tech' },
              { id: 'caseStudy', label: 'Story & Outcomes' },
              { id: 'media', label: `Screenshots (${screenshots.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={formTab === t.id}
              onClick={() => setFormTab(t.id)}
              className={`${styles.btn} ${formTab === t.id ? styles.btnPrimary : styles.btnSecondary}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSave}>
          {formTab === 'basics' && (
            <div>
              <div className={styles.formGrid2}>
                <div className={styles.formGroup}>
                  <label htmlFor="proj-title" className={styles.label}>
                    Project Title *
                  </label>
                  <input
                    id="proj-title"
                    type="text"
                    value={title}
                    onChange={handleTitleChange}
                    placeholder="e.g. Growfet — EdTech Platform"
                    className={styles.input}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="proj-slug" className={styles.label}>
                    Slug * (URL Route)
                  </label>
                  <input
                    id="proj-slug"
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                    placeholder="e.g. growfet"
                    className={styles.input}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGrid3}>
                <div className={styles.formGroup}>
                  <label htmlFor="proj-category" className={styles.label}>
                    Category
                  </label>
                  <input
                    id="proj-category"
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. EdTech Academy"
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="proj-arabic" className={styles.label}>
                    Arabic Brand Label (optional)
                  </label>
                  <input
                    id="proj-arabic"
                    type="text"
                    dir="rtl"
                    value={brandNameArabic}
                    onChange={(e) => setBrandNameArabic(e.target.value)}
                    placeholder="e.g. رشة عطر"
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="proj-order" className={styles.label}>
                    Display Order
                  </label>
                  <input
                    id="proj-order"
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.formGrid2}>
                <div className={styles.formGroup}>
                  <label htmlFor="proj-demo" className={styles.label}>
                    Live Demo URL
                  </label>
                  <input
                    id="proj-demo"
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://..."
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="proj-code" className={styles.label}>
                    Repository URL
                  </label>
                  <input
                    id="proj-code"
                    type="url"
                    value={codeUrl}
                    onChange={(e) => setCodeUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className={styles.input}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                  <span>Published to portfolio</span>
                </label>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                  />
                  <span>Featured showcase item</span>
                </label>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={isPrivateCode}
                    onChange={(e) => setIsPrivateCode(e.target.checked)}
                  />
                  <span>Private commercial code</span>
                </label>
              </div>
            </div>
          )}

          {formTab === 'content' && (
            <div>
              <div className={styles.formGroup}>
                <label htmlFor="proj-desc" className={styles.label}>
                  Short Description *
                </label>
                <textarea
                  id="proj-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summary shown on showcase cards..."
                  className={styles.textarea}
                  rows={3}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="proj-long-desc" className={styles.label}>
                  Detailed Case Study Description
                </label>
                <textarea
                  id="proj-long-desc"
                  value={longDescription}
                  onChange={(e) => setLongDescription(e.target.value)}
                  placeholder="Full overview shown on /projects/[slug]..."
                  className={styles.textarea}
                  rows={4}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="proj-tech" className={styles.label}>
                  Technologies &amp; Stack (comma-separated)
                </label>
                <input
                  id="proj-tech"
                  type="text"
                  value={techString}
                  onChange={(e) => setTechString(e.target.value)}
                  placeholder="React 19, Next.js, TypeScript"
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className={styles.label} style={{ marginBottom: 0 }}>
                    Key Architecture Metrics ({metrics.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setMetrics((prev) => [...prev, { label: '', value: '' }])}
                    className={`${styles.btn} ${styles.btnSecondary}`}
                  >
                    <Plus size={14} aria-hidden="true" />
                    <span>Add Metric</span>
                  </button>
                </div>
                {metrics.length === 0 ? (
                  <p className={styles.helpText}>No custom metrics added yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {metrics.map((metric, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <input
                          type="text"
                          aria-label={`Metric ${idx + 1} label`}
                          value={metric.label}
                          onChange={(e) =>
                            setMetrics((prev) =>
                              prev.map((m, i) => (i === idx ? { ...m, label: e.target.value } : m))
                            )
                          }
                          placeholder="Label (e.g. Stack)"
                          className={styles.input}
                          style={{ flex: '1 1 160px' }}
                        />
                        <input
                          type="text"
                          aria-label={`Metric ${idx + 1} value`}
                          value={metric.value}
                          onChange={(e) =>
                            setMetrics((prev) =>
                              prev.map((m, i) => (i === idx ? { ...m, value: e.target.value } : m))
                            )
                          }
                          placeholder="Value (e.g. React 19)"
                          className={styles.input}
                          style={{ flex: '1 1 160px' }}
                        />
                        <button
                          type="button"
                          onClick={() => setMetrics((prev) => prev.filter((_, i) => i !== idx))}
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
            </div>
          )}

          {formTab === 'caseStudy' && (
            <div>
              <div className={styles.formGroup}>
                <label htmlFor="proj-story-problem" className={styles.label}>
                  Engineering Problem
                </label>
                <textarea
                  id="proj-story-problem"
                  value={story.problem}
                  onChange={(e) => setStory((prev) => ({ ...prev, problem: e.target.value }))}
                  className={styles.textarea}
                  rows={2}
                  placeholder="Context or technical challenge addressed..."
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="proj-story-solution" className={styles.label}>
                  Architectural Solution
                </label>
                <textarea
                  id="proj-story-solution"
                  value={story.solution}
                  onChange={(e) => setStory((prev) => ({ ...prev, solution: e.target.value }))}
                  className={styles.textarea}
                  rows={2}
                  placeholder="Implementation and engineering approach..."
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="proj-story-result" className={styles.label}>
                  Verified Result
                </label>
                <textarea
                  id="proj-story-result"
                  value={story.result}
                  onChange={(e) => setStory((prev) => ({ ...prev, result: e.target.value }))}
                  className={styles.textarea}
                  rows={2}
                  placeholder="Production outcome..."
                />
              </div>

              <div className={styles.formGrid2}>
                <div className={styles.formGroup}>
                  <label htmlFor="proj-challenges" className={styles.label}>
                    Key Challenges (one per line)
                  </label>
                  <textarea
                    id="proj-challenges"
                    value={challengesText}
                    onChange={(e) => setChallengesText(e.target.value)}
                    className={styles.textarea}
                    rows={4}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="proj-outcomes" className={styles.label}>
                    Key Outcomes (one per line)
                  </label>
                  <textarea
                    id="proj-outcomes"
                    value={outcomesText}
                    onChange={(e) => setOutcomesText(e.target.value)}
                    className={styles.textarea}
                    rows={4}
                  />
                </div>
              </div>
            </div>
          )}

          {formTab === 'media' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <p className={styles.helpText} style={{ marginTop: 0 }}>
                  The first screenshot serves as the project thumbnail, hero frame, and Open Graph preview image (16:10 recommended).
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setScreenshots((prev) => [...prev, { src: DEFAULT_PROJECT_THUMBNAIL, caption: '' }])
                  }
                  className={`${styles.btn} ${styles.btnSecondary}`}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Add Screenshot</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {screenshots.map((shot, idx) => (
                  <div key={idx} className={styles.subCard} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <div
                        style={{
                          width: '96px',
                          aspectRatio: '16 / 10',
                          borderRadius: '6px',
                          overflow: 'hidden',
                          position: 'relative',
                          background: 'var(--surface-canvas)',
                          border: '1px solid var(--border-subtle)',
                          flexShrink: 0,
                        }}
                      >
                        <Image
                          src={resolveOptimizedAssetUrl(shot.src, DEFAULT_PROJECT_THUMBNAIL)}
                          alt={shot.caption || `Screenshot ${idx + 1}`}
                          fill
                          sizes="96px"
                          style={{ objectFit: 'cover' }}
                        />
                      </div>

                      <div style={{ flex: '1 1 220px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <input
                            type="text"
                            aria-label={`Screenshot ${idx + 1} URL`}
                            value={shot.src}
                            onChange={(e) =>
                              setScreenshots((prev) =>
                                prev.map((s, i) => (i === idx ? { ...s, src: e.target.value } : s))
                              )
                            }
                            placeholder="/Img/growfet.webp or Supabase URL"
                            className={styles.input}
                            style={{ flex: '1 1 180px' }}
                          />
                          <button
                            type="button"
                            onClick={() => setMediaTargetIdx(idx)}
                            className={`${styles.btn} ${styles.btnSecondary}`}
                          >
                            <ImageIcon size={14} aria-hidden="true" />
                            <span>Browse Media</span>
                          </button>
                        </div>
                        <input
                          type="text"
                          aria-label={`Screenshot ${idx + 1} caption`}
                          value={shot.caption}
                          onChange={(e) =>
                            setScreenshots((prev) =>
                              prev.map((s, i) => (i === idx ? { ...s, caption: e.target.value } : s))
                            )
                          }
                          placeholder="Image caption for alt/case study..."
                          className={styles.input}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span className={`${styles.badge} ${idx === 0 ? styles.badgeAccent : styles.badgeNeutral}`}>
                        {idx === 0 ? 'Primary Cover & OG Image' : `Gallery #${idx + 1}`}
                      </span>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveScreenshot(idx, -1)}
                          className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                          aria-label={`Move screenshot ${idx + 1} up`}
                        >
                          <ArrowUp size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === screenshots.length - 1}
                          onClick={() => moveScreenshot(idx, 1)}
                          className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                          aria-label={`Move screenshot ${idx + 1} down`}
                        >
                          <ArrowDown size={14} aria-hidden="true" />
                        </button>
                        {screenshots.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setScreenshots((prev) => prev.filter((_, i) => i !== idx))}
                            className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                            aria-label={`Remove screenshot ${idx + 1}`}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.65rem',
              marginTop: '1.5rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle)',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className={`${styles.btn} ${styles.btnSecondary}`}
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className={`${styles.btn} ${styles.btnPrimary}`}>
              <span>{saving ? 'Saving...' : 'Save & Revalidate'}</span>
            </button>
          </div>
        </form>
      </AdminDialog>

      {/* Media Picker for Project Screenshots */}
      <MediaPickerModal
        open={mediaTargetIdx !== null}
        onClose={() => setMediaTargetIdx(null)}
        currentValue={mediaTargetIdx !== null ? screenshots[mediaTargetIdx]?.src : undefined}
        onSelect={(url) => {
          if (mediaTargetIdx === null) return;
          setScreenshots((prev) =>
            prev.map((s, i) => (i === mediaTargetIdx ? { ...s, src: url } : s))
          );
        }}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteCandidate)}
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={handleDelete}
        title="Confirm Project Deletion"
        message={`Permanently delete "${deleteCandidate?.title || ''}"? This cannot be undone.`}
        confirmLabel="Delete Project"
        busy={deleting}
      />
    </div>
  );
}
