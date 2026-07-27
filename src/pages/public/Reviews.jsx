import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Sparkles, Star, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { getReviewComment, unwrapList, statusMatches } from '../../utils/apiHelpers';

const StarPicker = ({ value, onChange }) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map(n => (
      <button key={n} type="button" onClick={() => onChange(n)}
        className={`w-8 h-8 transition ${n <= value ? 'text-amber-400' : 'text-slate-700 hover:text-amber-300'}`}>
        <Star className="w-full h-full fill-current" />
      </button>
    ))}
  </div>
);

export const Reviews = () => {
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();
  const initialProjectId = searchParams.get('project_id') || '';

  const [reviews, setReviews] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    reviewer_name: '', reviewer_email: '', source_project_id: initialProjectId, rating: 5, comment: ''
  });

  useEffect(() => {
    Promise.all([
      api.get('/project-reviews/public'),
      api.get('/portfolio-projects')
    ]).then(([revRes, projRes]) => {
      const allRev = unwrapList(revRes);
      setReviews(allRev.filter((r) => statusMatches(r.status, 'approved')));
      setProjects(unwrapList(projRes).filter((p) => p.is_published));
    }).catch(err => console.log('Reviews API fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  const displayedReviews = reviews;
  const avgRating = displayedReviews.length > 0 ? displayedReviews.reduce((sum, r) => sum + (r.rating || 5), 0) / displayedReviews.length : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map(n => ({
    stars: n,
    count: displayedReviews.filter(r => r.rating === n).length
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.reviewer_name || !form.comment || !form.reviewer_email) {
      addToast('Please fill in all required fields.', 'error'); return;
    }
    setSubmitting(true);
    try {
      const payload = { ...form };
      if (!payload.source_project_id || typeof payload.source_project_id !== 'string' || !payload.source_project_id.trim()) {
        delete payload.source_project_id;
      }
      await api.post('/project-reviews', payload);
      setSubmitted(true);
      addToast('Review submitted! It will appear after moderation.', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit review.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#060B13] min-h-screen text-[#F8FAFC] py-16 px-4">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col items-start gap-3 mb-16">
          <div className="text-xs font-bold text-cyan-400 tracking-widest uppercase flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Client Feedback
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Reviews</h1>
        </div>

        {/* Summary Stats */}
        {displayedReviews.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
            <div className="lg:col-span-1 p-8 rounded-3xl border border-slate-850 bg-[#0B1524]/40 flex flex-col items-center justify-center gap-4 text-center">
              <span className="text-7xl font-extrabold text-white">{avgRating.toFixed(1)}</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(n => (
                  <Star key={n} className={`w-6 h-6 ${n <= Math.round(avgRating) ? 'text-amber-400 fill-current' : 'text-slate-700'}`} />
                ))}
              </div>
              <p className="text-sm text-slate-400 font-semibold">Based on {displayedReviews.length} review{displayedReviews.length !== 1 ? 's' : ''}</p>
            </div>

            <div className="lg:col-span-2 p-8 rounded-3xl border border-slate-850 bg-[#0B1524]/40 flex flex-col justify-center gap-3">
              {ratingCounts.map(({ stars, count }) => (
                <div key={stars} className="flex items-center gap-4">
                  <span className="text-xs font-bold text-slate-400 w-12 text-right">{stars} star{stars !== 1 ? 's' : ''}</span>
                  <div className="flex-grow h-2 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-700"
                      style={{ width: displayedReviews.length > 0 ? `${(count / displayedReviews.length) * 100}%` : '0%' }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500 w-6">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Grid */}
        {loading ? (
          <div className="flex justify-center py-10"><div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : displayedReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
            {displayedReviews.map(review => {
              const project = projects.find(p => p.id === review.source_project_id);
              return (
                <div key={review.id} className="p-6 rounded-2xl border border-slate-850 bg-[#0B1524]/40 flex flex-col gap-4">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(n => (
                      <Star key={n} className={`w-4 h-4 ${n <= (review.rating || 5) ? 'text-amber-400 fill-current' : 'text-slate-700'}`} />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed italic flex-grow">"{getReviewComment(review)}"</p>
                  <div className="pt-4 border-t border-slate-850">
                    <p className="font-bold text-white text-sm">{review.reviewer_name}</p>
                    {project && (
                      <Link to={`/projects/${project.id}`} className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-[#0C1E32] border border-[#1E3A5F]/30 px-2 py-0.5 rounded mt-1 inline-flex items-center gap-1 hover:bg-[#1E3A5F]/50 transition">
                        Project: {project.title} <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center p-16 border border-dashed border-slate-800 rounded-2xl text-slate-500 bg-[#0B1524]/20 mb-20">
            <p className="text-md font-bold text-slate-300">No reviews yet.</p>
            <p className="text-xs text-slate-500 mt-2">Be the first to leave feedback below!</p>
          </div>
        )}

        {/* Submit Review Form */}
        <div className="max-w-2xl mx-auto p-8 sm:p-12 rounded-3xl border border-slate-850 bg-[#0B1524]/40">
          <h2 className="text-2xl font-extrabold text-white mb-2">Leave a Review</h2>
          <p className="text-sm text-slate-400 mb-8">Your review will be published after moderation — usually within 24 hours.</p>

          {submitted ? (
            <div className="text-center py-10">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-xl font-extrabold text-white mb-2">Thank you for your review!</h3>
              <p className="text-sm text-slate-400">It will appear on this page once approved.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Your Name *</label>
                  <input type="text" value={form.reviewer_name} onChange={e => setForm({ ...form, reviewer_name: e.target.value })}
                    className="w-full bg-[#0B1524] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/70 transition"
                    placeholder="Jane Smith" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address *</label>
                  <input type="email" value={form.reviewer_email} onChange={e => setForm({ ...form, reviewer_email: e.target.value })}
                    className="w-full bg-[#0B1524] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/70 transition"
                    placeholder="jane@company.com" required />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Related Project (Optional)</label>
                <select value={form.source_project_id} onChange={e => setForm({ ...form, source_project_id: e.target.value })}
                  className="w-full bg-[#0B1524] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/70 transition">
                  <option value="">-- Select a project you worked on --</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Your Rating</label>
                <StarPicker value={form.rating} onChange={val => setForm({ ...form, rating: val })} />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Review *</label>
                <textarea value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })}
                  rows={5} required minLength={20}
                  className="w-full bg-[#0B1524] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/70 transition resize-none"
                  placeholder="Share your experience working together..." />
              </div>

              <button type="submit" disabled={submitting}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-bold rounded-xl transition shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {submitting ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Submitting...</> : 'Submit Review'}
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
