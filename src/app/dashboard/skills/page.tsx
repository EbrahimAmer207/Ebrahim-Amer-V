'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Wrench, Edit, Trash2, Cpu, RefreshCw } from 'lucide-react';
import { SkillRecord, AIToolRecord } from '@/lib/supabase/types';
import { AdminDialog } from '@/components/dashboard/AdminDialog';
import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import styles from '../dashboard.module.css';

const SKILL_CATEGORIES: Array<{ value: SkillRecord['category']; label: string }> = [
  { value: 'frontend', label: 'Frontend UI' },
  { value: 'languages', label: 'Languages' },
  { value: 'backend', label: 'Backend & DB' },
  { value: 'tools', label: 'Tools & Engineering' },
  { value: 'ai', label: 'AI & Automation' },
];

const AI_ICON_OPTIONS = ['Terminal', 'Cpu', 'Code2', 'Layers', 'SlidersHorizontal', 'Workflow'];

export default function SkillsManagementPage() {
  const [activeTab, setActiveTab] = useState<'skills' | 'ai'>('skills');
  const [categoryFilter, setCategoryFilter] = useState<'all' | SkillRecord['category']>('all');
  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [aiTools, setAiTools] = useState<AIToolRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pageBanner, setPageBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [modalBanner, setModalBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Skill Modal
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillRecord | null>(null);
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState<SkillRecord['category']>('frontend');
  const [skillLevel, setSkillLevel] = useState<SkillRecord['level']>('Expert');
  const [skillOrder, setSkillOrder] = useState(1);
  const [skillVisible, setSkillVisible] = useState(true);

  // AI Tool Modal
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [editingAI, setEditingAI] = useState<AIToolRecord | null>(null);
  const [aiName, setAiName] = useState('');
  const [aiTag, setAiTag] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [aiDetails, setAiDetails] = useState('');
  const [aiIconName, setAiIconName] = useState('Terminal');
  const [aiOrder, setAiOrder] = useState(1);
  const [aiVisible, setAiVisible] = useState(true);

  // Delete Confirmation
  const [deleteTarget, setDeleteTarget] = useState<
    { kind: 'skill'; item: SkillRecord } | { kind: 'ai'; item: AIToolRecord } | null
  >(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [skillsRes, aiRes] = await Promise.all([
        fetch('/api/admin/skills'),
        fetch('/api/admin/ai-tools'),
      ]);
      const [skillsJson, aiJson] = await Promise.all([skillsRes.json(), aiRes.json()]);
      if (!skillsRes.ok) throw new Error(skillsJson.message || 'Failed to load skills.');
      if (!aiRes.ok) throw new Error(aiJson.message || 'Failed to load AI tools.');
      setSkills(skillsJson.data || []);
      setAiTools(aiJson.data || []);
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load stack data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Skill Operations ──
  const openSkillModal = (item?: SkillRecord) => {
    if (item) {
      setEditingSkill(item);
      setSkillName(item.name);
      setSkillCategory(item.category);
      setSkillLevel(item.level);
      setSkillOrder(item.display_order || 1);
      setSkillVisible(item.is_visible);
    } else {
      setEditingSkill(null);
      setSkillName('');
      setSkillCategory(categoryFilter === 'all' ? 'frontend' : categoryFilter);
      setSkillLevel('Expert');
      setSkillOrder(skills.length + 1);
      setSkillVisible(true);
    }
    setModalBanner(null);
    setIsSkillModalOpen(true);
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setModalBanner(null);

    const payload = {
      id: editingSkill?.id,
      name: skillName.trim(),
      category: skillCategory,
      level: skillLevel,
      icon: editingSkill?.icon || '',
      display_order: Number(skillOrder),
      is_visible: skillVisible,
    };

    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save skill.');

      setIsSkillModalOpen(false);
      setPageBanner({ type: 'success', text: `Skill "${skillName.trim()}" saved.` });
      await fetchData();
    } catch (err: unknown) {
      setModalBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error saving skill.',
      });
    } finally {
      setSaving(false);
    }
  };

  // ── AI Tool Operations ──
  const openAIModal = (item?: AIToolRecord) => {
    if (item) {
      setEditingAI(item);
      setAiName(item.name);
      setAiTag(item.tag);
      setAiSummary(item.summary);
      setAiDetails(item.details);
      setAiIconName(item.icon_name === 'Sparkles' ? 'Cpu' : item.icon_name || 'Terminal');
      setAiOrder(item.display_order || 1);
      setAiVisible(item.is_visible);
    } else {
      setEditingAI(null);
      setAiName('');
      setAiTag('Workflow & Coding');
      setAiSummary('');
      setAiDetails('');
      setAiIconName('Terminal');
      setAiOrder(aiTools.length + 1);
      setAiVisible(true);
    }
    setModalBanner(null);
    setIsAIModalOpen(true);
  };

  const handleSaveAI = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setModalBanner(null);

    const payload = {
      id: editingAI?.id,
      name: aiName.trim(),
      tag: aiTag.trim(),
      summary: aiSummary.trim(),
      details: (aiDetails || aiSummary).trim(),
      icon_name: aiIconName,
      display_order: Number(aiOrder),
      is_visible: aiVisible,
    };

    try {
      const res = await fetch('/api/admin/ai-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save AI tool.');

      setIsAIModalOpen(false);
      setPageBanner({ type: 'success', text: `AI workflow tool "${aiName.trim()}" saved.` });
      await fetchData();
    } catch (err: unknown) {
      setModalBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error saving AI tool.',
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const endpoint = deleteTarget.kind === 'skill' ? '/api/admin/skills' : '/api/admin/ai-tools';
    try {
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: deleteTarget.item.id }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Delete failed.');

      if (deleteTarget.kind === 'skill') {
        setSkills((prev) => prev.filter((s) => s.id !== deleteTarget.item.id));
      } else {
        setAiTools((prev) => prev.filter((a) => a.id !== deleteTarget.item.id));
      }
      setPageBanner({ type: 'success', text: `Deleted "${deleteTarget.item.name}".` });
      setDeleteTarget(null);
    } catch (err: unknown) {
      setPageBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not delete record.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const visibleSkills =
    categoryFilter === 'all' ? skills : skills.filter((s) => s.category === categoryFilter);

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Technical Stack &amp; AI Workflow</h2>
          <p className={styles.pageSubtitle}>
            Manage categorized engineering skills, proficiency tiers, and workflow tools.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (activeTab === 'skills' ? openSkillModal() : openAIModal())}
          className={`${styles.btn} ${styles.btnPrimary}`}
        >
          <Plus size={16} aria-hidden="true" />
          <span>{activeTab === 'skills' ? 'Add Skill' : 'Add AI Tool'}</span>
        </button>
      </div>

      {pageBanner && (
        <StatusBanner
          type={pageBanner.type}
          text={pageBanner.text}
          onDismiss={() => setPageBanner(null)}
        />
      )}

      {/* Primary Section Tabs */}
      <div
        role="tablist"
        aria-label="Stack sections"
        style={{ display: 'flex', gap: '0.65rem', marginBottom: '1rem', flexWrap: 'wrap' }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'skills'}
          onClick={() => setActiveTab('skills')}
          className={`${styles.btn} ${activeTab === 'skills' ? styles.btnPrimary : styles.btnSecondary}`}
        >
          <Wrench size={15} aria-hidden="true" />
          <span>Technical Skills ({skills.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ai'}
          onClick={() => setActiveTab('ai')}
          className={`${styles.btn} ${activeTab === 'ai' ? styles.btnPrimary : styles.btnSecondary}`}
        >
          <Cpu size={15} aria-hidden="true" />
          <span>AI Workflow Tools ({aiTools.length})</span>
        </button>
      </div>

      {/* Category Filter for Skills */}
      {activeTab === 'skills' && (
        <div className={styles.filterGroup} style={{ marginBottom: '1.25rem' }} role="group" aria-label="Filter skills by category">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            aria-pressed={categoryFilter === 'all'}
            className={`${styles.btn} ${categoryFilter === 'all' ? styles.btnPrimary : styles.btnSecondary}`}
          >
            All ({skills.length})
          </button>
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategoryFilter(cat.value)}
              aria-pressed={categoryFilter === cat.value}
              className={`${styles.btn} ${categoryFilter === cat.value ? styles.btnPrimary : styles.btnSecondary}`}
            >
              {cat.label} ({skills.filter((s) => s.category === cat.value).length})
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>Loading stack records...</div>
        </div>
      ) : loadError ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>
            <p>{loadError}</p>
            <button type="button" onClick={fetchData} className={`${styles.btn} ${styles.btnSecondary}`}>
              <RefreshCw size={15} aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      ) : activeTab === 'skills' ? (
        visibleSkills.length === 0 ? (
          <div className={styles.card}>
            <div className={styles.statePanel}>No skills found in this category.</div>
          </div>
        ) : (
          <>
            <div className={`${styles.card} ${styles.desktopTableWrap}`} style={{ padding: 0, overflow: 'hidden' }}>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th style={{ width: '64px' }}>Order</th>
                      <th>Skill Name</th>
                      <th>Category</th>
                      <th>Proficiency</th>
                      <th>Visibility</th>
                      <th style={{ textAlign: 'end' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleSkills.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                            #{s.display_order}
                          </span>
                        </td>
                        <td>
                          <strong style={{ color: 'var(--text-primary)', fontSize: '0.88rem' }}>{s.name}</strong>
                        </td>
                        <td>
                          <span className={`${styles.badge} ${styles.badgeNeutral}`}>{s.category}</span>
                        </td>
                        <td>
                          <span style={{ color: 'var(--accent-primary)', fontSize: '0.82rem', fontWeight: 600 }}>
                            {s.level}
                          </span>
                        </td>
                        <td>
                          <span className={`${styles.badge} ${s.is_visible ? styles.badgeSuccess : styles.badgeWarning}`}>
                            {s.is_visible ? 'Visible' : 'Hidden'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'end' }}>
                          <div style={{ display: 'inline-flex', gap: '0.45rem' }}>
                            <button
                              type="button"
                              onClick={() => openSkillModal(s)}
                              className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                              aria-label={`Edit skill ${s.name}`}
                            >
                              <Edit size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget({ kind: 'skill', item: s })}
                              className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                              aria-label={`Delete skill ${s.name}`}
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

            <div className={styles.mobileCards}>
              {visibleSkills.map((s) => (
                <div key={s.id} className={styles.card} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <strong style={{ color: 'var(--text-primary)', fontSize: '0.92rem' }}>{s.name}</strong>
                      <span className={`${styles.badge} ${s.is_visible ? styles.badgeSuccess : styles.badgeWarning}`}>
                        {s.is_visible ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      #{s.display_order} · {s.category} · {s.level}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => openSkillModal(s)}
                      className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                      aria-label={`Edit skill ${s.name}`}
                    >
                      <Edit size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ kind: 'skill', item: s })}
                      className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                      aria-label={`Delete skill ${s.name}`}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )
      ) : aiTools.length === 0 ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>No AI workflow tools added yet.</div>
        </div>
      ) : (
        <>
          <div className={`${styles.card} ${styles.desktopTableWrap}`} style={{ padding: 0, overflow: 'hidden' }}>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th style={{ width: '64px' }}>Order</th>
                    <th>Tool / Practice</th>
                    <th>Focus Tag</th>
                    <th>Summary</th>
                    <th>Visibility</th>
                    <th style={{ textAlign: 'end' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {aiTools.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          #{a.display_order}
                        </span>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--text-primary)', fontSize: '0.88rem' }}>{a.name}</strong>
                      </td>
                      <td>
                        <span className={`${styles.badge} ${styles.badgeAccent}`}>{a.tag}</span>
                      </td>
                      <td>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{a.summary}</span>
                      </td>
                      <td>
                        <span className={`${styles.badge} ${a.is_visible ? styles.badgeSuccess : styles.badgeWarning}`}>
                          {a.is_visible ? 'Visible' : 'Hidden'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'end' }}>
                        <div style={{ display: 'inline-flex', gap: '0.45rem' }}>
                          <button
                            type="button"
                            onClick={() => openAIModal(a)}
                            className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                            aria-label={`Edit AI tool ${a.name}`}
                          >
                            <Edit size={15} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ kind: 'ai', item: a })}
                            className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                            aria-label={`Delete AI tool ${a.name}`}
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

          <div className={styles.mobileCards}>
            {aiTools.map((a) => (
              <div key={a.id} className={styles.card} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div>
                    <strong style={{ color: 'var(--text-primary)', fontSize: '0.94rem' }}>{a.name}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', marginTop: '0.15rem' }}>
                      #{a.display_order} · {a.tag}
                    </div>
                  </div>
                  <span className={`${styles.badge} ${a.is_visible ? styles.badgeSuccess : styles.badgeWarning}`}>
                    {a.is_visible ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>{a.summary}</p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.45rem' }}>
                  <button
                    type="button"
                    onClick={() => openAIModal(a)}
                    className={`${styles.btn} ${styles.btnSecondary}`}
                  >
                    <Edit size={14} aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ kind: 'ai', item: a })}
                    className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                    aria-label={`Delete ${a.name}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Skill Modal */}
      <AdminDialog
        open={isSkillModalOpen}
        onClose={() => setIsSkillModalOpen(false)}
        title={editingSkill ? 'Edit Skill' : 'Add New Skill'}
        maxWidth="480px"
      >
        {modalBanner && (
          <StatusBanner type={modalBanner.type} text={modalBanner.text} onDismiss={() => setModalBanner(null)} />
        )}
        <form onSubmit={handleSaveSkill}>
          <div className={styles.formGroup}>
            <label htmlFor="skill-name" className={styles.label}>
              Skill Name *
            </label>
            <input
              id="skill-name"
              type="text"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              className={styles.input}
              placeholder="e.g. Next.js, TypeScript, CSS Modules"
              required
            />
          </div>
          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="skill-cat" className={styles.label}>
                Category
              </label>
              <select
                id="skill-cat"
                value={skillCategory}
                onChange={(e) => setSkillCategory(e.target.value as SkillRecord['category'])}
                className={styles.select}
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="skill-level" className={styles.label}>
                Level
              </label>
              <select
                id="skill-level"
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as SkillRecord['level'])}
                className={styles.select}
              >
                <option value="Expert">Expert</option>
                <option value="Advanced">Advanced</option>
                <option value="Intermediate">Intermediate</option>
              </select>
            </div>
          </div>
          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="skill-order" className={styles.label}>
                Display Order
              </label>
              <input
                id="skill-order"
                type="number"
                value={skillOrder}
                onChange={(e) => setSkillOrder(Number(e.target.value))}
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup} style={{ display: 'flex', alignItems: 'flex-end' }}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={skillVisible}
                  onChange={(e) => setSkillVisible(e.target.checked)}
                />
                <span>Visible on site</span>
              </label>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1rem' }}>
            <button type="button" onClick={() => setIsSkillModalOpen(false)} className={`${styles.btn} ${styles.btnSecondary}`}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={`${styles.btn} ${styles.btnPrimary}`}>
              {saving ? 'Saving...' : 'Save Skill'}
            </button>
          </div>
        </form>
      </AdminDialog>

      {/* AI Tool Modal */}
      <AdminDialog
        open={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        title={editingAI ? 'Edit AI Workflow Tool' : 'Add AI Workflow Tool'}
        maxWidth="540px"
      >
        {modalBanner && (
          <StatusBanner type={modalBanner.type} text={modalBanner.text} onDismiss={() => setModalBanner(null)} />
        )}
        <form onSubmit={handleSaveAI}>
          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="ai-name" className={styles.label}>
                Tool Name *
              </label>
              <input
                id="ai-name"
                type="text"
                value={aiName}
                onChange={(e) => setAiName(e.target.value)}
                className={styles.input}
                placeholder="e.g. Cursor, ChatGPT, Claude"
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="ai-icon" className={styles.label}>
                Technical Icon
              </label>
              <select
                id="ai-icon"
                value={aiIconName}
                onChange={(e) => setAiIconName(e.target.value)}
                className={styles.select}
              >
                {AI_ICON_OPTIONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="ai-tag" className={styles.label}>
              Focus Tag *
            </label>
            <input
              id="ai-tag"
              type="text"
              value={aiTag}
              onChange={(e) => setAiTag(e.target.value)}
              className={styles.input}
              placeholder="e.g. Scaffolding & Edge-Case Review"
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="ai-summary" className={styles.label}>
              Short Summary *
            </label>
            <input
              id="ai-summary"
              type="text"
              value={aiSummary}
              onChange={(e) => setAiSummary(e.target.value)}
              className={styles.input}
              placeholder="Concise summary..."
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="ai-details" className={styles.label}>
              Detailed Description
            </label>
            <textarea
              id="ai-details"
              value={aiDetails}
              onChange={(e) => setAiDetails(e.target.value)}
              className={styles.textarea}
              rows={3}
              placeholder="How this tool integrates with your manual engineering workflow..."
            />
          </div>
          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="ai-order" className={styles.label}>
                Display Order
              </label>
              <input
                id="ai-order"
                type="number"
                value={aiOrder}
                onChange={(e) => setAiOrder(Number(e.target.value))}
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup} style={{ display: 'flex', alignItems: 'flex-end' }}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={aiVisible}
                  onChange={(e) => setAiVisible(e.target.checked)}
                />
                <span>Visible on site</span>
              </label>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1rem' }}>
            <button type="button" onClick={() => setIsAIModalOpen(false)} className={`${styles.btn} ${styles.btnSecondary}`}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={`${styles.btn} ${styles.btnPrimary}`}>
              {saving ? 'Saving...' : 'Save Tool'}
            </button>
          </div>
        </form>
      </AdminDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={deleteTarget?.kind === 'skill' ? 'Delete Skill' : 'Delete AI Tool'}
        message={`Remove "${deleteTarget?.item.name || ''}" from the portfolio CMS?`}
        confirmLabel="Delete"
        busy={deleting}
      />
    </div>
  );
}
