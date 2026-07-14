import React, { useState, useEffect } from 'react';
import { User, Save, Loader2, MapPin, Mail, Phone } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { DEFAULT_PROFILE } from '../../utils/apiHelpers';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';
const labelCls = 'block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5';

export default function AdminSettings() {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [profile, setProfile] = useState({ ...DEFAULT_PROFILE });

  useEffect(() => {
    api.get('/profile')
      .then((res) => {
        if (res.data) setProfile({ ...DEFAULT_PROFILE, ...res.data });
      })
      .catch(() => addToast('Could not load profile settings.', 'error'))
      .finally(() => setLoading(false));
  }, [addToast]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        full_name: profile.full_name,
        professional_title: profile.professional_title,
        tagline: profile.tagline,
        bio: profile.bio,
        location: profile.location,
        email_public: profile.email_public,
        whatsapp_number: profile.whatsapp_number,
        linkedin_url: profile.linkedin_url,
        github_url: profile.github_url,
        twitter_url: profile.twitter_url,
        website_url: profile.website_url,
        availability_status: profile.availability_status,
        cta_primary_label: profile.cta_primary_label,
        cta_secondary_label: profile.cta_secondary_label,
      };
      const res = await api.patch('/profile', payload);
      setProfile((prev) => ({ ...prev, ...res.data }));
      addToast('Profile updated successfully.', 'success');
    } catch {
      addToast('Failed to save profile.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-slate-500 text-xs mt-0.5">Manage your public portfolio profile and contact details.</p>
      </div>

      <form onSubmit={handleSaveProfile} className={`${card} p-6 space-y-5`}>
        <div className="flex items-center gap-2 pb-3 border-b border-white/5">
          <User className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-bold text-white">Public Profile & Contact</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Full Name</label>
            <input className={inputCls} value={profile.full_name || ''} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Professional Title</label>
            <input className={inputCls} value={profile.professional_title || ''} onChange={(e) => setProfile({ ...profile, professional_title: e.target.value })} />
          </div>
        </div>

        <div>
          <label className={labelCls}>Tagline</label>
          <input className={inputCls} value={profile.tagline || ''} onChange={(e) => setProfile({ ...profile, tagline: e.target.value })} />
        </div>

        <div>
          <label className={labelCls}>Bio</label>
          <textarea rows={4} className={`${inputCls} resize-none`} value={profile.bio || ''} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}><Mail className="w-3 h-3 inline mr-1" />Public Email</label>
            <input type="email" className={inputCls} value={profile.email_public || ''} onChange={(e) => setProfile({ ...profile, email_public: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}><Phone className="w-3 h-3 inline mr-1" />WhatsApp Number</label>
            <input className={inputCls} placeholder="923328912706" value={profile.whatsapp_number || ''} onChange={(e) => setProfile({ ...profile, whatsapp_number: e.target.value })} />
          </div>
        </div>

        <div>
          <label className={labelCls}><MapPin className="w-3 h-3 inline mr-1" />Location / Address</label>
          <input className={inputCls} value={profile.location || ''} onChange={(e) => setProfile({ ...profile, location: e.target.value })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>GitHub URL</label>
            <input className={inputCls} value={profile.github_url || ''} onChange={(e) => setProfile({ ...profile, github_url: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>LinkedIn URL</label>
            <input className={inputCls} value={profile.linkedin_url || ''} onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Availability</label>
            <select className={inputCls} value={profile.availability_status || 'available'} onChange={(e) => setProfile({ ...profile, availability_status: e.target.value })}>
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button type="submit" disabled={submitting} className="flex items-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl text-sm font-bold transition disabled:opacity-60">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}
