import React, { useState, useEffect, useCallback } from 'react';
import { Star, MessageSquare, ShieldCheck, ShieldAlert, Check, X, Edit3, Trash2, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList } from '../../utils/apiHelpers';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';
const labelCls = 'block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5';

export default function AdminReviews() {
  const { addToast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  
  // Moderate / Edit states
  const [editingId, setEditingId] = useState(null);
  const [editedComment, setEditedComment] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const [revRes, projRes] = await Promise.all([
        api.get('/project-reviews'),
        api.get('/portfolio-projects?publishedOnly=false'),
      ]);
      setReviews(unwrapList(revRes));
      const projList = Array.isArray(projRes.data) ? projRes.data : (projRes.data?.data || []);
      setProjects(projList);
    } catch (err) {
      console.error(err);
      addToast('Failed to load reviews.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleModerate = async (id, status, currentComment = null) => {
    try {
      const payload = { status };
      if (currentComment !== null) {
        payload.comment = currentComment;
        payload.edited_by_admin = true;
      }
      const res = await api.patch(`/project-reviews/${id}/moderate`, payload);
      addToast(`Review moderated: ${status}`, 'success');
      
      // Update local state
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status, comment: currentComment !== null ? currentComment : r.comment, edited_by_admin: currentComment !== null ? true : r.edited_by_admin } : r))
      );
      setEditingId(null);
    } catch (err) {
      console.error(err);
      addToast('Failed to moderate review.', 'error');
    }
  };

  const handleSaveEdit = async (id) => {
    if (!editedComment.trim()) return;
    setSavingEdit(true);
    try {
      await handleModerate(id, 'approved', editedComment.trim());
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await api.delete(`/project-reviews/${id}`);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      addToast('Review deleted successfully.', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to delete review.', 'error');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  // Compute metrics scorecard
  const totalCount = reviews.length;
  const pendingCount = reviews.filter((r) => r.status === 'pending').length;
  const approvedCount = reviews.filter((r) => r.status === 'approved').length;
  const averageRating =
    totalCount > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalCount).toFixed(1)
      : '0.0';

  const filteredReviews =
    filterStatus === 'ALL'
      ? reviews
      : reviews.filter((r) => r.status === filterStatus.toLowerCase());

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-cyan-400" />
            Testimonials Moderation
          </h1>
          <p className="text-slate-505 text-xs mt-0.5">
            Review and publish client recommendations on the public landing page.
          </p>
        </div>
        <button
          onClick={loadReviews}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/8 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Scorecard KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Average Score', value: `${averageRating} ★`, desc: 'Overall rating', color: 'text-amber-400', accent: '#fbbf24' },
          { label: 'Total Submitted', value: totalCount, desc: 'Reviews count', color: 'text-cyan-455', accent: '#22d3ee' },
          { label: 'Pending Review', value: pendingCount, desc: 'Awaiting moderation', color: 'text-violet-400', accent: '#a78bfa' },
          { label: 'Live Testimonials', value: approvedCount, desc: 'Displayed publicly', color: 'text-emerald-400', accent: '#34d399' },
        ].map((kpi, idx) => (
          <div key={idx} className={`${card} p-4 space-y-1`}>
            <span className="text-[9px] font-bold text-slate-505 uppercase tracking-widest">{kpi.label}</span>
            <div className={`text-xl font-black ${kpi.color}`}>{kpi.value}</div>
            <div className="text-[10px] text-slate-600 font-semibold">{kpi.desc}</div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all ${
              filterStatus === s
                ? 'bg-cyan-505/15 border-cyan-500/25 text-cyan-400'
                : 'bg-white/3 border-white/8 text-slate-500 hover:bg-white/5 hover:text-slate-300'
            }`}
          >
            {s} <span className="ml-1 opacity-60">({s === 'ALL' ? totalCount : s === 'PENDING' ? pendingCount : s === 'APPROVED' ? approvedCount : reviews.filter(r => r.status === 'rejected').length})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className={`${card} p-16 text-center`}>
          <AlertCircle className="w-8 h-8 text-slate-700 mx-auto mb-2" />
          <p className="text-slate-500 text-xs">No testimonials match the selected status.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReviews.map((rev) => {
            const isEditing = editingId === rev.id;
            const isConfirmDelete = confirmDeleteId === rev.id;
            const linkedProject = projects.find(p => p.id === rev.source_project_id);
            return (
              <div
                key={rev.id}
                className={`${card} p-5 flex flex-col justify-between space-y-4`}
              >
                {/* Review Details Header */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-200 text-sm">{rev.reviewer_name}</h3>
                      <p className="text-[10px] text-slate-500 font-mono">{rev.reviewer_email}</p>
                      <p className="text-[10px] text-slate-600 mt-0.5">{new Date(rev.created_at).toLocaleString()}</p>
                    </div>
                    {/* Stars */}
                    <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2 py-0.5 text-[10px] font-bold text-amber-400">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {rev.rating}/5
                    </div>
                  </div>

                  {/* Linked Portfolio Project */}
                  {linkedProject && (
                    <div className="flex items-center gap-1.5 px-2 py-1 bg-cyan-500/5 border border-cyan-500/15 rounded-lg">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Project:</span>
                      <span className="text-[10px] font-bold text-cyan-400">{linkedProject.title}</span>
                    </div>
                  )}

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        value={editedComment}
                        onChange={(e) => setEditedComment(e.target.value)}
                        rows={4}
                        className={inputCls}
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(rev.id)}
                          disabled={savingEdit}
                          className="flex items-center gap-1 bg-cyan-505/15 hover:bg-cyan-505/25 border border-cyan-505/25 text-cyan-400 rounded-lg px-3 py-1.5 text-xs font-bold transition"
                        >
                          {savingEdit ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                          Save & Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="text-xs text-slate-505 hover:text-white font-bold transition px-2"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-line">
                      "{rev.comment}"
                    </p>
                  )}

                  {rev.edited_by_admin && (
                    <span className="text-[9px] text-cyan-400 font-bold bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full inline-block">
                      Edited by Admin
                    </span>
                  )}
                </div>

                {/* Delete confirmation overlay */}
                {isConfirmDelete && (
                  <div className="bg-red-950/40 border border-red-500/30 rounded-xl p-3 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-red-300">Permanently delete this review?</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDelete(rev.id)}
                        disabled={deletingId === rev.id}
                        className="flex items-center gap-1 px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition"
                      >
                        {deletingId === rev.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                        Delete
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1 text-slate-400 hover:text-white text-xs font-bold transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Moderate actions footer */}
                <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Status:</span>
                    <span
                      className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                        rev.status === 'approved'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : rev.status === 'rejected'
                          ? 'bg-red-500/10 text-red-400 border-red-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}
                    >
                      {rev.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {!isEditing && (
                      <button
                        onClick={() => {
                          setEditingId(rev.id);
                          setEditedComment(rev.comment);
                        }}
                        className="p-1.5 text-slate-500 hover:text-cyan-400 bg-white/5 border border-white/10 rounded-lg transition"
                        title="Edit testimonial text"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {rev.status !== 'approved' && (
                      <button
                        onClick={() => handleModerate(rev.id, 'approved')}
                        className="p-1.5 text-emerald-400 hover:bg-emerald-500/10 border border-white/10 rounded-lg transition"
                        title="Approve & Publish"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {rev.status !== 'rejected' && (
                      <button
                        onClick={() => handleModerate(rev.id, 'rejected')}
                        className="p-1.5 text-red-400 hover:bg-red-500/10 border border-white/10 rounded-lg transition"
                        title="Reject testimonial"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => setConfirmDeleteId(isConfirmDelete ? null : rev.id)}
                      className="p-1.5 text-slate-600 hover:text-red-400 bg-white/5 border border-white/10 rounded-lg transition"
                      title="Delete review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
