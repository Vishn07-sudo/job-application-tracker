import { useCallback, useEffect, useMemo, useState } from 'react';
import { jobsApi } from './api.js';
import './App.css';

const STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];

function getLocalDate() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;
  return new Date(today.getTime() - offset).toISOString().slice(0, 10);
}

function formatDate(value) {
  if (!value) return '—';
  const datePart = String(value).slice(0, 10);
  const date = new Date(`${datePart}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function getInitials(company = '') {
  return company
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'CO';
}

function StatCard({ label, value, detail, icon, tone }) {
  return (
    <article className={`stat-card ${tone}`}>
      <div className="stat-topline">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" aria-hidden="true">{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-detail">{detail}</div>
    </article>
  );
}

function JobForm({ job, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    company: job?.company || '',
    role: job?.role || '',
    location: job?.location || '',
    status: job?.status || 'Applied',
    appliedDate: job?.appliedDate ? String(job.appliedDate).slice(0, 10) : getLocalDate(),
    notes: job?.notes || '',
  }));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    const company = form.company.trim();
    const role = form.role.trim();

    if (!company) {
      setFormError('Company name is required.');
      return;
    }
    if (!role) {
      setFormError('Job role is required.');
      return;
    }

    setFormError('');
    setSaving(true);
    try {
      await onSave({ ...form, company, role });
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">APPLICATION DETAILS</p>
            <h2 id="form-title">{job ? 'Edit application' : 'Add an application'}</h2>
            <p className="modal-subtitle">Keep the details accurate so you can track every opportunity.</p>
          </div>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Close form">×</button>
        </div>

        <form className="job-form" onSubmit={submit}>
          <div className="form-grid">
            <label className="field">
              <span>Company <b>*</b></span>
              <input name="company" value={form.company} onChange={updateField} placeholder="e.g. Frigga Cloud" maxLength="100" autoFocus />
            </label>
            <label className="field">
              <span>Job role <b>*</b></span>
              <input name="role" value={form.role} onChange={updateField} placeholder="e.g. Software Developer Intern" maxLength="100" />
            </label>
            <label className="field">
              <span>Location</span>
              <input name="location" value={form.location} onChange={updateField} placeholder="e.g. Hyderabad / Remote" maxLength="100" />
            </label>
            <label className="field">
              <span>Status</span>
              <select name="status" value={form.status} onChange={updateField}>
                {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Date applied</span>
              <input type="date" name="appliedDate" value={form.appliedDate} onChange={updateField} required />
            </label>
            <label className="field field-wide">
              <span>Notes</span>
              <textarea name="notes" value={form.notes} onChange={updateField} rows="3" maxLength="1000" placeholder="Add a recruiter contact, next step, or reminder..." />
              <small>{form.notes.length}/1000 characters</small>
            </label>
          </div>

          {formError && <p className="inline-error" role="alert">{formError}</p>}
          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose} disabled={saving}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : job ? 'Save changes' : 'Add application'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function JobRow({ job, onEdit, onDelete }) {
  return (
    <tr>
      <td>
        <div className="company-cell">
          <div className="company-avatar">{getInitials(job.company)}</div>
          <div className="company-info">
            <strong>{job.company}</strong>
            <span>{job.location || 'Location not specified'}</span>
          </div>
        </div>
      </td>
      <td className="role-cell">{job.role}</td>
      <td><span className={`status-pill status-${job.status.toLowerCase()}`}>{job.status}</span></td>
      <td className="date-cell">{formatDate(job.appliedDate)}</td>
      <td>
        <div className="row-actions">
          <button className="icon-button" type="button" onClick={() => onEdit(job)} aria-label={`Edit ${job.company} application`} title="Edit">✎</button>
          <button className="icon-button delete-action" type="button" onClick={() => onDelete(job)} aria-label={`Delete ${job.company} application`} title="Delete">⌫</button>
        </div>
      </td>
    </tr>
  );
}

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [pageError, setPageError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [toast, setToast] = useState('');

  const loadJobs = useCallback(async () => {
    try {
      const data = await jobsApi.getAll();
      setJobs(data);
      setHasLoaded(true);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    jobsApi.getAll()
      .then((data) => {
        if (!active) return;
        setJobs(data);
        setHasLoaded(true);
      })
      .catch((error) => {
        if (active) setPageError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timeoutId = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  const counts = useMemo(() => ({
    total: jobs.length,
    applied: jobs.filter((job) => job.status === 'Applied').length,
    interviews: jobs.filter((job) => job.status === 'Interview').length,
    selected: jobs.filter((job) => job.status === 'Selected').length,
  }), [jobs]);

  const visibleJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
      const matchesSearch = !query || [job.company, job.role, job.location, job.notes]
        .some((value) => value?.toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [jobs, search, statusFilter]);

  function openCreateForm() {
    setEditingJob(null);
    setShowForm(true);
  }

  function openEditForm(job) {
    setEditingJob(job);
    setShowForm(true);
  }

  async function saveJob(payload) {
    setPageError('');
    if (editingJob) {
      await jobsApi.update(editingJob._id, payload);
      setToast('Application updated successfully.');
    } else {
      await jobsApi.create(payload);
      setToast('Application added successfully.');
    }
    setShowForm(false);
    setEditingJob(null);
    await loadJobs();
  }

  async function deleteJob(job) {
    const confirmed = window.confirm(`Delete the ${job.role} application at ${job.company}? This cannot be undone.`);
    if (!confirmed) return;

    setPageError('');
    try {
      await jobsApi.remove(job._id);
      setToast('Application deleted.');
      await loadJobs();
    } catch (error) {
      setPageError(error.message);
    }
  }

  async function retryLoadJobs() {
    setPageError('');
    setLoading(true);
    await loadJobs();
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Trackr home">
          <span className="brand-mark"><span></span><span></span><span></span></span>
          <span>trackr<span className="brand-period">.</span></span>
        </a>
        <div className="topbar-right">
          <span className="topbar-caption">YOUR CAREER WORKSPACE</span>
          <div className="profile-avatar" title="Your workspace">VT</div>
        </div>
      </header>

      <main className="main-content" id="top">
        <section className="welcome-row">
          <div>
            <p className="eyebrow">JOB SEARCH DASHBOARD</p>
            <h1>Keep your next move <span>in motion.</span></h1>
            <p className="welcome-copy">One clear view of every opportunity, conversation, and next step.</p>
          </div>
          <button className="button button-primary add-button" type="button" onClick={openCreateForm}>
            <span className="plus-icon">＋</span> Add application
          </button>
        </section>

        <section className="stats-grid" aria-label="Application summary">
          <StatCard label="TOTAL APPLICATIONS" value={counts.total} detail="All opportunities tracked" icon="▤" tone="stat-violet" />
          <StatCard label="APPLIED" value={counts.applied} detail="Waiting for a response" icon="◷" tone="stat-blue" />
          <StatCard label="INTERVIEWS" value={counts.interviews} detail="Conversations in progress" icon="↗" tone="stat-amber" />
          <StatCard label="OFFERS" value={counts.selected} detail="Positive outcomes" icon="✦" tone="stat-green" />
        </section>

        <section className="applications-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">YOUR PIPELINE</p>
              <h2>Applications <span className="count-bubble">{jobs.length}</span></h2>
            </div>
            <div className="panel-tools">
              <label className="search-box">
                <span aria-hidden="true">⌕</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search applications" aria-label="Search applications" />
                {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
              </label>
              <label className="filter-select-wrap">
                <span className="sr-only">Filter by status</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option value="All">All statuses</option>
                  {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
            </div>
          </div>

          {pageError && (
            <div className="error-banner" role="alert">
              <span>{pageError}</span>
              <button type="button" onClick={retryLoadJobs}>Retry</button>
            </div>
          )}

          {loading ? (
            <div className="loading-state"><span className="spinner"></span><p>Loading your applications...</p></div>
          ) : !hasLoaded ? (
            <div className="empty-state">
              <h3>Could not load applications</h3>
              <p>Check your connection and try again.</p>
            </div>
          ) : visibleJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <h3>{jobs.length === 0 ? 'Your tracker starts here' : 'No matching applications'}</h3>
              <p>{jobs.length === 0 ? 'Add your first job application and keep every follow-up in one place.' : 'Try another search term or change the status filter.'}</p>
              {jobs.length === 0
                ? <button className="button button-primary" type="button" onClick={openCreateForm}>＋ Add your first application</button>
                : <button className="button button-quiet" type="button" onClick={() => { setSearch(''); setStatusFilter('All'); }}>Clear filters</button>}
            </div>
          ) : (
            <div className="table-scroll">
              <table className="applications-table">
                <thead>
                  <tr><th>COMPANY</th><th>POSITION</th><th>STATUS</th><th>DATE APPLIED</th><th><span className="sr-only">Actions</span></th></tr>
                </thead>
                <tbody>
                  {visibleJobs.map((job) => (
                    <JobRow key={job._id} job={job} onEdit={openEditForm} onDelete={deleteJob} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="panel-footer">
            <span>{hasLoaded ? <>Showing <strong>{visibleJobs.length}</strong> of <strong>{jobs.length}</strong> applications</> : 'Application list unavailable'}</span>
            <span className="sync-label"><span></span> {hasLoaded ? 'Synced with your database' : 'Not synced'}</span>
          </div>
        </section>

        <footer className="app-footer">
          <span>Trackr · Job Application Tracker</span>
          <span>Stay organized. Keep moving forward.</span>
        </footer>
      </main>

      {showForm && <JobForm job={editingJob} onClose={() => setShowForm(false)} onSave={saveJob} />}
      {toast && <div className="toast" role="status">✓ {toast}</div>}
    </div>
  );
}
