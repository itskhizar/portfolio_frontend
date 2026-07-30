import React, { useState, useEffect, useCallback } from 'react';
import {
  User, Code, Compass, Image, Award, Plus, Trash2, Edit3, Save,
  Loader2, RefreshCw, FileCode2, GraduationCap, Upload
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapData, unwrapList } from '../../utils/apiHelpers';
import { formatExternalUrl } from '../../utils/urlHelper';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';
const labelCls = 'block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5';

const TABS = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'skills', label: 'Skills', icon: Code },
  { key: 'journey', label: 'Journey', icon: Compass },
  { key: 'qualifications', label: 'Qualifications', icon: GraduationCap },
  { key: 'projects', label: 'Projects', icon: Image },
  { key: 'services', label: 'Services', icon: Award },
];

export default function AdminCMS() {
  const { addToast } = useToast();
  const [tab, setTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({});
  const [skills, setSkills] = useState([]);
  const [journey, setJourney] = useState([]);
  const [qualifications, setQualifications] = useState([]);
  const [projects, setProjects] = useState([]);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [cmsForm, setCmsForm] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleDirectUpload = async (e, fieldName) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      addToast('Image file must be under 10MB.', 'error');
      return;
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'portfolio');

      const res = await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.url) {
        setCmsForm(prev => ({ ...prev, [fieldName]: res.data.url }));
        addToast('Uploaded directly to Cloudinary portfolio folder!', 'success');
      }
    } catch (err) {
      const errMsg = err?.response?.data?.message || 'Cloudinary upload failed.';
      addToast(errMsg, 'error');
    } finally {
      setUploadingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const loadCMSData = useCallback(async () => {
    setLoading(true);
    try {
      const [profRes, skillRes, journeyRes, projectRes, serviceRes, catRes, qualRes] = await Promise.all([
        api.get('/profile').catch(() => ({ data: {} })),
        api.get('/skills?limit=100').catch(() => ({ data: [] })),
        api.get('/journey?limit=100').catch(() => ({ data: [] })),
        api.get('/portfolio-projects?limit=100').catch(() => ({ data: [] })),
        api.get('/services?limit=100').catch(() => ({ data: [] })),
        api.get('/service-categories?limit=100').catch(() => ({ data: [] })),
        api.get('/qualifications?limit=100').catch(() => ({ data: [] })),
      ]);
      setProfile(unwrapData(profRes) || {});
      setSkills(unwrapList(skillRes));
      setJourney(unwrapList(journeyRes));
      setProjects(unwrapList(projectRes));
      setServices(unwrapList(serviceRes));
      setCategories(unwrapList(catRes));
      setQualifications(unwrapList(qualRes));
    } catch { addToast('Failed to load CMS data.', 'error'); }
    finally { setLoading(false); }
  }, [addToast]);

  useEffect(() => { loadCMSData(); }, [loadCMSData]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.patch('/profile', {
        full_name: profile.full_name,
        professional_title: profile.professional_title,
        tagline: profile.tagline,
        bio: profile.bio,
        location: profile.location,
        email_public: profile.email_public || profile.email,
        whatsapp_number: profile.whatsapp_number,
        linkedin_url: profile.linkedin_url,
        github_url: profile.github_url,
        twitter_url: profile.twitter_url,
        availability_status: profile.availability_status,
      });
      setProfile(unwrapData(res) || profile);
      addToast('Profile updated!', 'success');
    } catch { addToast('Failed to update profile.', 'error'); }
    finally { setSubmitting(false); }
  };

  const openEditor = (type, item = null) => {
    setEditingItem(item ? { ...item, type } : { type, isNew: true });
    if (item) {
      // Convert tech_stack array to comma-separated string for the input field
      setCmsForm({
        ...item,
        tech_stack_input: Array.isArray(item.tech_stack) ? item.tech_stack.join(', ') : (item.tech_stack || ''),
        image_url: item.thumbnail_url || item.image_url || '',
        repository_url: item.github_url || item.repository_url || '',
        live_demo_url: item.live_url || item.live_demo_url || '',
      });
    } else {
      const defaults = {
        skill: { name: '', category: '', proficiency_level: 4, icon_url: '', is_active: true },
        journey: { title: '', company_name: '', milestone_type: 'career', event_date: '', description: '', icon_url: '' },
        project: { title: '', short_description: '', full_description: '', is_featured: false, repository_url: '', live_demo_url: '', image_url: '', tech_stack_input: '', is_published: true },
        service: { name: '', description: '', price_from: '', delivery_days: '', category_id: '', is_active: true },
        qualification: { title: '', institution: '', type: 'degree', year: '', description: '', icon: '', display_order: 0, is_active: true },
      };
      setCmsForm(defaults[type] || {});
    }
  };

  const handleSaveCMSItem = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const { type, isNew, id } = editingItem;
    const endpoints = { skill: '/skills', journey: '/journey', project: '/portfolio-projects', service: '/services', qualification: '/qualifications' };
    const endpoint = endpoints[type];
    let payload = { ...cmsForm };
    if (type === 'journey') {
      payload = {
        title: cmsForm.title,
        description: cmsForm.description,
        milestone_date: cmsForm.event_date || cmsForm.milestone_date,
        icon: cmsForm.icon_url || cmsForm.icon,
        display_order: cmsForm.display_order || 0,
      };
    }
    if (type === 'project') {
      const techArr = (cmsForm.tech_stack_input || '')
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);
      const rawGithub = cmsForm.repository_url || cmsForm.github_url || '';
      const rawLive = cmsForm.live_demo_url || cmsForm.live_url || '';
      payload = {
        ...cmsForm,
        github_url: rawGithub ? formatExternalUrl(rawGithub) : '',
        live_url: rawLive ? formatExternalUrl(rawLive) : '',
        thumbnail_url: cmsForm.image_url || cmsForm.thumbnail_url || '',
        tech_stack: techArr,
      };
      delete payload.repository_url;
      delete payload.live_demo_url;
      delete payload.image_url;
      delete payload.tech_stack_input;
    }
    if (type === 'service') {
      // Build a clean payload with ONLY whitelisted fields the DTO accepts
      const catId = cmsForm.category_id || cmsForm.service_category_id;
      const cleanPayload = {
        name: cmsForm.name,
        is_active: cmsForm.is_active !== false,
      };

      if (catId && String(catId).trim() !== '') cleanPayload.category_id = String(catId).trim();
      if (cmsForm.description && cmsForm.description.trim() !== '') cleanPayload.description = cmsForm.description.trim();

      const priceNum = parseFloat(cmsForm.price_from);
      if (!isNaN(priceNum) && priceNum > 0) cleanPayload.price_from = priceNum;

      const daysNum = parseInt(cmsForm.delivery_days, 10);
      if (!isNaN(daysNum) && daysNum > 0) cleanPayload.delivery_days = daysNum;

      if (cmsForm.icon_url && cmsForm.icon_url.trim() !== '') cleanPayload.icon_url = cmsForm.icon_url.trim();

      const orderNum = parseInt(cmsForm.display_order, 10);
      if (!isNaN(orderNum)) cleanPayload.display_order = orderNum;

      payload = cleanPayload;
    }
    try {
      if (isNew) {
        await api.post(endpoint, payload);
        addToast('Created successfully!', 'success');
      } else {
        await api.patch(`${endpoint}/${id}`, payload);
        addToast('Updated successfully!', 'success');
      }
      setEditingItem(null);
      loadCMSData();
    } catch (err) {
      const errMsg = err?.response?.data?.message;
      const detail = Array.isArray(errMsg) ? errMsg.join(', ') : (errMsg || 'Operation failed.');
      addToast(detail, 'error');
    }
    finally { setSubmitting(false); }
  };

  const handleDeleteCMSItem = async (type, id) => {
    if (!window.confirm('Delete this item?')) return;
    const endpoints = { skill: '/skills', journey: '/journey', project: '/portfolio-projects', service: '/services', qualification: '/qualifications' };
    try {
      await api.delete(`${endpoints[type]}/${id}`);
      addToast('Deleted.', 'success');
      loadCMSData();
    } catch { addToast('Failed to delete.', 'error'); }
  };

  const selectCls = `${inputCls} bg-white/5`;

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileCode2 className="w-5 h-5 text-cyan-400" />
            Portfolio CMS
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Manage site copy, stacks, projects &amp; offerings.</p>
        </div>
        <button
          onClick={loadCMSData}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/8 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 border-b border-white/8 overflow-x-auto">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => { setTab(t.key); setEditingItem(null); }}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold whitespace-nowrap border-b-2 transition-all -mb-px ${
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

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
        </div>
      ) : editingItem ? (
        /* ── Editor Form ── */
        <form onSubmit={handleSaveCMSItem} className={`${card} p-6 max-w-2xl space-y-5`}>
          <div className="flex items-center justify-between pb-3 border-b border-white/8">
            <h3 className="font-bold text-white text-sm">
              {editingItem.isNew ? 'Create New' : 'Edit'} <span className="capitalize text-cyan-400">{editingItem.type}</span>
            </h3>
            <button type="button" onClick={() => setEditingItem(null)} className="text-xs font-bold text-slate-500 hover:text-slate-300 transition">
              Cancel
            </button>
          </div>

          <div className="space-y-4">
            {/* SKILL FIELDS */}
            {editingItem.type === 'skill' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Skill Name *</label>
                    <input type="text" required value={cmsForm.name || ''} onChange={e => setCmsForm({ ...cmsForm, name: e.target.value })} className={inputCls} placeholder="e.g. React" />
                  </div>
                  <div>
                    <label className={labelCls}>Category *</label>
                    <select required value={cmsForm.category || ''} onChange={e => setCmsForm({ ...cmsForm, category: e.target.value })} className={selectCls}>
                      <option value="">Select...</option>
                      {['Frontend', 'Backend', 'Database', 'DevOps', 'Tools', 'Design'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Proficiency (1–5)</label>
                    <input type="number" min="1" max="5" value={cmsForm.proficiency_level || 4} onChange={e => setCmsForm({ ...cmsForm, proficiency_level: Number(e.target.value) })} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Icon URL</label>
                    <input type="text" value={cmsForm.icon_url || ''} onChange={e => setCmsForm({ ...cmsForm, icon_url: e.target.value })} className={inputCls} placeholder="https://..." />
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={cmsForm.is_active ?? true} onChange={e => setCmsForm({ ...cmsForm, is_active: e.target.checked })} className="rounded accent-cyan-400" />
                  <span className="text-xs font-bold text-slate-400">Active</span>
                </label>
              </>
            )}

            {/* JOURNEY FIELDS */}
            {editingItem.type === 'journey' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Title *</label>
                    <input type="text" required value={cmsForm.title || ''} onChange={e => setCmsForm({ ...cmsForm, title: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Company / School *</label>
                    <input type="text" required value={cmsForm.company_name || ''} onChange={e => setCmsForm({ ...cmsForm, company_name: e.target.value })} className={inputCls} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Event Type *</label>
                    <select required value={cmsForm.milestone_type || 'career'} onChange={e => setCmsForm({ ...cmsForm, milestone_type: e.target.value })} className={selectCls}>
                      {['career', 'education', 'achievement'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Date *</label>
                    <input type="date" required value={cmsForm.event_date ? cmsForm.event_date.slice(0, 10) : ''} onChange={e => setCmsForm({ ...cmsForm, event_date: e.target.value })} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Description</label>
                  <textarea rows={4} value={cmsForm.description || ''} onChange={e => setCmsForm({ ...cmsForm, description: e.target.value })} className={`${inputCls} resize-none`} />
                </div>
              </>
            )}

            {/* PROJECT FIELDS */}
            {editingItem.type === 'project' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Project Title *</label>
                    <input type="text" required value={cmsForm.title || ''} onChange={e => setCmsForm({ ...cmsForm, title: e.target.value })} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Category Tag *</label>
                    <select required value={cmsForm.category || ''} onChange={e => setCmsForm({ ...cmsForm, category: e.target.value })} className={selectCls}>
                      <option value="">Select category...</option>
                      {Array.from(new Set([
                        ...services.map(s => s.name),
                        ...categories.map(c => c.name),
                        'Web App', 'Mobile App', 'SaaS', 'API', 'E-Commerce', 'WordPress', 'Shopify', 'UI/UX Design', 'Other'
                      ].filter(Boolean))).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Short Summary *</label>
                  <input type="text" required value={cmsForm.short_description || ''} onChange={e => setCmsForm({ ...cmsForm, short_description: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Full Description (Markdown)</label>
                  <textarea rows={5} value={cmsForm.full_description || ''} onChange={e => setCmsForm({ ...cmsForm, full_description: e.target.value })} className={`${inputCls} resize-none font-mono text-xs`} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Cover Image URL / File Upload</label>
                    <div className="flex gap-2 items-center">
                      <input type="text" value={cmsForm.image_url || ''} onChange={e => setCmsForm({ ...cmsForm, image_url: e.target.value })} className={inputCls} placeholder="https://..." />
                      <label className="flex-shrink-0 cursor-pointer px-3 py-2.5 bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 text-cyan-400 font-bold text-xs rounded-xl transition flex items-center gap-1.5 select-none">
                        {uploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span>Upload</span>
                        <input type="file" accept="image/*" className="hidden" onChange={e => handleDirectUpload(e, 'image_url')} disabled={uploadingImage} />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Repository URL</label>
                    <input type="text" value={cmsForm.repository_url || ''} onChange={e => setCmsForm({ ...cmsForm, repository_url: e.target.value })} className={inputCls} placeholder="https://github.com/..." />
                  </div>
                  <div>
                    <label className={labelCls}>Live Demo URL</label>
                    <input type="text" value={cmsForm.live_demo_url || ''} onChange={e => setCmsForm({ ...cmsForm, live_demo_url: e.target.value })} className={inputCls} placeholder="https://..." />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Technologies (comma-separated) *</label>
                  <input
                    type="text"
                    value={cmsForm.tech_stack_input || ''}
                    onChange={e => setCmsForm({ ...cmsForm, tech_stack_input: e.target.value })}
                    className={inputCls}
                    placeholder="e.g. React, Node.js, PostgreSQL, Tailwind CSS"
                  />
                  <p className="text-[10px] text-slate-600 mt-1">Separate each technology with a comma. These appear as tags on the public portfolio page.</p>
                </div>
                <div className="flex gap-5">
                  {[
                    { key: 'is_featured', label: 'Featured Project' },
                    { key: 'is_published', label: 'Published' },
                  ].map(f => (
                    <label key={f.key} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={cmsForm[f.key] ?? false} onChange={e => setCmsForm({ ...cmsForm, [f.key]: e.target.checked })} className="rounded accent-cyan-400" />
                      <span className="text-xs font-bold text-slate-400">{f.label}</span>
                    </label>
                  ))}
                </div>
              </>
            )}

            {/* SERVICE FIELDS */}
            {editingItem.type === 'service' && (
              <>
                <div>
                  <label className={labelCls}>Service Name *</label>
                  <input type="text" required value={cmsForm.name || ''} onChange={e => setCmsForm({ ...cmsForm, name: e.target.value })} className={inputCls} placeholder="e.g. Web Development" />
                </div>
                <div>
                  <label className={labelCls}>Category (Optional)</label>
                  <select value={cmsForm.category_id || cmsForm.service_category_id || ''} onChange={e => setCmsForm({ ...cmsForm, category_id: e.target.value })} className={selectCls}>
                    <option value="">No Category (Standalone Service)</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Starting Price ($)</label>
                    <input type="number" min="0" value={cmsForm.price_from ?? ''} onChange={e => setCmsForm({ ...cmsForm, price_from: e.target.value ? Number(e.target.value) : '' })} className={inputCls} placeholder="e.g. 1500" />
                  </div>
                  <div>
                    <label className={labelCls}>Delivery Time (Days)</label>
                    <input type="number" min="1" value={cmsForm.delivery_days ?? ''} onChange={e => setCmsForm({ ...cmsForm, delivery_days: e.target.value ? Number(e.target.value) : '' })} className={inputCls} placeholder="e.g. 7" />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Description *</label>
                  <textarea rows={3} required value={cmsForm.description || ''} onChange={e => setCmsForm({ ...cmsForm, description: e.target.value })} className={`${inputCls} resize-none`} placeholder="Describe the service offerings..." />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={cmsForm.is_active ?? true} onChange={e => setCmsForm({ ...cmsForm, is_active: e.target.checked })} className="rounded accent-cyan-400" />
                  <span className="text-xs font-bold text-slate-400">Active Offering</span>
                </label>
              </>
            )}

            {/* QUALIFICATION FIELDS */}
            {editingItem.type === 'qualification' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Title / Degree / Certification *</label>
                    <input type="text" required value={cmsForm.title || ''} onChange={e => setCmsForm({ ...cmsForm, title: e.target.value })} className={inputCls} placeholder="e.g. B.S. Computer Science" />
                  </div>
                  <div>
                    <label className={labelCls}>Institution *</label>
                    <input type="text" required value={cmsForm.institution || ''} onChange={e => setCmsForm({ ...cmsForm, institution: e.target.value })} className={inputCls} placeholder="e.g. Stanford University" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Type *</label>
                    <select required value={cmsForm.type || 'degree'} onChange={e => setCmsForm({ ...cmsForm, type: e.target.value })} className={selectCls}>
                      <option value="degree">Degree</option>
                      <option value="certification">Certification</option>
                      <option value="course">Course</option>
                      <option value="achievement">Achievement</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Year (e.g. 2026 or 2022-2026) *</label>
                    <input type="text" required value={cmsForm.year || ''} onChange={e => setCmsForm({ ...cmsForm, year: e.target.value })} className={inputCls} placeholder="e.g. 2026" />
                  </div>
                  <div>
                    <label className={labelCls}>Display Order</label>
                    <input type="number" value={cmsForm.display_order || 0} onChange={e => setCmsForm({ ...cmsForm, display_order: Number(e.target.value) })} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Description</label>
                  <textarea rows={3} value={cmsForm.description || ''} onChange={e => setCmsForm({ ...cmsForm, description: e.target.value })} className={`${inputCls} resize-none`} placeholder="Describe details, honors, major coursework..." />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={cmsForm.is_active ?? true} onChange={e => setCmsForm({ ...cmsForm, is_active: e.target.checked })} className="rounded accent-cyan-400" />
                  <span className="text-xs font-bold text-slate-400">Active</span>
                </label>
              </>
            )}
          </div>

          <div className="flex gap-3 pt-2 border-t border-white/8">
            <button type="submit" disabled={submitting} className="flex items-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl text-xs font-bold transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50">
              {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save
            </button>
            <button type="button" onClick={() => setEditingItem(null)} className="px-5 py-2.5 bg-white/5 hover:bg-white/8 text-slate-400 hover:text-white border border-white/10 rounded-xl text-xs font-bold transition-all">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">

          {/* ── PROFILE TAB ── */}
          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className={`${card} p-6 space-y-5 max-w-4xl`}>
              <h3 className="font-bold text-white text-sm pb-3 border-b border-white/8">Profile Settings</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input type="text" required value={profile.full_name || ''} onChange={e => setProfile({ ...profile, full_name: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Professional Title</label>
                  <input type="text" required value={profile.professional_title || ''} onChange={e => setProfile({ ...profile, professional_title: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Email</label>
                  <input type="email" required value={profile.email || ''} onChange={e => setProfile({ ...profile, email: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Location</label>
                  <input type="text" value={profile.location || ''} onChange={e => setProfile({ ...profile, location: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Availability</label>
                  <select value={profile.availability_status || 'available'} onChange={e => setProfile({ ...profile, availability_status: e.target.value })} className={selectCls}>
                    <option value="available">Available</option>
                    <option value="busy">Busy</option>
                    <option value="unavailable">Unavailable</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={labelCls}>Biography</label>
                <textarea rows={5} value={profile.bio || ''} onChange={e => setProfile({ ...profile, bio: e.target.value })} className={`${inputCls} resize-none`} />
              </div>
              <div>
                <label className={labelCls}>Payment Instructions</label>
                <textarea rows={3} value={profile.payment_info || ''} onChange={e => setProfile({ ...profile, payment_info: e.target.value })} className={`${inputCls} resize-none`} />
              </div>
              <button type="submit" disabled={submitting} className="flex items-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl text-xs font-bold transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50">
                {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Save Profile
              </button>
            </form>
          )}

          {/* ── SKILLS TAB ── */}
          {tab === 'skills' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => openEditor('skill')} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-lg shadow-cyan-500/20">
                  <Plus className="w-3.5 h-3.5" /> Add Skill
                </button>
              </div>
              <div className={`${card} overflow-hidden`}>
                <table className="w-full">
                  <thead className="border-b border-white/8">
                    <tr>{['Skill', 'Category', 'Level', 'Status', ''].map(h => (
                      <th key={h} className="text-left py-3 px-4 text-[10px] font-bold text-slate-600 uppercase tracking-widest">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {skills.map(s => (
                      <tr key={s.id} className="hover:bg-white/3 transition group">
                        <td className="py-3.5 px-4 text-sm font-semibold text-slate-200">{s.name}</td>
                        <td className="py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{s.category}</td>
                        <td className="py-3.5 px-4 text-xs text-slate-400 font-mono">{s.proficiency_level || 4}/5</td>
                        <td className="py-3.5 px-4">
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${s.is_active ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-white/5 text-slate-500 border-white/10'}`}>
                            {s.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition">
                            <button onClick={() => openEditor('skill', s)} className="p-1.5 text-slate-500 hover:text-cyan-400 transition"><Edit3 className="w-3.5 h-3.5" /></button>
                            <button onClick={() => handleDeleteCMSItem('skill', s.id)} className="p-1.5 text-slate-500 hover:text-red-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── JOURNEY TAB ── */}
          {tab === 'journey' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => openEditor('journey')} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-lg shadow-cyan-500/20">
                  <Plus className="w-3.5 h-3.5" /> Add Milestone
                </button>
              </div>
              <div className="space-y-3">
                {journey.map(item => (
                  <div key={item.id} className={`${card} p-5 flex items-start justify-between gap-4 hover:border-white/15 transition-all`}>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-mono font-bold text-slate-600">{item.event_date ? new Date(item.event_date).toLocaleDateString() : 'Ongoing'}</div>
                      <h4 className="font-bold text-white text-sm mt-1">{item.title}</h4>
                      <div className="text-xs text-slate-400 font-semibold mt-0.5">{item.company_name}</div>
                      <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-2">{item.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-3 flex-shrink-0">
                      <span className="text-[10px] font-bold tracking-widest uppercase bg-cyan-500/10 text-cyan-400 px-2.5 py-0.5 rounded-full border border-cyan-500/20">{item.milestone_type}</span>
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEditor('journey', item)} className="p-1.5 text-slate-500 hover:text-cyan-400 transition"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDeleteCMSItem('journey', item.id)} className="p-1.5 text-slate-500 hover:text-red-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── PROJECTS TAB ── */}
          {tab === 'projects' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => openEditor('project')} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-lg shadow-cyan-500/20">
                  <Plus className="w-3.5 h-3.5" /> Add Project
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map(proj => (
                  <div key={proj.id} className={`${card} p-4 flex gap-4 hover:border-white/15 transition-all group`}>
                    <div className="w-20 h-20 bg-white/5 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center border border-white/8">
                      {proj.image_url
                        ? <img src={proj.image_url} alt={proj.title} className="w-full h-full object-cover" />
                        : <Image className="w-7 h-7 text-slate-600" />}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-white text-sm truncate">{proj.title}</h4>
                          {proj.is_featured && <span className="text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded-full">Featured</span>}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">{proj.short_description}</p>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${proj.is_published ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-white/5 text-slate-500 border-white/10'}`}>
                          {proj.is_published ? 'Live' : 'Draft'}
                        </span>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                          <button onClick={() => openEditor('project', proj)} className="p-1 text-slate-500 hover:text-cyan-400 transition"><Edit3 className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteCMSItem('project', proj.id)} className="p-1 text-slate-500 hover:text-red-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SERVICES TAB ── */}
          {tab === 'services' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => openEditor('service')} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-lg shadow-cyan-500/20">
                  <Plus className="w-3.5 h-3.5" /> Add Offering
                </button>
              </div>
              <div className="space-y-3">
                {services.map(srv => (
                  <div key={srv.id} className={`${card} p-5 flex items-start justify-between gap-4 hover:border-white/15 transition-all group`}>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-white text-sm">{srv.name}</h4>
                      {srv.service_category?.name && (
                        <div className="text-[10px] font-bold text-slate-600 uppercase tracking-wider mt-0.5">{srv.service_category.name}</div>
                      )}
                      <p className="text-xs text-slate-500 mt-2 max-w-2xl line-clamp-2">{srv.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500 font-semibold">
                        {srv.price_from && <span className="text-cyan-400">From ${srv.price_from}</span>}
                        {srv.delivery_days && <span>{srv.delivery_days} days delivery</span>}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-3 flex-shrink-0">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${srv.is_active ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-white/5 text-slate-500 border-white/10'}`}>
                        {srv.is_active ? 'Active' : 'Inactive'}
                      </span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button onClick={() => openEditor('service', srv)} className="p-1.5 text-slate-500 hover:text-cyan-400 transition"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDeleteCMSItem('service', srv.id)} className="p-1.5 text-slate-500 hover:text-red-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── QUALIFICATIONS TAB ── */}
          {tab === 'qualifications' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => openEditor('qualification')} className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-lg shadow-cyan-500/20">
                  <Plus className="w-3.5 h-3.5" /> Add Qualification
                </button>
              </div>
              <div className="space-y-3">
                {qualifications.map(item => (
                  <div key={item.id} className={`${card} p-5 flex items-start justify-between gap-4 hover:border-white/15 transition-all group`}>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-mono font-bold text-slate-655">{item.year}</div>
                      <h4 className="font-bold text-white text-sm mt-1">{item.title}</h4>
                      <div className="text-xs text-slate-400 font-semibold mt-0.5">{item.institution}</div>
                      {item.description && <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-2">{item.description}</p>}
                    </div>
                    <div className="flex flex-col items-end gap-3 flex-shrink-0">
                      <span className="text-[10px] font-bold tracking-widest uppercase bg-cyan-500/10 text-cyan-400 px-2.5 py-0.5 rounded-full border border-cyan-500/20">{item.type}</span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button onClick={() => openEditor('qualification', item)} className="p-1.5 text-slate-500 hover:text-cyan-400 transition"><Edit3 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDeleteCMSItem('qualification', item.id)} className="p-1.5 text-slate-500 hover:text-red-400 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
