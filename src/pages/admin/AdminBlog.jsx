import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  BookOpen, Plus, Search, Tag, Eye, Clock, Edit2, Trash2,
  Save, X, Loader2, AlertCircle, RefreshCw, CheckCircle2,
  Upload, Image, Folder
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';
const labelCls = 'block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5';

const BLOG_CATEGORIES = [
  'Software Development',
  'Artificial Intelligence',
  'Web Development',
  'Backend Engineering',
  'Frontend Engineering',
  'Mobile Development',
  'Cloud & DevOps',
  'Cybersecurity',
  'Databases',
  'Technology Insights',
  'Project Case Studies',
  'Career & Freelancing',
  'Business Technology',
  'UI/UX Design',
  'Programming Tutorials',
];

export default function AdminBlog() {
  const { addToast } = useToast();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [editingPost, setEditingPost] = useState(null);
  const [form, setForm] = useState({
    title: '', slug: '', category: '', excerpt: '',
    body_html: '', cover_image_url: '', tags: '', is_published: true
  });
  const [submitting, setSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const fileInputRef = useRef(null);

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
        category: post.category || '',
        excerpt: post.excerpt || '',
        body_html: post.body_html || post.content || '',
        cover_image_url: post.cover_image_url || '',
        tags: post.tags ? (Array.isArray(post.tags) ? post.tags.join(', ') : post.tags) : '',
        is_published: post.is_published !== undefined ? post.is_published : true,
      });
    } else {
      setEditingPost({ isNew: true });
      setForm({ title: '', slug: '', category: '', excerpt: '', body_html: '', cover_image_url: '', tags: '', is_published: true });
    }
    setPreviewMode(false);
  };

  // Upload image to Cloudinary via backend API
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('Please select a valid image file.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      addToast('Image must be under 10MB.', 'error');
      return;
    }

    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'blogs');

      const res = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.url) {
        setForm(prev => ({ ...prev, cover_image_url: res.data.url }));
        addToast('Image uploaded to Cloudinary!', 'success');
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Image upload failed.', 'error');
    } finally {
      setImageUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const parsedTags = form.tags.split(',').map(t => t.trim()).filter(t => t !== '');
    // Use undefined (not null) for optional string fields so class-validator @IsString doesn't reject them
    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      ...(form.category ? { category: form.category } : {}),
      ...(form.excerpt ? { excerpt: form.excerpt.trim() } : {}),
      body_html: form.body_html,
      ...(form.cover_image_url?.trim() ? { cover_image_url: form.cover_image_url.trim() } : {}),
      tags: parsedTags,
      is_published: form.is_published,
    };
    try {
      if (editingPost.isNew) {
        await api.post('/blog-posts', payload);
        addToast('Blog post created and saved!', 'success');
      } else {
        await api.patch(`/blog-posts/${editingPost.id}`, payload);
        addToast('Blog post updated successfully!', 'success');
      }
      setEditingPost(null);
      loadPosts();
    } catch (err) {
      const msg = err.response?.data?.message;
      addToast(Array.isArray(msg) ? msg.join(', ') : (msg || 'Failed to save blog post.'), 'error');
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
            {published} published · {drafts} drafts · {posts.length} total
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
                <Plus className="w-3.5 h-3.5" /> New Article
              </button>
            </>
          )}
        </div>
      </div>

      {editingPost ? (
        /* ─── EDITOR ─── */
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 items-start">
          <form onSubmit={handleSave} className={`xl:col-span-4 ${card} p-6 space-y-5`}>
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h3 className="text-sm font-bold text-white">
                {editingPost.isNew ? '✏️ Compose New Article' : '📝 Edit Article'}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewMode(!previewMode)}
                  className="text-[10px] font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/20 transition"
                >
                  {previewMode ? '← Editor' : 'Preview →'}
                </button>
                <button type="button" onClick={() => setEditingPost(null)} className="text-slate-500 hover:text-white transition">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {previewMode ? (
              <div className="space-y-4 py-4 min-h-[400px]">
                {form.cover_image_url && (
                  <div className="aspect-video w-full rounded-xl overflow-hidden border border-white/10">
                    <img src={form.cover_image_url} alt="Cover" className="w-full h-full object-cover" />
                  </div>
                )}
                {form.category && (
                  <span className="text-[10px] font-bold px-3 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full uppercase tracking-wider">
                    {form.category}
                  </span>
                )}
                <h1 className="text-3xl font-black text-white leading-tight">{form.title || 'Untitled Article'}</h1>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5" /> {Math.max(1, Math.ceil(form.body_html.replace(/<[^>]+>/g, '').split(/\s+/).length / 200))} min read · Preview
                </div>
                {form.excerpt && <p className="text-sm text-slate-400 font-semibold italic border-l-2 border-cyan-500/40 pl-3">{form.excerpt}</p>}
                <div className="flex flex-wrap gap-1.5">
                  {form.tags.split(',').map(t => t.trim()).filter(Boolean).map(t => (
                    <span key={t} className="text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full">#{t}</span>
                  ))}
                </div>
                <div
                  className="border-t border-white/8 pt-6 text-sm text-slate-300 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: form.body_html }}
                />
              </div>
            ) : (
              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className={labelCls}>Article Title *</label>
                  <input
                    type="text" required value={form.title}
                    onChange={e => handleTitleChange(e.target.value)}
                    placeholder="e.g. How I Built a Multi-Tenant SaaS with NestJS"
                    className={`${inputCls} font-bold text-base`}
                  />
                </div>

                {/* Slug + Category */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>URL Slug *</label>
                    <input
                      type="text" required value={form.slug}
                      onChange={e => setForm({ ...form, slug: e.target.value })}
                      placeholder="my-article-slug"
                      className={`${inputCls} font-mono text-xs`}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Category *</label>
                    <select
                      value={form.category}
                      onChange={e => setForm({ ...form, category: e.target.value })}
                      className={`${inputCls} cursor-pointer`}
                      required
                    >
                      <option value="">— Select Category —</option>
                      {BLOG_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className={labelCls}>Tags (comma-separated)</label>
                  <input
                    type="text" value={form.tags}
                    onChange={e => setForm({ ...form, tags: e.target.value })}
                    placeholder="React, NestJS, TypeScript, PostgreSQL"
                    className={inputCls}
                  />
                </div>

                {/* Cover Image Upload */}
                <div>
                  <label className={labelCls}>Featured Cover Image</label>
                  <div className="space-y-3">
                    {/* Upload button */}
                    <div className="flex gap-3 items-center">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="cover-upload"
                      />
                      <label
                        htmlFor="cover-upload"
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border cursor-pointer text-xs font-bold transition-all ${
                          imageUploading
                            ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-400 cursor-wait'
                            : 'border-white/10 bg-white/5 text-slate-400 hover:text-white hover:border-cyan-500/40'
                        }`}
                      >
                        {imageUploading ? (
                          <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading to Cloudinary...</>
                        ) : (
                          <><Upload className="w-3.5 h-3.5" /> Upload Image to Cloudinary</>
                        )}
                      </label>
                      <span className="text-[10px] text-slate-600">or paste URL below</span>
                    </div>

                    {/* URL paste input */}
                    <div className="flex gap-3 items-center">
                      <div className="relative flex-grow">
                        <Image className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
                        <input
                          type="text"
                          value={form.cover_image_url}
                          onChange={e => setForm({ ...form, cover_image_url: e.target.value })}
                          placeholder="https://res.cloudinary.com/da6iwndzu/image/upload/..."
                          className={`${inputCls} pl-9 font-mono text-xs`}
                        />
                      </div>
                      {form.cover_image_url?.trim() && (
                        <div className="w-14 h-10 rounded-lg overflow-hidden border border-white/20 flex-shrink-0 bg-slate-900">
                          <img
                            src={form.cover_image_url.trim()}
                            alt="Preview"
                            className="w-full h-full object-cover"
                            onError={e => { e.target.onerror = null; e.target.style.opacity = '0.3'; }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Cloud folder info */}
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-600">
                      <Folder className="w-3 h-3" />
                      Cloudinary cloud: <code className="text-cyan-600">da6iwndzu</code> — folder: <code className="text-cyan-600">portfolio/blogs</code>
                    </div>
                  </div>
                </div>

                {/* Excerpt */}
                <div>
                  <label className={labelCls}>Excerpt / Meta Description *</label>
                  <input
                    type="text" required value={form.excerpt}
                    onChange={e => setForm({ ...form, excerpt: e.target.value })}
                    placeholder="Short description (150-160 chars for best SEO)..."
                    className={inputCls}
                    maxLength={200}
                  />
                  <p className="text-[9px] text-slate-600 mt-1">{form.excerpt.length}/200 chars</p>
                </div>

                {/* Body HTML */}
                <div>
                  <label className={labelCls}>Article Body (HTML) *</label>
                  <textarea
                    value={form.body_html}
                    onChange={e => setForm({ ...form, body_html: e.target.value })}
                    rows={14} required
                    placeholder="<h2>Introduction</h2><p>Write your article...</p>"
                    className={`${inputCls} resize-none font-mono text-xs leading-relaxed`}
                  />
                </div>

                {/* Publish toggle */}
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div
                    onClick={() => setForm({ ...form, is_published: !form.is_published })}
                    className={`w-11 h-6 rounded-full transition-all flex items-center px-0.5 ${form.is_published ? 'bg-cyan-500' : 'bg-white/10'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${form.is_published ? 'translate-x-5' : ''}`} />
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    {form.is_published ? '🟢 Published' : '🟡 Draft (won\'t appear on site)'}
                  </span>
                </label>
              </div>
            )}

            <div className="flex gap-3 pt-2 border-t border-white/5">
              <button
                type="submit" disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl text-sm font-bold transition disabled:opacity-60"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {editingPost?.isNew ? 'Publish Article' : 'Save Changes'}
              </button>
              <button
                type="button" onClick={() => setEditingPost(null)}
                className="px-5 py-2.5 bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-white/20 rounded-xl text-sm font-bold transition"
              >
                Cancel
              </button>
            </div>
          </form>

          {/* HTML Tips Sidebar */}
          <div className={`xl:col-span-1 ${card} p-4 space-y-4`}>
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">HTML Tags</h3>
            <div className="space-y-2 text-[10px] text-slate-500 font-mono">
              {[
                '<h2>Section Heading</h2>',
                '<h3>Sub-heading</h3>',
                '<p>Paragraph text</p>',
                '<ul><li>Item</li></ul>',
                '<ol><li>Step</li></ol>',
                '<strong>Bold text</strong>',
                '<code>inline code</code>',
                '<pre><code>block</code></pre>',
                '<a href="">Link</a>',
              ].map(tip => (
                <div key={tip} className="bg-white/3 border border-white/8 rounded-lg px-2 py-1.5 text-[9px] cursor-pointer hover:text-cyan-400 hover:border-cyan-500/20 transition" onClick={() => {
                  navigator.clipboard?.writeText(tip).catch(() => {});
                }}>{tip}</div>
              ))}
            </div>
            <div className="border-t border-white/5 pt-3">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">SEO Tips</h3>
              <ul className="text-[9px] text-slate-600 space-y-1.5">
                <li>✅ Start with H2 heading</li>
                <li>✅ Use keywords in title & excerpt</li>
                <li>✅ 800+ words is ideal</li>
                <li>✅ Add cover image always</li>
                <li>✅ Select the right category</li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        /* ─── POST LIST ─── */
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
              <p className="text-slate-500 text-sm">No articles found.</p>
              <button onClick={() => openEditor()} className="mt-4 text-xs text-cyan-400 hover:text-cyan-300 transition font-bold">
                + Compose your first post
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredPosts.map(post => (
                <div key={post.id} className={`${card} overflow-hidden flex flex-col hover:border-white/15 transition-all group`}>
                  {/* Cover thumbnail */}
                  {post.cover_image_url ? (
                    <div className="aspect-[16/8] bg-slate-900 overflow-hidden">
                      <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500 brightness-90" />
                    </div>
                  ) : (
                    <div className="aspect-[16/8] bg-gradient-to-tr from-[#0B1524] to-[#132237] flex items-center justify-center">
                      <Image className="w-8 h-8 text-slate-700" />
                    </div>
                  )}

                  <div className="p-5 flex flex-col flex-grow gap-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className={`text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                        post.is_published
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        {post.is_published ? <><CheckCircle2 className="w-2.5 h-2.5 inline mr-1" />Published</> : '⏳ Draft'}
                      </span>
                      {post.category && (
                        <span className="text-[9px] font-semibold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full truncate max-w-[120px]">
                          {post.category}
                        </span>
                      )}
                    </div>

                    <h3 className="font-extrabold text-slate-200 text-sm leading-snug group-hover:text-white transition line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed flex-grow">{post.excerpt}</p>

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

                    <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-auto">
                      <span className="text-[9px] text-slate-600 font-mono">
                        {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => openEditor(post)}
                          className="p-1.5 text-slate-500 hover:text-cyan-400 rounded-lg hover:bg-cyan-500/10 transition"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
