'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, ExternalLink, RefreshCw } from 'lucide-react';
import { ExperienceRecord } from '@/lib/supabase/types';
import { AdminDialog } from '@/components/dashboard/AdminDialog';
import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';
import { StatusBanner } from '@/components/dashboard/StatusBanner';
import styles from '../dashboard.module.css';

export default function ExperienceManagementPage() {
  const [items, setItems] = useState<ExperienceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | ExperienceRecord['type']>('all');
  const [pageBanner, setPageBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [modalBanner, setModalBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExperienceRecord | null>(null);
  const [type, setType] = useState<ExperienceRecord['type']>('experience');
  const [title, setTitle] = useState('');
  const [roleOrDegree, setRoleOrDegree] = useState('');
  const [institution, setInstitution] = useState('');
  const [dateRange, setDateRange] = useState('');
  const [description, setDescription] = useState('');
  const [certUrl, setCertUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isVisible, setIsVisible] = useState(true);

  const [deleteCandidate, setDeleteCandidate] = useState<ExperienceRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/experiences');
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to load milestones.');
      setItems(json.data || []);
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load milestones.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const openModal = (item?: ExperienceRecord) => {
    if (item) {
      setEditingItem(item);
      setType(item.type);
      setTitle(item.title);
      setRoleOrDegree(item.role_or_degree || '');
      setInstitution(item.institution || '');
      setDateRange(item.date_range);
      setDescription(item.description);
      setCertUrl(item.cert_url || '');
      setDisplayOrder(item.display_order || 1);
      setIsVisible(item.is_visible);
    } else {
      setEditingItem(null);
      setType(filterType === 'all' ? 'experience' : filterType);
      setTitle('');
      setRoleOrDegree('');
      setInstitution('');
      setDateRange('');
      setDescription('');
      setCertUrl('');
      setDisplayOrder(items.length + 1);
      setIsVisible(true);
    }
    setModalBanner(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setModalBanner(null);

    const payload = {
      id: editingItem?.id,
      type,
      title: title.trim(),
      role_or_degree: roleOrDegree.trim(),
      institution: institution.trim(),
      date_range: dateRange.trim(),
      description: description.trim(),
      cert_url: certUrl.trim(),
      display_order: Number(displayOrder),
      is_visible: isVisible,
    };

    try {
      const res = await fetch('/api/admin/experiences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to save milestone.');

      setIsModalOpen(false);
      setPageBanner({ type: 'success', text: `Milestone "${title.trim()}" saved.` });
      await fetchItems();
    } catch (err: unknown) {
      setModalBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error saving milestone.',
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteCandidate) return;
    setDeleting(true);
    try {
      const res = await fetch('/api/admin/experiences', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: deleteCandidate.id }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || 'Delete failed.');
      setItems((prev) => prev.filter((i) => i.id !== deleteCandidate.id));
      setPageBanner({ type: 'success', text: `Removed "${deleteCandidate.title}".` });
      setDeleteCandidate(null);
    } catch (err: unknown) {
      setPageBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not delete record.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredItems = filterType === 'all' ? items : items.filter((i) => i.type === filterType);

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Experience &amp; Education Milestones</h2>
          <p className={styles.pageSubtitle}>
            Manage fellowships, industry roles, academic programs, and verified diplomas.
          </p>
        </div>
        <button type="button" onClick={() => openModal()} className={`${styles.btn} ${styles.btnPrimary}`}>
          <Plus size={16} aria-hidden="true" />
          <span>Add Milestone</span>
        </button>
      </div>

      {pageBanner && (
        <StatusBanner
          type={pageBanner.type}
          text={pageBanner.text}
          onDismiss={() => setPageBanner(null)}
        />
      )}

      {/* Filter Tabs */}
      <div className={styles.filterGroup} style={{ marginBottom: '1.25rem' }} role="group" aria-label="Filter milestones by type">
        <button
          type="button"
          onClick={() => setFilterType('all')}
          aria-pressed={filterType === 'all'}
          className={`${styles.btn} ${filterType === 'all' ? styles.btnPrimary : styles.btnSecondary}`}
        >
          All ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType('experience')}
          aria-pressed={filterType === 'experience'}
          className={`${styles.btn} ${filterType === 'experience' ? styles.btnPrimary : styles.btnSecondary}`}
        >
          Experience ({items.filter((i) => i.type === 'experience').length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType('education')}
          aria-pressed={filterType === 'education'}
          className={`${styles.btn} ${filterType === 'education' ? styles.btnPrimary : styles.btnSecondary}`}
        >
          Education ({items.filter((i) => i.type === 'education').length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType('certification')}
          aria-pressed={filterType === 'certification'}
          className={`${styles.btn} ${filterType === 'certification' ? styles.btnPrimary : styles.btnSecondary}`}
        >
          Certifications ({items.filter((i) => i.type === 'certification').length})
        </button>
      </div>

      {loading ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>Loading timeline records...</div>
        </div>
      ) : loadError ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>
            <p>{loadError}</p>
            <button type="button" onClick={fetchItems} className={`${styles.btn} ${styles.btnSecondary}`}>
              <RefreshCw size={15} aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className={styles.card}>
          <div className={styles.statePanel}>No milestones match this category filter.</div>
        </div>
      ) : (
        <>
          <div className={`${styles.card} ${styles.desktopTableWrap}`} style={{ padding: 0, overflow: 'hidden' }}>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th style={{ width: '64px' }}>Order</th>
                    <th>Program / Organization</th>
                    <th>Role / Degree</th>
                    <th>Dates</th>
                    <th>Type</th>
                    <th>Certificate</th>
                    <th style={{ textAlign: 'end' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          #{item.display_order}
                        </span>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--text-primary)', fontSize: '0.88rem' }}>{item.title}</strong>
                        {item.institution && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{item.institution}</div>
                        )}
                      </td>
                      <td>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{item.role_or_degree}</span>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                          {item.date_range}
                        </span>
                      </td>
                      <td>
                        <span className={`${styles.badge} ${styles.badgeAccent}`}>{item.type}</span>
                      </td>
                      <td>
                        {item.cert_url ? (
                          <a
                            href={item.cert_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'var(--accent-primary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.78rem', fontWeight: 600 }}
                          >
                            <span>View</span>
                            <ExternalLink size={12} aria-hidden="true" />
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>None</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'end' }}>
                        <div style={{ display: 'inline-flex', gap: '0.45rem' }}>
                          <button
                            type="button"
                            onClick={() => openModal(item)}
                            className={`${styles.btn} ${styles.btnSecondary} ${styles.iconBtn}`}
                            aria-label={`Edit ${item.title}`}
                          >
                            <Edit size={15} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteCandidate(item)}
                            className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                            aria-label={`Delete ${item.title}`}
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
            {filteredItems.map((item) => (
              <div key={item.id} className={styles.card} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      #{item.display_order} · {item.date_range}
                    </span>
                    <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.94rem', marginTop: '0.15rem' }}>
                      {item.title}
                    </strong>
                    {item.role_or_degree && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.role_or_degree}</span>
                    )}
                  </div>
                  <span className={`${styles.badge} ${styles.badgeAccent}`}>{item.type}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.45rem' }}>
                  <button
                    type="button"
                    onClick={() => openModal(item)}
                    className={`${styles.btn} ${styles.btnSecondary}`}
                  >
                    <Edit size={14} aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteCandidate(item)}
                    className={`${styles.btn} ${styles.btnDanger} ${styles.iconBtn}`}
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <AdminDialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Milestone' : 'Add New Milestone'}
        maxWidth="620px"
      >
        {modalBanner && (
          <StatusBanner type={modalBanner.type} text={modalBanner.text} onDismiss={() => setModalBanner(null)} />
        )}
        <form onSubmit={handleSave}>
          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="exp-type" className={styles.label}>
                Category Type *
              </label>
              <select
                id="exp-type"
                value={type}
                onChange={(e) => setType(e.target.value as ExperienceRecord['type'])}
                className={styles.select}
              >
                <option value="experience">Professional Experience</option>
                <option value="education">Academic Education</option>
                <option value="certification">Certification / Diploma</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="exp-title" className={styles.label}>
                Title / Initiative *
              </label>
              <input
                id="exp-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={styles.input}
                placeholder="e.g. DEPI, Mansoura University"
                required
              />
            </div>
          </div>

          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="exp-role" className={styles.label}>
                Role / Degree Title
              </label>
              <input
                id="exp-role"
                type="text"
                value={roleOrDegree}
                onChange={(e) => setRoleOrDegree(e.target.value)}
                className={styles.input}
                placeholder="e.g. Frontend Development Fellow"
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="exp-inst" className={styles.label}>
                Institution / Entity
              </label>
              <input
                id="exp-inst"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className={styles.input}
                placeholder="e.g. T-Square Academy, MCIT"
              />
            </div>
          </div>

          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="exp-date" className={styles.label}>
                Date Range *
              </label>
              <input
                id="exp-date"
                type="text"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className={styles.input}
                placeholder="e.g. Jul 2025 - Dec 2025"
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="exp-cert" className={styles.label}>
                Certificate URL / PDF Path
              </label>
              <input
                id="exp-cert"
                type="text"
                value={certUrl}
                onChange={(e) => setCertUrl(e.target.value)}
                className={styles.input}
                placeholder="/Files/certificate.pdf"
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="exp-desc" className={styles.label}>
              Description Narrative
            </label>
            <textarea
              id="exp-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={styles.textarea}
              rows={3}
              placeholder="Key accomplishments and core responsibilities..."
            />
          </div>

          <div className={styles.formGrid2}>
            <div className={styles.formGroup}>
              <label htmlFor="exp-order" className={styles.label}>
                Display Order
              </label>
              <input
                id="exp-order"
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup} style={{ display: 'flex', alignItems: 'flex-end' }}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={isVisible}
                  onChange={(e) => setIsVisible(e.target.checked)}
                />
                <span>Visible in timeline</span>
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1rem' }}>
            <button type="button" onClick={() => setIsModalOpen(false)} className={`${styles.btn} ${styles.btnSecondary}`}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={`${styles.btn} ${styles.btnPrimary}`}>
              {saving ? 'Saving...' : 'Save Milestone'}
            </button>
          </div>
        </form>
      </AdminDialog>

      <ConfirmDialog
        open={Boolean(deleteCandidate)}
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={confirmDelete}
        title="Delete Milestone"
        message={`Permanently remove "${deleteCandidate?.title || ''}"?`}
        confirmLabel="Delete"
        busy={deleting}
      />
    </div>
  );
}
