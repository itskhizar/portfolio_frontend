import React, { useState, useEffect, useCallback } from 'react';
import {
  Eye, Check, X, Search, Loader2, RefreshCw, AlertCircle,
  DollarSign, Calendar, User, Building2, Phone, Mail,
  MessageSquare, Tag, ChevronRight, InboxIcon, Clock
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList, statusMatches } from '../../utils/apiHelpers';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';

const STATUS_MAP = {
  PENDING:      { bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/20'   },
  UNDER_REVIEW: { bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/20'    },
  ACCEPTED:     { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  REJECTED:     { bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20'     },
  ON_HOLD:      { bg: 'bg-slate-500/10',   text: 'text-slate-400',   border: 'border-slate-500/20'   },
};

const STATUSES = ['ALL', 'PENDING', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED', 'ON_HOLD'];

function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase().replace(/ /g, '_');
  const s = STATUS_MAP[key] || { bg: 'bg-white/5', text: 'text-slate-400', border: 'border-white/10' };
  return (
    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${s.bg} ${s.text} ${s.border}`}>
      {key.replace(/_/g, ' ')}
    </span>
  );
}

function formatBudget(raw) {
  if (!raw) return '—';
  // Avoid double dollar signs: strip leading $ before prepending
  const cleaned = String(raw).replace(/^\$+/, '');
  return `$${cleaned}`;
}

const DetailDrawer = ({ request, onClose, onStatusChange }) => {
  const { addToast } = useToast();
  const [note, setNote] = useState(request?.admin_notes || '');
  const [saving, setSaving] = useState(false);
  const [actioning, setActioning] = useState(null);

  const saveNote = async () => {
    setSaving(true);
    try {
      await api.patch(`/project-requests/${request.id}`, { admin_notes: note });
      addToast('Notes saved.', 'success');
    } catch { addToast('Failed to save notes.', 'error'); }
    finally { setSaving(false); }
  };

  const changeStatus = async (status) => {
    setActioning(status);
    try {
      await api.patch(`/project-requests/${request.id}`, { status });
      addToast(`Status updated to ${status.replace(/_/g, ' ')}.`, 'success');
      onStatusChange(request.id, status);
      onClose();
    } catch { addToast('Failed to update status.', 'error'); }
    finally { setActioning(null); }
  };

  if (!request) return null;

  return (
    <div className="fixed inset-0 z-40 flex">
      <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-lg flex flex-col" style={{ background: 'rgb(10,14,26)', borderLeft: '1px solid rgba(255,255,255,0.08)' }}>
        {/* Header */}
        <div className="sticky top-0 px-6 py-4 flex items-center justify-between border-b border-white/8 z-10" style={{ background: 'rgb(10,14,26)' }}>
          <div>
            <h2 className="font-bold text-white text-sm">Request Details</h2>
            <p className="text-[10px] text-slate-500 mt-0.5">#{request.id?.slice(0, 8)}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/8 transition text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-none p-6 space-y-5">
          {/* Status Row */}
          <div className="flex items-center gap-3">
            <StatusBadge status={request.status} />
            <span className="text-[10px] text-slate-500 font-mono">
              {new Date(request.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>

          {/* Contact Info */}
          <div className={`${card} p-4 space-y-3`}>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Contact Information</div>
            {request.full_name && (
              <div className="flex items-center gap-2.5 text-sm text-slate-300">
                <User className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <span className="font-medium">{request.full_name}</span>
              </div>
            )}
            {request.email && (
              <div className="flex items-center gap-2.5 text-sm text-slate-300">
                <Mail className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <a href={`mailto:${request.email}`} className="hover:text-cyan-400 transition">{request.email}</a>
              </div>
            )}
            {request.phone && (
              <div className="flex items-center gap-2.5 text-sm text-slate-300">
                <Phone className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <span>{request.phone}</span>
              </div>
            )}
            {request.company_name && (
              <div className="flex items-center gap-2.5 text-sm text-slate-300">
                <Building2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <span>{request.company_name}</span>
              </div>
            )}
          </div>

          {/* Project Info */}
          <div className={`${card} p-4 space-y-3`}>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Project Details</div>
            {request.project_title && (
              <h3 className="font-bold text-white text-base">{request.project_title}</h3>
            )}
            <div className="flex flex-wrap gap-3">
              {request.budget_range && (
                <div className="flex items-center gap-1.5 text-sm text-emerald-400">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span className="font-semibold">{formatBudget(request.budget_range)}</span>
                </div>
              )}
              {request.timeline && (
                <div className="flex items-center gap-1.5 text-sm text-amber-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{request.timeline}</span>
                </div>
              )}
              {request.service_category?.name && (
                <span className="text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Tag className="w-2.5 h-2.5" />{request.service_category.name}
                </span>
              )}
            </div>
            {request.description && (
              <p className="text-sm text-slate-400 leading-relaxed border-t border-white/5 pt-3">{request.description}</p>
            )}
          </div>

          {request.target_audience && (
            <div className={`${card} p-4`}>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Target Audience</div>
              <p className="text-sm text-slate-400">{request.target_audience}</p>
            </div>
          )}

          {/* Admin Notes */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Admin Notes</div>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={4}
              placeholder="Add private notes about this request..."
              className={`${inputCls} resize-none`}
            />
            <button
              onClick={saveNote}
              disabled={saving}
              className="flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg"
            >
              {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <MessageSquare className="w-3 h-3" />}
              {saving ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 border-t border-white/8 flex gap-2" style={{ background: 'rgb(10,14,26)' }}>
          <button
            onClick={() => changeStatus('ACCEPTED')}
            disabled={!!actioning || statusMatches(request.status, 'ACCEPTED')}
            className="flex-1 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/25 disabled:opacity-40 text-emerald-400 rounded-xl py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition"
          >
            {actioning === 'ACCEPTED' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            Accept
          </button>
          <button
            onClick={() => changeStatus('UNDER_REVIEW')}
            disabled={!!actioning}
            className="flex-1 bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/25 disabled:opacity-40 text-blue-400 rounded-xl py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition"
          >
            {actioning === 'UNDER_REVIEW' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
            Review
          </button>
          <button
            onClick={() => changeStatus('ON_HOLD')}
            disabled={!!actioning || statusMatches(request.status, 'ON_HOLD')}
            className="flex-1 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/25 disabled:opacity-40 text-amber-400 rounded-xl py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition"
          >
            {actioning === 'ON_HOLD' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Clock className="w-3.5 h-3.5" />}
            Hold
          </button>
          <button
            onClick={() => changeStatus('REJECTED')}
            disabled={!!actioning || statusMatches(request.status, 'REJECTED')}
            className="flex-1 bg-red-500/15 hover:bg-red-500/25 border border-red-500/25 disabled:opacity-40 text-red-400 rounded-xl py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition"
          >
            {actioning === 'REJECTED' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
            Reject
          </button>
        </div>
      </div>
    </div>
  );
};

export default function AdminRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const { addToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/project-requests?limit=100&sortBy=created_at&sortOrder=DESC');
      setRequests(unwrapList(res));
    } catch { addToast('Failed to load requests.', 'error'); }
    finally { setLoading(false); }
  }, [addToast]);

  useEffect(() => { load(); }, [load]);

  const handleStatusChange = (id, status) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
  };

  const filtered = requests.filter(r => {
    const matchStatus = filter === 'ALL' || statusMatches(r.status, filter);
    const q = search.toLowerCase();
    const matchSearch = !q ||
      r.full_name?.toLowerCase().includes(q) ||
      r.email?.toLowerCase().includes(q) ||
      r.project_title?.toLowerCase().includes(q) ||
      r.company_name?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = s === 'ALL' ? requests.length : requests.filter(r => statusMatches(r.status, s)).length;
    return acc;
  }, {});

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {selected && (
        <DetailDrawer
          request={selected}
          onClose={() => setSelected(null)}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <InboxIcon className="w-5 h-5 text-amber-400" />
            Project Requests
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">{requests.length} total enquiries received</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/8 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stat Pills */}
      <div className="flex flex-wrap gap-2">
        {STATUSES.map(s => {
          const sMap = { ALL: null, PENDING: STATUS_MAP.PENDING, UNDER_REVIEW: STATUS_MAP.UNDER_REVIEW, ACCEPTED: STATUS_MAP.ACCEPTED, REJECTED: STATUS_MAP.REJECTED, ON_HOLD: STATUS_MAP.ON_HOLD };
          const col = sMap[s];
          const isActive = filter === s;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all ${
                isActive
                  ? (col ? `${col.bg} ${col.text} ${col.border}` : 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25')
                  : 'bg-white/3 border-white/8 text-slate-500 hover:bg-white/6 hover:text-slate-300'
              }`}
            >
              {s === 'ALL' ? 'All' : s.replace(/_/g, ' ')}
              <span className="ml-1.5 opacity-60">({counts[s]})</span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, email, company or project title..."
          className={`${inputCls} pl-10`}
        />
      </div>

      {/* Table */}
      <div className={`${card} overflow-hidden`}>
        {loading ? (
          <div className="p-12 flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <AlertCircle className="w-8 h-8 text-slate-700 mx-auto mb-3" />
            <div className="text-slate-500 text-sm font-medium">No requests found</div>
            <div className="text-slate-600 text-xs mt-1">Try adjusting filters or search.</div>
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-none">
            <table className="w-full">
              <thead className="border-b border-white/8" style={{ background: 'rgba(6,10,18,0.8)' }}>
                <tr>
                  {['Applicant', 'Project', 'Category', 'Budget', 'Submitted', 'Status', ''].map(h => (
                    <th key={h} className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-600 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(req => (
                  <tr
                    key={req.id}
                    className="hover:bg-white/3 transition group cursor-pointer"
                    onClick={() => setSelected(req)}
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {req.full_name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-200">{req.full_name || '—'}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{req.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm font-medium text-slate-300 max-w-[180px] truncate">{req.project_title || '—'}</div>
                      {req.company_name && <div className="text-[10px] text-slate-600">{req.company_name}</div>}
                    </td>
                    <td className="py-4 px-4">
                      {req.service_category?.name ? (
                        <span className="text-[10px] bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/20 px-2.5 py-0.5 rounded-full">
                          {req.service_category.name}
                        </span>
                      ) : <span className="text-slate-600 text-xs">—</span>}
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm font-semibold text-emerald-400">{formatBudget(req.budget_range)}</span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(req.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="py-4 px-4">
                      <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-slate-400 transition" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
