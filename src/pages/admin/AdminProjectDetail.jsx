import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, BarChart2, Milestone, FolderOpen, Bell, FileText,
  MessageSquare, Plus, Upload, Check, X, Loader2, AlertCircle,
  Download, Star, Trash2, Send, Edit3, Save, Calendar, DollarSign,
  TrendingUp, CheckCircle2, Clock, AlertTriangle, Zap
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList, unwrapData } from '../../utils/apiHelpers';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';
const labelCls = 'block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5';

const TABS = [
  { key: 'overview',    label: 'Overview',   icon: BarChart2 },
  { key: 'milestones', label: 'Milestones',  icon: Milestone },
  { key: 'files',      label: 'Files',       icon: FolderOpen },
  { key: 'updates',    label: 'Updates',     icon: Bell },
  { key: 'invoices',   label: 'Invoices',    icon: FileText },
  { key: 'messages',   label: 'Messages',    icon: MessageSquare },
];

const STATUS_OPTS = ['ACCEPTED','INVOICED','IN_PROGRESS','TESTING','DELIVERY','COMPLETED','ON_HOLD'];

const STATUS_STYLE = {
  ACCEPTED:    { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  INVOICED:    { bg: 'bg-violet-500/10',  text: 'text-violet-400',  border: 'border-violet-500/20'  },
  IN_PROGRESS: { bg: 'bg-cyan-500/10',    text: 'text-cyan-400',    border: 'border-cyan-500/20'    },
  TESTING:     { bg: 'bg-orange-500/10',  text: 'text-orange-400',  border: 'border-orange-500/20'  },
  DELIVERY:    { bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/20'    },
  COMPLETED:   { bg: 'bg-teal-500/10',    text: 'text-teal-400',    border: 'border-teal-500/20'    },
  ON_HOLD:     { bg: 'bg-slate-500/10',   text: 'text-slate-400',   border: 'border-slate-500/20'   },
};

const fmt = (n) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase().replace(/ /g, '_');
  const s = STATUS_STYLE[key] || { bg: 'bg-white/5', text: 'text-slate-400', border: 'border-white/10' };
  return (
    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${s.bg} ${s.text} ${s.border}`}>
      {key.replace(/_/g, ' ')}
    </span>
  );
}

/* ─── TAB: Overview ─────────────────────────────────────────── */
const OverviewTab = ({ project, onSave }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    admin_notes: project.admin_notes || '',
    completion_percentage: project.completion_percentage || 0,
    agreed_amount: project.agreed_amount != null ? Number(project.agreed_amount) : '',
    start_date: project.start_date ? new Date(project.start_date).toISOString().slice(0, 10) : '',
    end_date: project.end_date ? new Date(project.end_date).toISOString().slice(0, 10) : '',
  });
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  // Reset form when project changes or edit is cancelled
  useEffect(() => {
    setForm({
      admin_notes: project.admin_notes || '',
      completion_percentage: project.completion_percentage || 0,
      agreed_amount: project.agreed_amount != null ? Number(project.agreed_amount) : '',
      start_date: project.start_date ? new Date(project.start_date).toISOString().slice(0, 10) : '',
      end_date: project.end_date ? new Date(project.end_date).toISOString().slice(0, 10) : '',
    });
  }, [project, editing]);

  const save = async () => {
    setSaving(true);
    try {
      const payload = {
        admin_notes: form.admin_notes,
        completion_percentage: form.completion_percentage,
        agreed_amount: form.agreed_amount === '' ? null : Number(form.agreed_amount),
        start_date: form.start_date ? new Date(form.start_date).toISOString() : null,
        end_date: form.end_date ? new Date(form.end_date).toISOString() : null,
      };
      await api.patch(`/client-projects/${project.id}`, payload);
      addToast('Project updated.', 'success');
      onSave({ ...project, ...payload });
      setEditing(false);
    } catch { 
      addToast('Update failed.', 'error'); 
    } finally { 
      setSaving(false); 
    }
  };

  const pct = project.completion_percentage || 0;

  return (
    <div className="space-y-5">
      {/* Info Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {[
          ['Client', project.client?.full_name || '—', 'text-slate-200'],
          ['Email', project.client?.email || '—', 'text-cyan-400'],
          ['Category', project.request?.service_category?.name || project.service_category?.name || '—', 'text-slate-200'],
          ['Agreed Amount', project.agreed_amount ? fmt(project.agreed_amount) : '—', 'text-emerald-400'],
          ['Start Date', project.start_date ? new Date(project.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—', 'text-slate-200'],
          ['End Date', project.end_date ? new Date(project.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—', 'text-slate-200'],
        ].map(([label, val, valClass]) => (
          <div key={label} className={`${card} p-4`}>
            <div className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mb-1.5">{label}</div>
            <div className={`text-sm font-semibold ${valClass} truncate`}>{val}</div>
          </div>
        ))}
      </div>

      {/* Progress & Edit Card */}
      <div className={`${card} p-5`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            Project Details & Progress
          </h3>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 text-[10px] font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-lg transition">
              <Edit3 className="w-3 h-3" /> Edit Overview
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => setEditing(false)} className="text-[10px] font-bold text-slate-500 hover:text-slate-300 transition">Cancel</button>
              <button onClick={save} disabled={saving} className="flex items-center gap-1 text-[10px] font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-lg transition">
                {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                Save
              </button>
            </div>
          )}
        </div>
        
        {editing ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Agreed Amount ($)</label>
                <input
                  type="number" min="0" placeholder="e.g. 500"
                  value={form.agreed_amount}
                  onChange={e => setForm({ ...form, agreed_amount: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Start Date</label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={e => setForm({ ...form, start_date: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>End Date</label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={e => setForm({ ...form, end_date: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
            
            <div>
              <label className={labelCls}>Completion % ({form.completion_percentage}%)</label>
              <input
                type="range" min="0" max="100" value={form.completion_percentage}
                onChange={e => setForm({ ...form, completion_percentage: Number(e.target.value) })}
                className="w-full accent-cyan-400"
              />
            </div>
            
            <div>
              <label className={labelCls}>Admin Notes (private)</label>
              <textarea
                rows={4} value={form.admin_notes}
                onChange={e => setForm({ ...form, admin_notes: e.target.value })}
                placeholder="Write private project notes here..."
                className={`${inputCls} resize-none`}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-[10px] text-slate-500 mb-2">
                <span className="font-bold uppercase tracking-widest">Completion</span>
                <span className="font-bold text-cyan-400">{pct}%</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #22d3ee 0%, #3b82f6 100%)' }}
                />
              </div>
            </div>
            {project.admin_notes && (
              <div className="bg-amber-500/5 border border-amber-500/15 rounded-xl p-3 text-sm text-amber-300/80 whitespace-pre-line">
                {project.admin_notes}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};


/* ─── TAB: Milestones ───────────────────────────────────────── */
const MilestonesTab = ({ projectId }) => {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', due_date: '' });
  const { addToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/client-projects/${projectId}/milestones`);
      setMilestones(unwrapList(res));
    } catch { } finally { setLoading(false); }
  }, [projectId]);

  useEffect(() => { load(); }, [load]);

  const add = async () => {
    if (!form.title) { addToast('Title is required.', 'warning'); return; }
    try {
      const res = await api.post(`/client-projects/${projectId}/milestones`, form);
      setMilestones(prev => [...prev, unwrapData(res)]);
      setForm({ title: '', description: '', due_date: '' });
      setAdding(false);
      addToast('Milestone added.', 'success');
    } catch { addToast('Failed to add milestone.', 'error'); }
  };

  const toggleComplete = async (m) => {
    try {
      const updated = { is_completed: !m.is_completed, completion_date: !m.is_completed ? new Date().toISOString() : null };
      await api.patch(`/client-projects/${projectId}/milestones/${m.id}`, updated);
      setMilestones(prev => prev.map(x => x.id === m.id ? { ...x, ...updated } : x));
    } catch { addToast('Failed to update.', 'error'); }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/client-projects/${projectId}/milestones/${id}`);
      setMilestones(prev => prev.filter(m => m.id !== id));
      addToast('Milestone removed.', 'success');
    } catch { addToast('Failed to remove.', 'error'); }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 text-cyan-400 animate-spin" /></div>;

  const completed = milestones.filter(m => m.is_completed).length;
  const total = milestones.length;

  return (
    <div className="space-y-5">
      {/* Progress Header */}
      {total > 0 && (
        <div className={`${card} p-4`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400">Overall Progress</span>
            <span className="text-xs font-bold text-cyan-400">{completed}/{total} completed</span>
          </div>
          <div className="w-full bg-white/5 rounded-full h-1.5">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${total ? (completed / total) * 100 : 0}%`, background: 'linear-gradient(90deg, #22d3ee, #10b981)' }}
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-2 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/25 text-cyan-400 text-xs font-bold px-4 py-2 rounded-xl transition"
        >
          <Plus className="w-4 h-4" /> Add Milestone
        </button>
      </div>

      {adding && (
        <div className={`${card} p-4 space-y-3 border-cyan-500/20`}>
          <h4 className="text-xs font-bold text-white">New Milestone</h4>
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Milestone title *" className={inputCls} />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description (optional)" rows={2} className={`${inputCls} resize-none`} />
          <input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} className={inputCls} />
          <div className="flex gap-2">
            <button onClick={add} className="flex items-center gap-1.5 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/25 text-cyan-400 text-xs font-bold px-4 py-2 rounded-xl transition">
              <Check className="w-3.5 h-3.5" /> Save
            </button>
            <button onClick={() => setAdding(false)} className="text-xs font-bold text-slate-500 hover:text-slate-300 px-4 py-2 bg-white/5 border border-white/10 rounded-xl transition">Cancel</button>
          </div>
        </div>
      )}

      {/* Visual Timeline */}
      {milestones.length === 0 && !adding ? (
        <div className="text-center py-12">
          <Milestone className="w-8 h-8 text-slate-700 mx-auto mb-2" />
          <p className="text-slate-500 text-xs">No milestones yet. Add one to track project progress.</p>
        </div>
      ) : (
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-5 top-0 bottom-0 w-px bg-white/8" />
          <div className="space-y-3 pl-12 relative">
            {milestones.map((m, i) => {
              const isOverdue = m.due_date && !m.is_completed && new Date(m.due_date) < new Date();
              return (
                <div key={m.id} className={`${card} p-4 relative hover:border-white/15 transition-all ${m.is_completed ? 'opacity-70' : ''}`}>
                  {/* Timeline dot */}
                  <div className={`absolute -left-[31px] w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                    m.is_completed
                      ? 'bg-emerald-500 border-emerald-500'
                      : isOverdue
                        ? 'bg-red-500/20 border-red-500'
                        : 'bg-white/5 border-white/20'
                  }`}
                  style={{ top: '50%', transform: 'translateY(-50%)' }}
                  >
                    {m.is_completed && <Check className="w-2.5 h-2.5 text-white" />}
                    {isOverdue && !m.is_completed && <AlertTriangle className="w-2.5 h-2.5 text-red-400" />}
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      <button
                        onClick={() => toggleComplete(m)}
                        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition ${
                          m.is_completed ? 'bg-emerald-500 border-emerald-500' : 'border-white/20 hover:border-cyan-400'
                        }`}
                      >
                        {m.is_completed && <Check className="w-2.5 h-2.5 text-white" />}
                      </button>
                      <div className="flex-1">
                        <div className={`text-sm font-bold ${m.is_completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                          {m.title}
                        </div>
                        {m.description && <div className="text-[11px] text-slate-500 mt-0.5">{m.description}</div>}
                        <div className="flex items-center gap-3 mt-2">
                          {m.due_date && (
                            <span className={`text-[10px] flex items-center gap-1 font-semibold ${isOverdue && !m.is_completed ? 'text-red-400' : 'text-slate-500'}`}>
                              <Calendar className="w-3 h-3" />
                              Due {new Date(m.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          )}
                          {m.is_completed && m.completion_date && (
                            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Completed {new Date(m.completion_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          )}
                          {isOverdue && !m.is_completed && (
                            <span className="text-[10px] text-red-400 font-bold">OVERDUE</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <button onClick={() => remove(m.id)} className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition flex-shrink-0">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── TAB: Files ────────────────────────────────────────────── */
const FilesTab = ({ projectId }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { addToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/client-projects/${projectId}/files`);
      setFiles(unwrapList(res));
    } catch { } finally { setLoading(false); }
  }, [projectId]);

  useEffect(() => { load(); }, [load]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      const res = await api.post(`/client-projects/${projectId}/files`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setFiles(prev => [unwrapData(res), ...prev]);
      addToast('File uploaded.', 'success');
    } catch { addToast('Upload failed.', 'error'); }
    finally { setUploading(false); e.target.value = ''; }
  };

  const toggleDeliverable = async (f) => {
    try {
      await api.patch(`/client-projects/${projectId}/files/${f.id}`, { is_deliverable: !f.is_deliverable });
      setFiles(prev => prev.map(x => x.id === f.id ? { ...x, is_deliverable: !f.is_deliverable } : x));
    } catch { addToast('Failed to update.', 'error'); }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/client-projects/${projectId}/files/${id}`);
      setFiles(prev => prev.filter(f => f.id !== id));
      addToast('File removed.', 'success');
    } catch { addToast('Failed to remove.', 'error'); }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 text-cyan-400 animate-spin" /></div>;

  const fmtBytes = (b) => b > 1048576 ? `${(b/1048576).toFixed(1)} MB` : b > 1024 ? `${(b/1024).toFixed(0)} KB` : `${b} B`;

  return (
    <div className="space-y-4">
      <label className={`flex items-center gap-3 border-2 border-dashed border-white/10 rounded-xl px-6 py-4 cursor-pointer transition ${uploading ? 'border-cyan-500/40 bg-cyan-500/5' : 'hover:border-cyan-500/30 hover:bg-white/3'}`}>
        {uploading ? <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" /> : <Upload className="w-5 h-5 text-slate-500" />}
        <div>
          <div className="text-sm font-semibold text-slate-300">{uploading ? 'Uploading...' : 'Upload a file'}</div>
          <div className="text-xs text-slate-600">PDF, images, docs — any format</div>
        </div>
        <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
      </label>

      {files.length === 0 ? (
        <div className="text-center py-12">
          <FolderOpen className="w-8 h-8 text-slate-700 mx-auto mb-2" />
          <p className="text-slate-500 text-xs">No files uploaded yet.</p>
        </div>
      ) : (
        <div className={`${card} overflow-hidden`}>
          <div className="overflow-x-auto scrollbar-none">
            <table className="w-full">
              <thead className="border-b border-white/8" style={{ background: 'rgba(6,10,18,0.8)' }}>
                <tr>{['File', 'Size', 'Uploaded', 'Deliverable', ''].map(h => <th key={h} className="text-left py-3 px-4 text-[10px] font-bold text-slate-600 uppercase tracking-widest">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {files.map(f => (
                  <tr key={f.id} className="hover:bg-white/3 transition group">
                    <td className="py-3 px-4">
                      <a href={f.file_url} target="_blank" rel="noreferrer" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 flex items-center gap-2 transition">
                        <FolderOpen className="w-4 h-4 text-slate-600" />
                        {f.file_name || 'File'}
                      </a>
                    </td>
                    <td className="py-3 px-4 text-[10px] text-slate-500 font-mono">{f.file_size ? fmtBytes(f.file_size) : '—'}</td>
                    <td className="py-3 px-4 text-[10px] text-slate-500">{new Date(f.created_at).toLocaleDateString()}</td>
                    <td className="py-3 px-4">
                      <button onClick={() => toggleDeliverable(f)} className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${f.is_deliverable ? 'bg-amber-400 border-amber-400' : 'border-white/20 hover:border-amber-400'}`}>
                        {f.is_deliverable && <Star className="w-2.5 h-2.5 text-black fill-black" />}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition">
                        <a href={f.file_url} download className="p-1 text-slate-500 hover:text-cyan-400 transition"><Download className="w-3.5 h-3.5" /></a>
                        <button onClick={() => remove(f.id)} className="p-1 text-slate-500 hover:text-red-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── TAB: Updates ──────────────────────────────────────────── */
const UpdatesTab = ({ projectId }) => {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', message: '', progress_at_time: '' });
  const [sending, setSending] = useState(false);
  const { addToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/client-projects/${projectId}/updates`);
      setUpdates(unwrapList(res));
    } catch { } finally { setLoading(false); }
  }, [projectId]);

  useEffect(() => { load(); }, [load]);

  const send = async () => {
    if (!form.title || !form.message) { addToast('Title and message are required.', 'warning'); return; }
    setSending(true);
    try {
      const res = await api.post(`/client-projects/${projectId}/updates`, form);
      setUpdates(prev => [unwrapData(res), ...prev]);
      setForm({ title: '', message: '', progress_at_time: '' });
      addToast('Update posted.', 'success');
    } catch { addToast('Failed to post update.', 'error'); }
    finally { setSending(false); }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 text-cyan-400 animate-spin" /></div>;

  return (
    <div className="space-y-5">
      <div className={`${card} p-4 space-y-3`}>
        <h3 className="text-xs font-bold text-white flex items-center gap-2"><Zap className="w-3.5 h-3.5 text-cyan-400" />Post New Update</h3>
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Update title *" className={inputCls} />
        <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="What progress has been made? *" rows={3} className={`${inputCls} resize-none`} />
        <div className="flex items-center gap-3">
          <input type="number" min="0" max="100" value={form.progress_at_time} onChange={e => setForm({ ...form, progress_at_time: e.target.value })} placeholder="Progress %" className={`${inputCls} w-28`} />
          <button onClick={send} disabled={sending} className="flex items-center gap-2 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/25 text-cyan-400 text-xs font-bold px-4 py-2.5 rounded-xl transition disabled:opacity-60">
            {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />} Post Update
          </button>
        </div>
      </div>

      {updates.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="w-8 h-8 text-slate-700 mx-auto mb-2" />
          <p className="text-slate-500 text-xs">No updates posted yet.</p>
        </div>
      ) : updates.map(u => (
        <div key={u.id} className={`${card} p-4`}>
          <div className="flex items-start justify-between mb-2">
            <h4 className="text-sm font-bold text-white">{u.title}</h4>
            <div className="flex items-center gap-2 flex-shrink-0">
              {u.progress_at_time != null && (
                <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold px-2 py-0.5 rounded-full">{u.progress_at_time}%</span>
              )}
              <span className="text-[10px] text-slate-600 font-mono">{new Date(u.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-line">{u.message}</p>
        </div>
      ))}
    </div>
  );
};

/* ─── TAB: Invoices ─────────────────────────────────────────── */
const InvoicesTab = ({ projectId, project }) => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/invoices?projectId=${projectId}`)
      .then(r => setInvoices(unwrapList(r)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [projectId]);

  const INV_STYLE = {
    DRAFT:   { bg: 'bg-slate-500/10', text: 'text-slate-400',  border: 'border-slate-500/20'  },
    SENT:    { bg: 'bg-blue-500/10',  text: 'text-blue-400',   border: 'border-blue-500/20'   },
    PAID:    { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
    OVERDUE: { bg: 'bg-red-500/10',   text: 'text-red-400',    border: 'border-red-500/20'    },
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 text-cyan-400 animate-spin" /></div>;

  const totalInvoiced = invoices.reduce((s, i) => s + Number(i.total_amount || 0), 0);
  const totalPaid     = invoices.filter(i => String(i.status).toUpperCase() === 'PAID').reduce((s, i) => s + Number(i.total_amount || 0), 0);
  const totalPending  = totalInvoiced - totalPaid;
  const agreedAmt     = Number(project?.agreed_amount || 0);

  return (
    <div className="space-y-5">
      {/* Financial Summary Cards */}
      {invoices.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Agreed Amount', value: fmt(agreedAmt), color: '#a78bfa', icon: DollarSign },
            { label: 'Total Invoiced', value: fmt(totalInvoiced), color: '#22d3ee', icon: FileText },
            { label: 'Total Paid', value: fmt(totalPaid), color: '#10b981', icon: CheckCircle2 },
            { label: 'Outstanding', value: fmt(totalPending), color: totalPending > 0 ? '#f59e0b' : '#10b981', icon: Clock },
          ].map(item => (
            <div key={item.label} className={`${card} p-4`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{item.label}</span>
                <item.icon className="w-3.5 h-3.5" style={{ color: item.color }} />
              </div>
              <div className="text-base font-black" style={{ color: item.color }}>{item.value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-end">
        <Link
          to={`/admin/invoices?project=${projectId}`}
          className="flex items-center gap-2 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/25 text-cyan-400 text-xs font-bold px-4 py-2 rounded-xl transition"
        >
          <Plus className="w-4 h-4" /> Create Invoice
        </Link>
      </div>

      {invoices.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-8 h-8 text-slate-700 mx-auto mb-2" />
          <p className="text-slate-500 text-xs">No invoices yet. Create one to bill your client.</p>
        </div>
      ) : invoices.map(inv => {
        const key = String(inv.status || '').toUpperCase();
        const s = INV_STYLE[key] || { bg: 'bg-white/5', text: 'text-slate-400', border: 'border-white/10' };
        return (
          <div key={inv.id} className={`${card} p-4 hover:border-white/15 transition-all`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-white">#{inv.invoice_number}</div>
                <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-3">
                  <span>Issued: {inv.issue_date ? new Date(inv.issue_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</span>
                  <span>Due: {inv.due_date ? new Date(inv.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${s.bg} ${s.text} ${s.border}`}>{key}</span>
                <span className="text-base font-black text-white">{fmt(inv.total_amount)}</span>
                <Link to={`/admin/invoices?edit=${inv.id}`} className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-lg transition">
                  Edit
                </Link>
              </div>
            </div>
            {/* Line items preview */}
            {inv.line_items?.length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/5 space-y-1">
                {inv.line_items.map((item, i) => (
                  <div key={i} className="flex justify-between text-[10px] text-slate-500">
                    <span>{item.description}</span>
                    <span className="font-mono text-slate-400">{fmt(item.total_price || item.unit_price)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ─── TAB: Messages ─────────────────────────────────────────── */
const MessagesTab = ({ projectId, clientId }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  const { addToast } = useToast();

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/client-portal-messages?projectId=${projectId}`);
      setMessages(unwrapList(res));
    } catch { } finally { setLoading(false); }
  }, [projectId]);

  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [load]);

  const send = async () => {
    if (!msg.trim()) return;
    setSending(true);
    try {
      const res = await api.post('/client-portal-messages', { project_id: projectId, recipient_id: clientId, content: msg.trim() });
      setMessages(prev => [...prev, unwrapData(res)]);
      setMsg('');
    } catch { addToast('Failed to send.', 'error'); }
    finally { setSending(false); }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 text-cyan-400 animate-spin" /></div>;

  return (
    <div className="flex flex-col h-96">
      <div className="flex-1 overflow-y-auto scrollbar-none space-y-3 pr-1">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-8 h-8 text-slate-700 mx-auto mb-2" />
            <p className="text-slate-500 text-xs">No messages yet.</p>
          </div>
        ) : messages.map(m => {
          const isAdmin = m.sender?.role === 'admin';
          return (
            <div key={m.id} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs lg:max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isAdmin ? 'bg-cyan-500 text-black rounded-br-sm' : 'bg-white/8 border border-white/10 text-slate-200 rounded-bl-sm'}`}>
                {m.content}
                <div className={`text-xs mt-1 ${isAdmin ? 'text-black/60' : 'text-slate-500'}`}>
                  {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-3 pt-3 border-t border-white/8 mt-3">
        <input
          value={msg} onChange={e => setMsg(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Type a message..."
          className={inputCls}
        />
        <button onClick={send} disabled={sending || !msg.trim()} className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black p-2.5 rounded-xl transition flex-shrink-0">
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

/* ─── Main Page ─────────────────────────────────────────────── */
export default function AdminProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [statusChanging, setStatusChanging] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    api.get(`/client-projects/${id}`)
      .then(r => setProject(unwrapData(r)))
      .catch(() => addToast('Failed to load project.', 'error'))
      .finally(() => setLoading(false));
  }, [id]);

  const changeStatus = async (status) => {
    setStatusChanging(true);
    try {
      await api.patch(`/client-projects/${id}`, { status });
      setProject(p => ({ ...p, status }));
      addToast(`Status updated to ${status}.`, 'success');
    } catch { addToast('Failed.', 'error'); }
    finally { setStatusChanging(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
    </div>
  );

  if (!project) return (
    <div className="p-8 text-center">
      <AlertCircle className="w-10 h-10 text-slate-700 mx-auto mb-3" />
      <div className="text-slate-500 text-sm">Project not found.</div>
      <Link to="/admin/projects" className="text-cyan-400 text-xs mt-2 inline-block hover:text-cyan-300 transition">← Back to Projects</Link>
    </div>
  );

  const statusStyle = STATUS_STYLE[String(project.status || '').toUpperCase()] || { bg: 'bg-white/5', text: 'text-slate-400', border: 'border-white/10' };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl hover:bg-white/8 transition flex-shrink-0 mt-1 text-slate-400 hover:text-white border border-white/10"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-white truncate">{project.project_title}</h1>
            <StatusBadge status={project.status} />
          </div>
          <div className="text-sm text-slate-500 mt-1">{project.client?.full_name} · {project.client?.email}</div>
        </div>
        <div className="flex-shrink-0">
          <select
            value={project.status}
            onChange={e => changeStatus(e.target.value)}
            disabled={statusChanging}
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm font-semibold text-slate-200 focus:outline-none focus:border-cyan-500/40 transition disabled:opacity-60"
          >
            {STATUS_OPTS.map(s => <option key={s} value={s} className="bg-slate-900">{s.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/8 overflow-x-auto scrollbar-none">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition -mb-px ${
                tab === t.key
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div>
        {tab === 'overview'    && <OverviewTab project={project} onSave={setProject} />}
        {tab === 'milestones'  && <MilestonesTab projectId={id} />}
        {tab === 'files'       && <FilesTab projectId={id} />}
        {tab === 'updates'     && <UpdatesTab projectId={id} />}
        {tab === 'invoices'    && <InvoicesTab projectId={id} project={project} />}
        {tab === 'messages'    && <MessagesTab projectId={id} clientId={project.client_id} />}
      </div>
    </div>
  );
}
