import React, { useState, useEffect } from 'react';
import { Sparkles, Mail, MessageCircle, ExternalLink, MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { mergeProfile, DEFAULT_PROFILE, formatPhoneDisplay } from '../../utils/apiHelpers';

const Field = ({ id, label, error, children }) => (
  <div>
    <label htmlFor={id} className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</label>
    {children}
    {error && <p className="text-xs text-rose-400 mt-1.5 font-semibold">{error}</p>}
  </div>
);

export const Contact = () => {
  const { addToast } = useToast();
  const [profile, setProfile] = useState({ ...DEFAULT_PROFILE });
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', consent: false });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    api.get('/profile')
      .then(res => {
        if (res.data) setProfile(mergeProfile(res.data));
      })
      .catch(() => { });
  }, []);

  const faqs = [
    { q: 'How quickly do you respond to enquiries?', a: 'I typically respond within 24 hours on business days. For urgent matters, WhatsApp is the fastest channel.' },
    { q: 'Do you work with clients internationally?', a: 'Yes — I work with clients worldwide. All project management and communication happens asynchronously via the client portal.' },
    { q: 'What is the best way to start a project?', a: 'Use the dedicated Start a Project form — it walks you through all the details I need to give you an accurate quote and timeline.' },
    { q: 'Do you offer maintenance after project delivery?', a: 'Yes, I offer ongoing maintenance packages. We can discuss this during the initial project scoping call.' }
  ];

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Valid email is required.';
    if (!form.subject.trim()) errs.subject = 'Subject is required.';
    if (!form.message.trim() || form.message.trim().length < 20) errs.message = 'Message must be at least 20 characters.';
    if (!form.consent) errs.consent = 'You must agree to be contacted.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);
    try {
      await api.post('/contact-messages', { name: form.name, email: form.email, subject: form.subject, message: form.message });
      setSubmitted(true);
      addToast('Message sent successfully! I\'ll be in touch soon.', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to send message. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };



  return (
    <div className="bg-[#060B13] min-h-screen text-[#F8FAFC] pt-6 sm:pt-10 pb-16 px-4">
      <div className="max-w-7xl mx-auto">

        <div className="text-center max-w-2xl mx-auto mb-20">
          <div className="text-xs font-bold text-cyan-400 tracking-widest uppercase flex items-center justify-center gap-1.5 mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Get In Touch
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">Contact</h1>
          <p className="text-slate-400 leading-relaxed">For questions, collaborations, or just to say hello — I'd love to hear from you.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-24">

          {/* Contact Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="text-center py-20 flex flex-col items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-emerald-950/40 border border-emerald-800/50 flex items-center justify-center text-4xl">✅</div>
                <h3 className="text-2xl font-extrabold text-white">Message Sent!</h3>
                <p className="text-slate-400 max-w-md">Thanks, {form.name}. I received your message and will reply to <strong className="text-cyan-400">{form.email}</strong> within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Field id="name" label="Your Name *" error={errors.name}>
                    <input id="name" type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                      className={`w-full bg-[#0B1524] border rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition ${errors.name ? 'border-rose-500/70' : 'border-slate-800 focus:border-cyan-500/70'}`}
                      placeholder="Jane Smith" />
                  </Field>
                  <Field id="email" label="Email Address *" error={errors.email}>
                    <input id="email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                      className={`w-full bg-[#0B1524] border rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition ${errors.email ? 'border-rose-500/70' : 'border-slate-800 focus:border-cyan-500/70'}`}
                      placeholder="jane@company.com" />
                  </Field>
                </div>
                <Field id="subject" label="Subject *" error={errors.subject}>
                  <input id="subject" type="text" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                    className={`w-full bg-[#0B1524] border rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition ${errors.subject ? 'border-rose-500/70' : 'border-slate-800 focus:border-cyan-500/70'}`}
                    placeholder="Quick question about your services..." />
                </Field>
                <Field id="message" label="Message *" error={errors.message}>
                  <textarea id="message" rows={7} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                    className={`w-full bg-[#0B1524] border rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition resize-none ${errors.message ? 'border-rose-500/70' : 'border-slate-800 focus:border-cyan-500/70'}`}
                    placeholder="Tell me what you have in mind..." />
                </Field>
                <div>
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input type="checkbox" checked={form.consent} onChange={e => setForm({ ...form, consent: e.target.checked })}
                      className="w-4 h-4 mt-0.5 accent-cyan-500 flex-shrink-0" />
                    <span className="text-xs text-slate-400 group-hover:text-slate-300 transition">I agree to be contacted about my enquiry. Your information will never be shared with third parties.</span>
                  </label>
                  {errors.consent && <p className="text-xs text-rose-400 mt-1.5 font-semibold ml-7">{errors.consent}</p>}
                </div>
                <button type="submit" disabled={submitting}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-bold rounded-xl transition shadow-lg disabled:opacity-60 flex items-center justify-center gap-2">
                  {submitting ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Sending...</> : 'Send Message'}
                </button>
              </form>
            )}
          </div>

          {/* Right Info Column */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="p-8 rounded-3xl border border-slate-850 bg-[#0B1524]/40 flex flex-col gap-5">
              <h3 className="text-lg font-extrabold text-white">Direct Contact</h3>

              <a href={`mailto:${profile.email}`} className="flex items-center gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-blue-950/40 border border-blue-900/40 flex items-center justify-center text-blue-400"><Mail className="w-5 h-5" /></div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email</p>
                  <p className="text-sm font-bold text-slate-200 group-hover:text-cyan-400 transition">{profile.email}</p>
                </div>
              </a>

              {profile.social_links?.whatsapp && (
                <a href={profile.social_links.whatsapp} target="_blank" rel="noreferrer" className="flex items-center gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-emerald-950/40 border border-emerald-900/40 flex items-center justify-center text-emerald-400"><MessageCircle className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">WhatsApp</p>
                    <p className="text-sm font-bold text-slate-200 group-hover:text-cyan-400 transition">
                      {formatPhoneDisplay(profile.whatsapp_number) || 'Chat on WhatsApp →'}
                    </p>
                  </div>
                </a>
              )}

              {profile.social_links?.linkedin && (
                <a href={profile.social_links.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-blue-950/40 border border-blue-900/40 flex items-center justify-center text-blue-400"><ExternalLink className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">LinkedIn</p>
                    <p className="text-sm font-bold text-slate-200 group-hover:text-cyan-400 transition">Connect on LinkedIn →</p>
                  </div>
                </a>
              )}

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800/60 border border-slate-700/40 flex items-center justify-center text-slate-400"><MapPin className="w-5 h-5" /></div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Location</p>
                  <p className="text-sm font-bold text-slate-300">{profile.location}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-850">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${profile.availability_status === 'available' ? 'bg-emerald-500' : profile.availability_status === 'busy' ? 'bg-amber-500' : 'bg-slate-500'}`} />
                  <span className="text-sm font-bold text-slate-300">{profile.availability_status === 'available' ? 'Available for new engineering roles & contracts' : profile.availability_status === 'busy' ? 'Busy — limited intake' : 'Currently unavailable'}</span>
                </div>
                
                <div className="space-y-2 mt-4">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Available For</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Full-time', 'Remote', 'Hybrid', 'On-site', 'Freelance', 'Contract'].map((item, idx) => (
                      <span key={idx} className="px-2.5 py-1 bg-[#0F2236] border border-[#1E3A5F] rounded-lg text-xs font-mono text-cyan-400">
                        ✓ {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-extrabold text-white text-center mb-8">Frequently Asked Questions</h2>
          <div className="flex flex-col gap-3">
            {faqs.map((faq, i) => (
              <div key={i} className="rounded-2xl border border-slate-850 bg-[#0B1524]/40 overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left group">
                  <span className="font-bold text-slate-200 group-hover:text-cyan-400 transition text-sm">{faq.q}</span>
                  {openFaq === i ? <ChevronUp className="w-5 h-5 text-cyan-400 flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-500 flex-shrink-0" />}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5 text-sm text-slate-400 leading-relaxed border-t border-slate-850 pt-4 animate-in fade-in slide-in-from-top-2 duration-200">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
