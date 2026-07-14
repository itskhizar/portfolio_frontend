import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutGrid, List, Search, Loader2, AlertCircle,
  ArrowRight, ChevronRight, Calendar, FolderKanban, Plus, X,
  Trash2, PauseCircle, PlayCircle, TrendingUp, Users, Clock
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList, statusMatches } from '../../utils/apiHelpers';

/* ─── Status column definitions ───────────────────────────────────────── */
const COLUMNS = [
  { key: 'ACCEPTED',    label: 'Accepted',    short: 'Accept',   color: '#10b981', dot: 'bg-emerald-400', glow: 'shadow-emerald-500/20' },
  { key: 'INVOICED',    label: 'Invoiced',    short: 'Invoice',  color: '#a78bfa', dot: 'bg-violet-400',  glow: 'shadow-violet-500/20' },
  { key: 'IN_PROGRESS', label: 'In Progress', short: 'Active',   color: '#22d3ee', dot: 'bg-cyan-400',    glow: 'shadow-cyan-500/20' },
  { key: 'ON_HOLD',     label: 'On Hold',     short: 'Paused',   color: '#f59e0b', dot: 'bg-amber-400',   glow: 'shadow-amber-500/20' },
  { key: 'TESTING',     label: 'Testing',     short: 'QA',       color: '#fb923c', dot: 'bg-orange-400',  glow: 'shadow-orange-500/20' },
  { key: 'DELIVERY',    label: 'Delivery',    short: 'Deploy',   color: '#60a5fa', dot: 'bg-blue-400',    glow: 'shadow-blue-500/20' },
  { key: 'COMPLETED',   label: 'Completed',   short: 'Done',     color: '#34d399', dot: 'bg-teal-400',    glow: 'shadow-teal-500/20' },
];

const FLOW_COLUMNS = COLUMNS.filter(c => c.key !== 'ON_HOLD');

