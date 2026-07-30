import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen, Plus, Search, Tag, Eye, Clock, Edit2, Trash2,
  Save, X, Loader2, AlertCircle, RefreshCw, FileText, CheckCircle2
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';
const labelCls = 'block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5';

export default function AdminBlog() {
  const { addToast } = useToast();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [editingPost, setEditingPost] = useState(null);
  const [form, setForm] = useState({ title: '', slug: '', excerpt: '', body_html: '', cover_image_url: '', tags: '', is_published: true });
  const [submitting, setSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/blog-posts?publishedOnly=false');
      setPosts(res.data?.data || res.data || []);
    } catch (err) {
      addToast('Failed to load blog posts.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { loadPosts(); }, [loadPosts]);

  const handleTitleChange = (title) => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    setForm(prev => ({ ...prev, title, slug }));
  };

  const openEditor = (post = null) => {
    if (post) {
      setEditingPost(post);
      setForm({
        title: post.title || '',
        slug: post.slug || '',
        excerpt: post.excerpt || '',
        body_html: post.body_html || post.content || '',
        cover_image_url: post.cover_image_url || '',
        tags: post.tags ? (Array.isArray(post.tags) ? post.tags.join(', ') : post.tags) : '',
        is_published: post.is_published !== undefined ? post.is_published : true,
      });
    } else {
      setEditingPost({ isNew: true });
      setForm({ title: '', slug: '', excerpt: '', body_html: '', cover_image_url: '', tags: '', is_published: true });
    }
    setPreviewMode(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const parsedTags = form.tags.split(',').map(t => t.trim()).filter(t => t !== '');
    const payload = {
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt,
      body_html: form.body_html,
      cover_image_url: form.cover_image_url || null,
      tags: parsedTags,
      is_published: form.is_published
    };
    try {
      if (editingPost.isNew) {
        await api.post('/blog-posts', payload);
        addToast('Blog post created!', 'success');
      } else {
        await api.patch(`/blog-posts/${editingPost.id}`, payload);
        addToast('Blog post updated!', 'success');
      }
      setEditingPost(null);
      loadPosts();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save blog post.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await api.delete(`/blog-posts/${id}`);
      addToast('Post deleted.', 'success');
      loadPosts();
    } catch { addToast('Failed to delete post.', 'error'); }
  };

  const filteredPosts = posts.filter(p => {
    const q = search.toLowerCase();
    return !q || p.title?.toLowerCase().includes(q) || p.excerpt?.toLowerCase().includes(q);
  });

  const published = posts.filter(p => p.is_published).length;
  const drafts = posts.length - published;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            Blog Manager
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            {published} published · {drafts} drafts
          </p>
        </div>
        <div className="flex gap-2">
          {!editingPost && (
            <>
              <button
                onClick={loadPosts}
                className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/8 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2 transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                onClick={() => openEditor()}
                className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-4 py-2 rounded-xl text-xs transition"
              >
                <Plus className="w-3.5 h-3.5" /> Compose Post
              </button>
            </>
          )}
        </div>
      </div>

      {editingPost ? (
        /* Editor View */
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 items-start">
          {/* Main Editor */}
          <form onSubmit={handleSave} className={`xl:col-span-4 ${card} p-6 space-y-5`}>
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h3 className="text-sm font-bold text-white">
                {editingPost.isNew ? 'New Article Draft' : 'Edit Article'}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewMode(!previewMode)}
                  className="text-[10px] font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/20 transition"
                >
                  {previewMode ? 'Editor' : 'Preview'}
                </button>
                <button type="button" onClick={() => setEditingPost(null)} className="text-slate-500 hover:text-white transition">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {previewMode ? (
              <div className="space-y-4 py-4 min-h-[400px]">
                <h1 className="text-3xl font-black text-white leading-tight">{form.title || 'Untitled Article'}</h1>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5" /> 5 min read · Preview
                </div>
                {form.excerpt && <p className="text-sm text-slate-400 font-semibold italic border-l-2 border-cyan-500/40 pl-3">{form.excerpt}</p>}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {form.tags.split(',').map(t => t.trim()).filter(Boolean).map(t => (
                    <span key={t} className="text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full">#{t}</span>
                  ))}
                </div>
                <div
                  className="border-t border-white/8 pt-6 text-sm text-slate-300 leading-relaxed whitespace-pre-line"
                  dangerouslySetInnerHTML={{ __html: form.body_html }}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>Article Title *</label>
                  <input
                    type="text" required value={form.title}
                    onChange={e => handleTitleChange(e.target.value)}
                    placeholder="e.g. Scaling Express controllers using dynamic routing"
                    className={`${inputCls} font-bold`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>URL Slug *</label>
                    <input
                      type="text" required value={form.slug}
                      onChange={e => setForm({ ...form, slug: e.target.value })}
                      placeholder="slug-path-here"
                      className={`${inputCls} font-mono text-xs`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tags (comma-separated)</label>
                    <input
                      type="text" value={form.tags}
                      onChange={e => setForm({ ...form, tags: e.target.value })}
                      placeholder="NestJS, SQL, Redis"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Featured Cover Image URL</label>
                  <div className="flex gap-3 items-center">
                    <input
                      type="url" value={form.cover_image_url}
                      onChange={e => setForm({ ...form, cover_image_url: e.target.value })}
                      placeholder="https://images.unsplash.com/photo-..."
                      className={inputCls}
                    />
                    {form.cover_image_url && (
                      <div className="w-12 h-10 rounded-lg overflow-hidden border border-white/20 flex-shrink-0 bg-slate-900">
                        <img src={form.cover_image_url} alt="Cover preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Excerpt / Summary *</label>
                  <input
                    type="text" required value={form.excerpt}
                    onChange={e => setForm({ ...form, excerpt: e.target.value })}
                    placeholder="Short engaging description for listing grids..."
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Body Content (HTML)</label>
                  <textarea
                    value={form.body_html}
                    onChange={e => setForm({ ...form, body_html: e.target.value })}
                    rows={12} required
                    placeholder="<h2>Introduction</h2><p>Write your article...</p>"
                    className={`${inputCls} resize-none font-mono text-xs`}
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <div
                    onClick={() => setForm({ ...form, is_published: !form.is_published })}
                    className={`w-10 h-5 rounded-full transition-all flex items-center px-0.5 ${form.is_published ? 'bg-cyan-500' : 'bg-white/10'}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${form.is_published ? 'translate-x-5' : ''}`} />
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    {form.is_published ? 'Published' : 'Draft'}
                  </span>
                </label>
              </div>
            )}

            <div className="flex gap-3 pt-2 border-t border-white/5">
              <button
                type="submit" disabled={submitting}
                className="flex items-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl text-sm font-bold transition disabled:opacity-60"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Article
              </button>
              <button
                type="button" onClick={() => setEditingPost(null)}
                className="px-5 py-2.5 bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-white/20 rounded-xl text-sm font-bold transition"
              >
                Cancel
              </button>
            </div>
          </form>

          {/* Tips Sidebar */}
          <div className={`xl:col-span-1 ${card} p-4 space-y-3`}>
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">HTML Tips</h3>
            <div className="space-y-2 text-[10px] text-slate-500 font-mono">
              {['<h2>Heading</h2>', '<p>Paragraph</p>', '<code>inline code</code>', '<ul><li>Item</li></ul>', '<strong>Bold</strong>'].map(tip => (
                <div key={tip} className="bg-white/3 border border-white/8 rounded-lg px-2 py-1.5 text-[9px]">{tip}</div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Posts List */
        <div className="space-y-5">
          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search articles..."
              className={`${inputCls} pl-10`}
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className={`${card} p-16 text-center`}>
              <AlertCircle className="w-8 h-8 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No articles match your search.</p>
              <button onClick={() => openEditor()} className="mt-4 text-xs text-cyan-400 hover:text-cyan-300 transition">
                + Compose your first post
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredPosts.map(post => (
                <div key={post.id} className={`${card} p-5 flex flex-col justify-between hover:border-white/15 transition-all group`}>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                        post.is_published
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-white/5 text-slate-500 border-white/10'
                      }`}>
                        {post.is_published ? <><CheckCircle2 className="w-2.5 h-2.5 inline mr-1" />Published</> : 'Draft'}
                      </span>
                      <span className="text-[10px] text-slate-600 font-mono">
                        {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-slate-200 text-sm leading-snug group-hover:text-white transition line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{post.excerpt}</p>
                    {post.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {post.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-[9px] font-semibold text-slate-600 bg-white/3 border border-white/8 rounded px-1.5 py-0.5">
                            #{tag}
                          </span>
                        ))}
                        {post.tags.length > 3 && <span className="text-[9px] text-slate-700">+{post.tags.length - 3}</span>}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-4 opacity-0 group-hover:opacity-100 transition">
                    <span className="text-[10px] text-slate-600">
                      {post.body_html ? `${Math.ceil(post.body_html.replace(/<[^>]+>/g, '').split(' ').length / 200)} min read` : '—'}
                    </span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditor(post)}
                        className="p-1.5 text-slate-500 hover:text-cyan-400 rounded-lg hover:bg-cyan-500/10 transition"
                        title="Edit post"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition"
                        title="Delete post"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
