import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart, Globe, GitBranch, ArrowLeft, Calendar,
  X, Star, Check, ChevronRight, Shield, Zap,
  Database, Cpu, Layers, Award, Send
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatExternalUrl } from '../../utils/urlHelper';
import { getVisitorFingerprint, getLikedProjects, setProjectLiked } from '../../utils/fingerprint';

const TABS = ['overview', 'reviews', 'write-review'];

export const ProjectDetail = () => {
  const { id } = useParams();
  const { addToast } = useToast();

  const [project, setProject] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(() => Boolean(getLikedProjects()[id]));

  useEffect(() => {
    setLiked(Boolean(getLikedProjects()[id]));
  }, [id]);

  const [reviews, setReviews] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Write review form state
  const [reviewForm, setReviewForm] = useState({ name: '', email: '', rating: 0, comment: '' });
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/portfolio-projects/${id}`)
      .then((res) => {
        if (res.data) {
          setProject(res.data);
          api.get('/portfolio-projects')
            .then((catRes) => {
              if (Array.isArray(catRes.data)) {
                const similar = catRes.data
                  .filter(p => p.category === res.data.category && p.id !== res.data.id && p.is_published)
                  .slice(0, 3);
                setRelated(similar);
              }
            }).catch(() => { });
          api.get('/project-reviews/public')
            .then(revRes => {
              const list = Array.isArray(revRes.data) ? revRes.data : (revRes.data?.data || []);
              setReviews(list.filter(r => r.status === 'approved' && r.source_project_id === res.data.id));
            }).catch(() => { });
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0c141f] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="bg-[#0c141f] min-h-screen text-[#F1F5F9] flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>Project Not Found</h1>
        <p className="text-[#94A3B8] text-sm max-w-md mb-8">
          The project you are looking for does not exist, has been unpublished, or is no longer available.
        </p>
        <Link to="/projects" className="px-6 py-3 bg-cyan-400 hover:bg-cyan-300 text-[#003543] font-bold rounded-xl text-sm transition">
          Back to Projects
        </Link>
      </div>
    );
  }

  const gallery = project.gallery_urls || [];
  const features = project.key_features || [];

  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / reviews.length).toFixed(1)
    : '5.0';

  const displayedProject = project;
  const displayedReviews = reviews;

  const ratingDist = [5, 4, 3, 2, 1].map(star => ({
    star,
    pct: Math.round((displayedReviews.filter(r => (r.rating || 5) === star).length / Math.max(displayedReviews.length, 1)) * 100)
  }));

  const handleLike = async () => {
    if (liked) return;

    // Optimistic UI update
    setProject(prev => prev ? { ...prev, likes_count: (prev.likes_count || 0) + 1 } : null);
    setLiked(true);
    setProjectLiked(id);

    try {
      await api.post(`/portfolio-projects/${id}/like`, {
        visitor_fingerprint: getVisitorFingerprint(),
        fingerprint: getVisitorFingerprint(),
      });
    } catch {
      // Keep liked state active
      setLiked(true);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.rating) { addToast('Please select a star rating.', 'error'); return; }
    if (!reviewForm.name.trim() || !reviewForm.comment.trim()) { addToast('Name and comment are required.', 'error'); return; }
    setReviewSubmitting(true);
    try {
      const payload = {
        reviewer_name: reviewForm.name,
        reviewer_email: reviewForm.email,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      };
      if (displayedProject && displayedProject.id && typeof displayedProject.id === 'string' && displayedProject.id.trim()) {
        payload.source_project_id = displayedProject.id.trim();
      }
      await api.post('/project-reviews', payload);
      setReviewSubmitted(true);
      addToast('Review submitted! It will appear after approval.', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit review.', 'error');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading && !project) {
    return (
      <div className="min-h-screen bg-[#0c141f] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const featureIcons = [Shield, Zap, Database, Cpu, Layers, Award];

  return (
    <div className="bg-[#0c141f] min-h-screen text-[#F1F5F9]" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── HERO BANNER ── */}
      <section className="relative py-16 sm:py-20 overflow-hidden border-b border-[#3e484d] bg-[#070e19]">
        {/* Dot matrix */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(#1E3A5F 1px, transparent 1px)',
          backgroundSize: '24px 24px', opacity: 0.15
        }} />
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8 relative z-10">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 mb-8 text-xs font-mono text-[#bdc8ce] tracking-widest uppercase">
            <Link to="/projects" className="hover:text-[#6cd3f7] transition-colors flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" /> Portfolio
            </Link>
            <ChevronRight className="w-3 h-3 opacity-50" />
            <span>Projects</span>
            <ChevronRight className="w-3 h-3 opacity-50" />
            <span className="text-[#6cd3f7]">{displayedProject.title}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-[#6cd3f7]/10 border border-[#6cd3f7] text-[#6cd3f7] rounded-full text-[10px] font-mono tracking-widest uppercase">
                  {displayedProject.is_featured ? 'Featured' : 'Production'}
                </span>
                <span className="px-3 py-1 bg-[#2fd9f4]/10 border border-[#2fd9f4] text-[#2fd9f4] rounded-full text-[10px] font-mono tracking-widest uppercase">
                  {displayedProject.category}
                </span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-tight" style={{ fontFamily: "'Syne', sans-serif" }}>
                {displayedProject.title}
              </h1>
              <p className="text-[#94A3B8] text-lg max-w-2xl leading-relaxed">{displayedProject.short_description}</p>
            </div>

            {/* CTA buttons */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Rating */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-mono text-[#475569] uppercase tracking-widest">Rating</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} className={`w-4 h-4 ${s <= Math.round(parseFloat(avgRating)) ? 'text-amber-400 fill-current' : 'text-[#3e484d]'}`} />
                  ))}
                  <span className="font-bold text-sm ml-1">{avgRating}</span>
                </div>
              </div>

              {/* Like */}
              <button
                onClick={handleLike}
                className={`flex items-center justify-center w-12 h-12 rounded-xl border transition-all group ${liked ? 'border-rose-700/50 bg-rose-950/30 text-rose-400' : 'border-[#3e484d] bg-[#19202c] hover:border-[#6cd3f7]/50 text-[#bdc8ce]'}`}
              >
                <Heart className={`w-5 h-5 transition-all ${liked ? 'fill-current' : 'group-hover:text-rose-400'}`} />
              </button>

              {(displayedProject.live_url || displayedProject.demo_url) && (
                <a href={formatExternalUrl(displayedProject.live_url || displayedProject.demo_url)} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 px-5 py-3 bg-[#044dd3] text-[#c3cfff] rounded-xl font-bold text-sm hover:brightness-110 transition-all">
                  <Globe className="w-4 h-4" /> Live Demo
                </a>
              )}
              {displayedProject.github_url && (
                <a href={formatExternalUrl(displayedProject.github_url)} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 px-5 py-3 border border-[#3e484d] bg-[#19202c] rounded-xl font-bold text-sm hover:bg-[#232a36] transition-all">
                  <GitBranch className="w-4 h-4" /> GitHub
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── STICKY TAB NAVIGATION ── */}
      <section className="bg-[#151c27] border-b border-[#3e484d] sticky top-[72px] z-40">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
          <div className="flex gap-8 overflow-x-auto scrollbar-none">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'reviews', label: `Reviews (${displayedReviews.length})` },
              { id: 'write-review', label: 'Write a Review' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 font-bold text-xs uppercase tracking-widest whitespace-nowrap border-b-2 transition-all ${activeTab === tab.id
                    ? 'text-[#6cd3f7] border-[#6cd3f7]'
                    : 'text-[#bdc8ce] border-transparent hover:text-[#6cd3f7]'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── TAB CONTENT ── */}
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8 py-12 sm:py-16">

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-12">
            {/* Left: Main Content */}
            <div className="lg:col-span-7 space-y-10">
              {/* Cover Image */}
              <div
                onClick={() => displayedProject.thumbnail_url && setActiveImageIndex('cover')}
                className={`relative rounded-2xl overflow-hidden border border-[#3e484d] bg-[#070e19] min-h-[300px] sm:min-h-[420px] flex items-center justify-center ${displayedProject.thumbnail_url ? 'cursor-pointer group' : ''}`}
              >
                {displayedProject.thumbnail_url ? (
                  <>
                    <img
                      src={displayedProject.thumbnail_url}
                      alt={displayedProject.title}
                      className="w-full max-h-[550px] object-contain p-2 group-hover:scale-[1.01] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-[#0c141f]/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="text-xs font-bold text-white bg-[#0c141f]/90 border border-[#3e484d] px-3.5 py-2 rounded-xl shadow-xl flex items-center gap-2">
                        🔍 Click to View Full Image
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-4 py-16">
                    <div className="w-16 h-16 rounded-2xl bg-[#232a36] border border-[#3e484d] flex items-center justify-center">
                      <Layers className="w-8 h-8 text-[#6cd3f7]" />
                    </div>
                    <span className="text-sm font-mono text-[#475569] tracking-widest">PROJECT_PREVIEW.png</span>
                  </div>
                )}
              </div>

              {/* Description */}
              <article className="space-y-5">
                <h2 className="text-2xl sm:text-3xl font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>
                  Project Architecture
                </h2>
                {displayedProject.full_description?.split('\n\n').map((para, i) => (
                  <p key={i} className="text-[#94A3B8] text-[17px] leading-relaxed">{para}</p>
                ))}
              </article>

              {/* Key Features */}
              {features && features.length > 0 && (
                <div className="space-y-5">
                  <h3 className="text-xl sm:text-2xl font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>
                    Key Engineering Features
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {features.map((feat, i) => {
                      const Icon = featureIcons[i % featureIcons.length];
                      return (
                        <div key={i} className="flex items-start gap-3 p-4 bg-[#19202c] rounded-xl border border-[#3e484d] hover:border-[#6cd3f7]/40 transition-all group">
                          <div className="w-8 h-8 rounded-lg bg-[#6cd3f7]/10 flex items-center justify-center flex-shrink-0">
                            <Icon className="w-4 h-4 text-[#6cd3f7]" />
                          </div>
                          <div>
                            <p className="font-bold text-[#F1F5F9] group-hover:text-[#6cd3f7] transition-colors">{feat.title}</p>
                            <p className="text-sm text-[#475569] mt-0.5 leading-relaxed">{feat.desc || feat.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Gallery */}
              {gallery.length > 0 && (
                <div className="space-y-5">
                  <h3 className="text-xl font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>Interface Showcase</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {gallery.map((url, i) => (
                      <div key={i} onClick={() => setActiveImageIndex(i)}
                        className="aspect-video rounded-xl border border-[#3e484d] bg-[#19202c] overflow-hidden cursor-pointer hover:border-[#6cd3f7]/50 transition-all group relative">
                        <img src={url} alt={`Screenshot ${i}`} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-[#0c141f]/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <span className="text-xs font-bold text-white bg-[#0c141f]/90 border border-[#3e484d] px-3 py-1.5 rounded-lg">View</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Related Projects */}
              {related.length > 0 && (
                <div className="border-t border-[#3e484d] pt-10 space-y-5">
                  <h3 className="text-xl font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>Related Projects</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {related.map(p => (
                      <Link key={p.id} to={`/projects/${p.id}`}
                        className="p-5 rounded-xl border border-[#3e484d] bg-[#19202c] hover:border-[#6cd3f7]/40 transition-all flex flex-col gap-2">
                        <h4 className="font-bold text-[#F1F5F9] text-sm">{p.title}</h4>
                        <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">{p.short_description}</p>
                        <span className="text-[10px] font-bold text-[#6cd3f7] uppercase tracking-wide mt-auto">Explore →</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sidebar */}
            <aside className="lg:col-span-3 space-y-6">
              {/* Tech Stack */}
              <div className="bg-[#232a36] rounded-2xl p-6 border border-[#3e484d]">
                <h4 className="text-xs font-mono text-[#6cd3f7] uppercase tracking-widest mb-5">Tech Stack</h4>
                <div className="flex flex-wrap gap-2">
                  {displayedProject.tech_stack?.map((tech) => (
                    <span key={tech} className="px-3 py-1.5 bg-[#0c141f] rounded-lg border border-[#3e484d] text-xs font-mono text-[#bdc8ce]">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Project Info */}
              <div className="bg-[#232a36] rounded-2xl p-6 border border-[#3e484d]">
                <h4 className="text-xs font-mono text-[#6cd3f7] uppercase tracking-widest mb-5">Project Info</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-[#3e484d]/50">
                    <span className="text-sm text-[#475569]">Category</span>
                    <span className="font-bold text-sm">{displayedProject.category}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-[#3e484d]/50">
                    <span className="text-sm text-[#475569]">Completed</span>
                    <span className="font-bold text-sm flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#475569]" />
                      {displayedProject.completed_at
                        ? new Date(displayedProject.completed_at).toLocaleDateString('en', { year: 'numeric', month: 'short' })
                        : 'Recent'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-[#3e484d]/50">
                    <span className="text-sm text-[#475569]">Status</span>
                    <span className="font-bold text-sm text-[#10B981]">Live & Scaling</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-[#475569]">Likes</span>
                    <span className="font-bold text-sm">{displayedProject.likes_count?.toLocaleString() || 0}</span>
                  </div>
                </div>
              </div>

              {/* CTA Links */}
              <div className="flex flex-col gap-3">
                <Link to={`/start-project?category=${displayedProject.category?.toLowerCase() || ''}`}
                  className="w-full text-center text-xs font-bold uppercase tracking-wider py-3.5 rounded-xl border border-dashed border-[#6cd3f7]/40 text-[#6cd3f7] hover:bg-[#6cd3f7]/5 transition">
                  Inquire Similar Project →
                </Link>
                <button onClick={() => setActiveTab('write-review')}
                  className="w-full text-center text-xs font-bold uppercase tracking-wider py-3.5 rounded-xl border border-dashed border-amber-500/40 text-amber-400 hover:bg-amber-500/5 transition">
                  Leave a Review →
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* ── REVIEWS TAB ── */}
        {activeTab === 'reviews' && (
          <div className="space-y-10">
            {/* Rating Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 bg-[#19202c] rounded-2xl border border-[#3e484d]">
              <div className="flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-[#3e484d] pb-8 md:pb-0">
                <span className="text-6xl font-bold text-[#6cd3f7]" style={{ fontFamily: "'Syne', sans-serif" }}>{avgRating}</span>
                <div className="flex items-center gap-1 my-3">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} className={`w-5 h-5 ${s <= Math.round(parseFloat(avgRating)) ? 'text-amber-400 fill-current' : 'text-[#3e484d]'}`} />
                  ))}
                </div>
                <p className="text-xs font-mono text-[#475569] uppercase tracking-widest">System Average</p>
                <p className="text-xs text-[#475569] mt-1">({displayedReviews.length} reviews)</p>
              </div>
              <div className="md:col-span-2 space-y-3 px-4">
                {ratingDist.map(({ star, pct }) => (
                  <div key={star} className="flex items-center gap-4">
                    <span className="text-sm font-mono w-4 text-[#bdc8ce]">{star}</span>
                    <div className="flex-1 h-2 bg-[#0c141f] rounded-full overflow-hidden">
                      <div className="h-full bg-[#6cd3f7] rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-sm text-[#475569] w-8 text-right">{pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Review Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayedReviews.map((review, i) => (
                <div key={review.id || i} className="relative bg-[#232a36] border-l-4 border-l-[#6cd3f7] p-8 rounded-r-2xl border-y border-r border-[#3e484d] overflow-hidden hover:bg-[#2e3541] transition-colors">
                  <span className="absolute top-3 right-5 text-8xl opacity-5 font-serif select-none text-white">"</span>
                  <div className="flex gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-4 h-4 ${s <= (review.rating || 5) ? 'text-amber-400 fill-current' : 'text-[#3e484d]'}`} />
                    ))}
                  </div>
                  <p className="text-lg italic text-[#F1F5F9] mb-6 leading-relaxed">"{review.comment}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#269dbe] flex items-center justify-center font-bold text-[#001f28] text-sm">
                      {(review.reviewer_name || 'A').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{review.reviewer_name}</p>
                      {review.reviewer_title && <p className="text-xs text-[#475569] uppercase font-mono">{review.reviewer_title}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center pt-4">
              <button onClick={() => setActiveTab('write-review')}
                className="inline-flex items-center gap-2 bg-[#6cd3f7] text-[#003543] font-bold px-8 py-3.5 rounded-xl hover:shadow-[0_0_20px_rgba(108,211,247,0.3)] transition-all">
                Write Your Review <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ── WRITE REVIEW TAB ── */}
        {activeTab === 'write-review' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-[#232a36] border border-[#3e484d] rounded-2xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5 text-white select-none">
                <Star className="w-32 h-32" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>
                Submit a Review
              </h3>
              <p className="text-[#94A3B8] mb-8">Share your experience working with this project or technology.</p>

              {reviewSubmitted ? (
                <div className="text-center py-12 flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-center">
                    <Check className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h4 className="text-xl font-bold text-white">Review Submitted!</h4>
                  <p className="text-[#94A3B8] max-w-sm text-sm">Thank you, {reviewForm.name}. Your review will appear after approval.</p>
                  <button onClick={() => setActiveTab('reviews')}
                    className="mt-4 text-[#6cd3f7] font-bold text-sm hover:underline">
                    View All Reviews →
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-6 relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-xs font-mono text-[#475569] uppercase tracking-widest">Full Name *</label>
                      <input type="text" value={reviewForm.name} onChange={e => setReviewForm(p => ({ ...p, name: e.target.value }))} required
                        className="w-full bg-[#0c141f] border border-[#3e484d] rounded-xl px-4 py-3 text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:border-[#6cd3f7] transition-all text-sm"
                        placeholder="Your full name" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-mono text-[#475569] uppercase tracking-widest">Email Address</label>
                      <input type="email" value={reviewForm.email} onChange={e => setReviewForm(p => ({ ...p, email: e.target.value }))}
                        className="w-full bg-[#0c141f] border border-[#3e484d] rounded-xl px-4 py-3 text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:border-[#6cd3f7] transition-all text-sm"
                        placeholder="your@email.com" />
                    </div>
                  </div>

                  {/* Star Rating Picker */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-[#475569] uppercase tracking-widest">Star Rating *</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button key={star} type="button"
                          onClick={() => setReviewForm(p => ({ ...p, rating: star }))}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="transition-transform hover:scale-110">
                          <Star className={`w-8 h-8 transition-colors ${star <= (hoverRating || reviewForm.rating) ? 'text-amber-400 fill-current' : 'text-[#3e484d]'
                            }`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment */}
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-[#475569] uppercase tracking-widest">Technical Feedback *</label>
                    <textarea rows={5} value={reviewForm.comment} onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))} required
                      className="w-full bg-[#0c141f] border border-[#3e484d] rounded-xl px-4 py-3 text-[#F1F5F9] placeholder-[#475569] focus:outline-none focus:border-[#6cd3f7] transition-all resize-none text-sm"
                      placeholder="Share your thoughts on the architecture, scalability, and code quality..." />
                  </div>

                  <button type="submit" disabled={reviewSubmitting}
                    className="w-full bg-[#6cd3f7] text-[#003543] font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(108,211,247,0.3)] transition-all disabled:opacity-60">
                    {reviewSubmitting
                      ? <><div className="w-4 h-4 border-2 border-[#003543] border-t-transparent rounded-full animate-spin" /> Submitting...</>
                      : <><Send className="w-4 h-4" /> Submit Review</>}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── LIGHTBOX ── */}
      {activeImageIndex !== null && (
        <div
          className="fixed inset-0 z-[9999] bg-[#0c141f]/95 flex items-center justify-center p-4 sm:p-8 cursor-zoom-out"
          onClick={() => setActiveImageIndex(null)}
        >
          <button
            onClick={() => setActiveImageIndex(null)}
            className="absolute top-6 right-6 p-2 text-[#bdc8ce] hover:text-white rounded-xl bg-[#19202c] border border-[#3e484d] transition z-10"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-6xl w-full max-h-[90vh] flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <img
              src={activeImageIndex === 'cover' ? displayedProject.thumbnail_url : gallery[activeImageIndex]}
              alt="Project View"
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl border border-[#3e484d] bg-[#070e19]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