/* ─── Mini progress bar ────────────────────────────────────────────────── */
const Bar = ({ pct, color }) => (
  <div className="w-full bg-white/5 rounded-full h-1">
    <div
      className="h-1 rounded-full transition-all duration-700"
      style={{ width: `${Math.min(100, pct || 0)}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }}
    />
  </div>
);

/* ─── Kanban project card ───────────────────────────────────────────────── */
const KanbanCard = ({ project, onStatusChange, onDelete }) => {
  const [moving, setMoving]   = useState(false);
  const [holding, setHolding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { addToast } = useToast();

  const isOnHold = statusMatches('ON_HOLD', project.status);
  const colIdx   = FLOW_COLUMNS.findIndex(c => statusMatches(c.key, project.status));
  const nextCol  = isOnHold ? null : FLOW_COLUMNS[colIdx + 1];
  const curCol   = COLUMNS.find(c => statusMatches(c.key, project.status));

  const advance = async e => {
    e.preventDefault();
    if (!nextCol) return;
    setMoving(true);
    try {
      await api.patch(`/client-projects/${project.id}`, { status: nextCol.key });
      onStatusChange(project.id, nextCol.key);
      addToast(`Moved to ${nextCol.label}`, 'success');
    } catch { addToast('Failed to update status.', 'error'); }
    finally { setMoving(false); }
  };

  const toggleHold = async e => {
    e.preventDefault(); e.stopPropagation();
    setHolding(true);
    const newStatus = isOnHold ? 'IN_PROGRESS' : 'ON_HOLD';
    try {
      await api.patch(`/client-projects/${project.id}`, { status: newStatus });
      onStatusChange(project.id, newStatus);
      addToast(`Project set to ${isOnHold ? 'In Progress' : 'On Hold'}`, 'success');
    } catch { addToast('Failed to update hold status.', 'error'); }
    finally { setHolding(false); }
  };

  const handleDelete = async e => {
    e.preventDefault(); e.stopPropagation();
    if (!window.confirm(`Delete "${project.project_title || project.title}"?`)) return;
    setDeleting(true);
    try {
      await api.delete(`/client-projects/${project.id}`);
      onDelete(project.id);
      addToast('Project deleted.', 'success');
    } catch { addToast('Failed to delete project.', 'error'); }
    finally { setDeleting(false); }
  };

  return (
    <Link
      to={`/admin/projects/${project.id}`}
      className="block bg-white/3 hover:bg-white/6 border border-white/8 hover:border-white/18 rounded-xl p-3 transition-all duration-200 group"
    >
      {/* Title row */}
      <div className="flex items-start justify-between gap-1 mb-2">
        <h4 className="text-[11px] font-bold text-slate-200 group-hover:text-white leading-tight line-clamp-2 flex-1 transition">
          {project.project_title || project.title}
        </h4>
        <div className="flex items-center gap-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={toggleHold} disabled={holding}
            className={`p-1 rounded-md transition-all ${isOnHold ? 'text-amber-400 hover:bg-emerald-500/15 hover:text-emerald-400' : 'text-slate-600 hover:bg-amber-500/15 hover:text-amber-400'}`}
            title={isOnHold ? 'Resume' : 'Pause'}
          >
            {holding ? <Loader2 className="w-3 h-3 animate-spin" /> : isOnHold ? <PlayCircle className="w-3 h-3" /> : <PauseCircle className="w-3 h-3" />}
          </button>
          <button
            onClick={handleDelete} disabled={deleting}
            className="p-1 rounded-md text-slate-600 hover:bg-red-500/15 hover:text-red-400 transition-all"
            title="Delete"
          >
            {deleting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
          </button>
          <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-slate-400 transition" />
        </div>
      </div>

      {/* Client */}
      <div className="flex items-center gap-1.5 mb-2">
        <div className="w-4 h-4 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0">
          {project.client?.full_name?.charAt(0)?.toUpperCase() || '?'}
        </div>
        <span className="text-[10px] text-slate-500 truncate">{project.client?.full_name || 'Unknown'}</span>
      </div>

      {/* Progress */}
      <Bar pct={project.completion_percentage} color={curCol?.color || '#22d3ee'} />
      <div className="flex items-center justify-between mt-1">
        <span className="text-[9px] text-slate-600">{project.completion_percentage || 0}%</span>
        {project.end_date && (
          <span className="text-[9px] text-slate-600 flex items-center gap-0.5">
            <Calendar className="w-2 h-2" />
            {new Date(project.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>

      {/* Advance / Hold badges */}
      {isOnHold ? (
        <div className="mt-2 flex items-center justify-center gap-1 text-[9px] font-bold text-amber-400 bg-amber-500/8 border border-amber-500/20 rounded-lg py-1">
          <PauseCircle className="w-2.5 h-2.5" /> Paused
        </div>
      ) : nextCol ? (
        <button
          onClick={advance} disabled={moving}
          className="mt-2 w-full flex items-center justify-center gap-1 text-[9px] font-bold border border-white/8 hover:border-cyan-500/30 rounded-lg py-1 text-slate-600 hover:text-cyan-400 hover:bg-cyan-500/5 transition-all"
        >
          {moving ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <ArrowRight className="w-2.5 h-2.5" />}
          → {nextCol.short}
        </button>
      ) : (
        <div className="mt-2 flex items-center justify-center gap-1 text-[9px] font-bold text-teal-400 bg-teal-500/8 border border-teal-500/20 rounded-lg py-1">
          ✓ Done
        </div>
      )}
    </Link>
  );
};

/* ─── List view ─────────────────────────────────────────────────────────── */
const ListView = ({ projects, onStatusChange, onDelete }) => (
  <div className="bg-white/3 border border-white/8 rounded-2xl overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="border-b border-white/8">
          <tr>
            {['Project', 'Client', 'Status', 'Progress', 'End Date', ''].map(h => (
              <th key={h} className="text-left py-3 px-4 text-[10px] font-bold text-slate-600 uppercase tracking-widest">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {projects.map(p => {
            const col = COLUMNS.find(c => statusMatches(c.key, p.status));
            return (
              <tr key={p.id} className="hover:bg-white/3 transition group">
                <td className="py-3 px-4">
                  <Link to={`/admin/projects/${p.id}`} className="text-sm font-semibold text-slate-300 group-hover:text-white transition">
                    {p.project_title || p.title}
                  </Link>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                      {p.client?.full_name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <span className="text-xs text-slate-400">{p.client?.full_name || '—'}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  {col && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border flex items-center gap-1.5 w-fit"
                      style={{ color: col.color, background: `${col.color}12`, borderColor: `${col.color}30` }}>
                      <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: col.color }} />
                      {col.label}
                    </span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2 min-w-28">
                    <div className="flex-1"><Bar pct={p.completion_percentage} color={col?.color || '#22d3ee'} /></div>
                    <span className="text-[10px] text-slate-500 flex-shrink-0">{p.completion_percentage || 0}%</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-xs text-slate-500">{p.end_date ? new Date(p.end_date).toLocaleDateString() : '—'}</td>
                <td className="py-3 px-4">
                  <Link to={`/admin/projects/${p.id}`} className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 opacity-0 group-hover:opacity-100 transition flex items-center gap-1">
                    Open <ChevronRight className="w-3 h-3" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

/* ─── Main component ─────────────────────────────────────────────────────── */
export default function AdminProjects() {
  const [projects, setProjects]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [view, setView]           = useState('kanban');
  const [search, setSearch]       = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [clients, setClients]     = useState([]);
  const [creating, setCreating]   = useState(false);
  const [createForm, setCreateForm] = useState({
    project_title: '', client_id: '', description: '', status: 'ACCEPTED'
  });
  const { addToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/client-projects?limit=200&sortBy=created_at&sortOrder=DESC');
      setProjects(unwrapList(res));
    } catch { addToast('Failed to load projects.', 'error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    api.get('/users').then(res => {
      const users = unwrapList(res);
      setClients(users.filter(u => u.role === 'client'));
    }).catch(() => {});
  }, []);

  const createProject = async e => {
    e.preventDefault();
    if (!createForm.project_title || !createForm.client_id) {
      addToast('Title and client are required.', 'warning');
      return;
    }
    setCreating(true);
    try {
      await api.post('/client-projects', createForm);
      addToast('Project created.', 'success');
      setShowCreate(false);
      setCreateForm({ project_title: '', client_id: '', description: '', status: 'ACCEPTED' });
      load();
    } catch { addToast('Failed to create project.', 'error'); }
    finally { setCreating(false); }
  };

  const handleStatusChange = (id, newStatus) =>
    setProjects(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));

  const handleDelete = id =>
    setProjects(prev => prev.filter(p => p.id !== id));

  const filtered = projects.filter(p => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (p.project_title || p.title || '').toLowerCase().includes(q) ||
      (p.client?.full_name || '').toLowerCase().includes(q)
    );
  });

  /* Stats for header */
  const totalActive    = projects.filter(p => statusMatches('IN_PROGRESS', p.status)).length;
  const totalCompleted = projects.filter(p => statusMatches('COMPLETED', p.status)).length;
  const totalOnHold    = projects.filter(p => statusMatches('ON_HOLD', p.status)).length;

  return (
    <div className="space-y-5 h-full flex flex-col">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-cyan-400" />
            Project Pipeline
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">{projects.length} total · {totalActive} active · {totalCompleted} done · {totalOnHold} paused</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 rounded-xl text-xs font-bold hover:bg-cyan-500/30 transition"
          >
            <Plus className="w-3.5 h-3.5" /> New Project
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="pl-8 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 w-44 transition-all"
            />
          </div>
          {/* View toggle */}
          <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            {[{ mode: 'kanban', icon: LayoutGrid }, { mode: 'list', icon: List }].map(({ mode, icon: Icon }) => (
              <button
                key={mode} onClick={() => setView(mode)}
                className={`p-2.5 transition-all ${view === mode ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Status summary strip ── */}
      {!loading && projects.length > 0 && (
        <div className="flex gap-2 flex-wrap flex-shrink-0">
          {COLUMNS.map(col => {
            const count = projects.filter(p => statusMatches(col.key, p.status)).length;
            return (
              <div
                key={col.key}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold"
                style={{ color: col.color, background: `${col.color}10`, borderColor: `${col.color}25` }}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                {col.short}
                <span className="ml-1 opacity-70">{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Content area ── */}
      <div className="flex-1 min-h-0">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loader2 className="w-7 h-7 text-cyan-400 animate-spin mx-auto mb-2" />
              <p className="text-slate-500 text-xs">Loading projects...</p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-3">
            <AlertCircle className="w-8 h-8 text-slate-600" />
            <div className="text-slate-500 font-medium text-sm">No projects found</div>
          </div>
        ) : view === 'kanban' ? (

          /* ── Kanban: CSS grid auto-fits all 7 columns to fill available width ── */
          <div
            className="grid gap-3 h-full"
            style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}
          >
            {COLUMNS.map(col => {
              const colProjects = filtered.filter(p => statusMatches(col.key, p.status));
              return (
                <div
                  key={col.key}
                  className="flex flex-col rounded-2xl border overflow-hidden"
                  style={{
                    background: `${col.color}06`,
                    borderColor: `${col.color}20`,
                  }}
                >
                  {/* Column header */}
                  <div
                    className="flex items-center gap-1.5 px-3 py-2.5 border-b flex-shrink-0"
                    style={{ borderColor: `${col.color}20`, background: `${col.color}10` }}
                  >
                    <span className={`w-2 h-2 rounded-full ${col.dot} animate-pulse flex-shrink-0`} />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider truncate" style={{ color: col.color }}>
                      {col.label}
                    </span>
                    <span
                      className="ml-auto text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0"
                      style={{ color: col.color, background: `${col.color}20` }}
                    >
                      {colProjects.length}
                    </span>
                  </div>

                  {/* Cards list */}
                  <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar" style={{ maxHeight: 'calc(100vh - 280px)' }}>
                    {colProjects.length === 0 ? (
                      <div
                        className="h-20 flex items-center justify-center rounded-xl border border-dashed text-[10px]"
                        style={{ borderColor: `${col.color}20`, color: `${col.color}60` }}
                      >
                        Empty
                      </div>
                    ) : (
                      colProjects.map(p => (
                        <KanbanCard
                          key={p.id}
                          project={p}
                          onStatusChange={handleStatusChange}
                          onDelete={handleDelete}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        ) : (
          <ListView projects={filtered} onStatusChange={handleStatusChange} onDelete={handleDelete} />
        )}
      </div>

      {/* ── Create Project Modal ── */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <form
            onSubmit={createProject}
            className="bg-[#0d1a2d] border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-white font-bold text-base flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyan-400" /> New Project
              </h3>
              <button type="button" onClick={() => setShowCreate(false)} className="text-slate-500 hover:text-white transition">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required placeholder="Project title"
              value={createForm.project_title}
              onChange={e => setCreateForm(f => ({ ...f, project_title: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 transition"
            />
            <select
              required value={createForm.client_id}
              onChange={e => setCreateForm(f => ({ ...f, client_id: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/40 transition"
            >
              <option value="">Select client</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.name || c.full_name} ({c.email})</option>
              ))}
            </select>
            <select
              value={createForm.status}
              onChange={e => setCreateForm(f => ({ ...f, status: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/40 transition"
            >
              {COLUMNS.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
            <textarea
              placeholder="Description (optional)" rows={3}
              value={createForm.description}
              onChange={e => setCreateForm(f => ({ ...f, description: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 resize-none focus:outline-none focus:border-cyan-500/40 transition"
            />
            <button
              type="submit" disabled={creating}
              className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl py-2.5 text-sm font-bold flex items-center justify-center gap-2 transition"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Create Project
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
