import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  ChevronLeft,
  FileCode2,
  ArrowRight,
  Sparkles,
  Info,
  Calendar,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const StartProject = () => {
  const [searchParams] = useSearchParams();
  const { addToast } = useToast();
  
  const [categories, setCategories] = useState([]);
  const [isLoadingCats, setIsLoadingCats] = useState(true);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [referenceId, setReferenceId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    category_id: '',
    client_name: '',
    client_email: '',
    client_phone: '',
    client_company: '',
    project_title: '',
    project_description: '',
    budget_range: 'Open to Discussion',
    timeline_expectation: 'Flexible',
    custom_field_data: {}
  });

  // Validation States
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Fetch service categories for Step 1
    api.get('/service-categories')
      .then((res) => {
        if (Array.isArray(res.data)) {
          const active = res.data.filter(c => c.is_active);
          setCategories(active);
          
          // Pre-select category if passed in query string
          const categorySlug = searchParams.get('category');
          if (categorySlug) {
            const found = active.find(c => c.slug === categorySlug);
            if (found) {
              setFormData(prev => ({ ...prev, category_id: found.id }));
            }
          }
        }
      })
      .catch((err) => console.error('Failed to load categories:', err))
      .finally(() => setIsLoadingCats(false));
  }, [searchParams]);

  const selectedCategory = categories.find(c => c.id === formData.category_id);

  // Form value change helper
  const handleChange = (field, val, isCustom = false) => {
    if (isCustom) {
      setFormData(prev => ({
        ...prev,
        custom_field_data: { ...prev.custom_field_data, [field]: val }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: val }));
    }
    // Clear validation error on change
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  // Live validator
  const validateForm = () => {
    const newErrors = {};
    if (step === 1) {
      if (!formData.category_id) {
        newErrors.category_id = 'Please select a project category to continue';
      }
    } else if (step === 2) {
      if (!formData.client_name.trim()) newErrors.client_name = 'Full name is required';
      if (!formData.client_email.trim()) {
        newErrors.client_email = 'Email address is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.client_email)) {
        newErrors.client_email = 'Please enter a valid email format';
      }
      if (!formData.project_title.trim()) newErrors.project_title = 'Project title is required';
      if (!formData.project_description.trim()) {
        newErrors.project_description = 'Please describe your project requirements';
      } else if (formData.project_description.trim().length < 20) {
        newErrors.project_description = 'Description must be at least 20 characters';
      }

      // Validate dynamic dynamic fields if required in intake_fields schema
      if (selectedCategory && Array.isArray(selectedCategory.intake_fields)) {
        selectedCategory.intake_fields.forEach(field => {
          if (field.required && !formData.custom_field_data[field.key]) {
            newErrors[`custom_${field.key}`] = `${field.label} is required`;
          }
        });
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateForm()) {
      setStep(prev => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePrev = () => {
    setStep(prev => prev - 1);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      // POST intake request to NestJS /project-requests
      const res = await api.post('/project-requests', formData);
      setReferenceId(res.data?.id || 'REQ-' + Math.floor(1000 + Math.random() * 9000));
      addToast('Project request submitted successfully!', 'success');
      setStep(4);
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.message || 'Failed to submit project request. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const budgetOptions = [
    'Under $500',
    '$500–$1,000',
    '$1,000–$3,000',
    '$3,000–$5,000',
    '$5,000–$10,000',
    '$10,000+',
    'Open to Discussion'
  ];

  const timelineOptions = [
    'ASAP',
    '2–4 weeks',
    '1–2 months',
    '3–6 months',
    'Flexible'
  ];

  // Static fallback if API fails
  const fallbackCategories = [
    { id: '1', name: 'Custom Web App', slug: 'web-development', description: 'Complex dashboards, tools, and bespoke digital platforms.' },
    { id: '2', name: 'Mobile Solutions', slug: 'mobile-app', description: 'Native-feel iOS and Android applications built with speed.' },
    { id: '3', name: 'API Architecture', slug: 'api-development', description: 'Scalable backends and seamless third-party integrations.' },
    { id: '4', name: 'SaaS Product', slug: 'saas', description: 'End-to-end multi-tenant subscription-based software.' },
    { id: '5', name: 'UI/UX Design', slug: 'ui-ux-design', description: 'High-fidelity prototypes and conversion-focused interfaces.' },
    { id: '6', name: 'Cloud Strategy', slug: 'api-development', description: 'Infrastructure optimization, AWS/Azure, and DevOps.' }
  ];

  const displayedCats = categories.length > 0 ? categories : (isLoadingCats ? [] : fallbackCategories);

  return (
    <div className="bg-[#060D18] min-h-screen text-[#F8FAFC] py-8 sm:py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto flex flex-col gap-6 sm:gap-8">
        
        {/* Header Block */}
        {step < 4 && (
          <div className="text-center flex flex-col gap-3">
            <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F1F5F9]">Start a Project</h1>
            <p className="text-[#94A3B8] max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
              Tell me about your idea — I'll turn it into a real product with production-grade code and modern design.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-2 text-xs text-[#64748B] font-semibold">
              <span className="flex items-center gap-1.5 text-[#0891B2]"><Check className="w-3.5 h-3.5" /> Response within 24h</span>
              <span className="flex items-center gap-1.5 text-[#0891B2]"><Check className="w-3.5 h-3.5" /> Free Consultation</span>
              <span className="flex items-center gap-1.5 text-[#0891B2]"><Check className="w-3.5 h-3.5" /> Professional Process</span>
              <span className="flex items-center gap-1.5 text-[#0891B2]"><Check className="w-3.5 h-3.5" /> Clear Pricing</span>
            </div>
          </div>
        )}

        {/* ────────────────────────────────────────── STEP NODES INDICATOR ────────────────────────────────────────── */}
        {step < 4 && (
          <div className="w-full flex items-center justify-center select-none bg-[#0F2236]/50 border border-[#1E3A5F] rounded-2xl py-4 px-4 sm:px-6">
            <div className="flex items-center w-full max-w-lg justify-between text-xs sm:text-sm">
              
              {/* Step 1 */}
              <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2">
                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border transition-all duration-300 ${
                  step >= 1 ? 'bg-[#0891B2] border-[#0891B2] text-[#060D18] shadow-lg shadow-[#0891B2]/20' : 'border-[#1E3A5F] text-[#64748B]'
                }`}>
                  {step > 1 ? <Check className="w-4 h-4" /> : '1'}
                </span>
                <span className={`font-semibold ${step >= 1 ? 'text-[#0891B2]' : 'text-[#64748B]'}`}>Category</span>
              </div>
              <div className={`h-0.5 flex-grow mx-3 sm:mx-4 transition-all duration-300 ${step > 1 ? 'bg-[#0891B2]' : 'bg-[#1E3A5F]'}`} />

              {/* Step 2 */}
              <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2">
                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border transition-all duration-300 ${
                  step >= 2 ? 'bg-[#0891B2] border-[#0891B2] text-[#060D18] shadow-lg shadow-[#0891B2]/20' : 'border-[#1E3A5F] text-[#64748B]'
                }`}>
                  {step > 2 ? <Check className="w-4 h-4" /> : '2'}
                </span>
                <span className={`font-semibold ${step >= 2 ? 'text-[#0891B2]' : 'text-[#64748B]'}`}>Details</span>
              </div>
              <div className={`h-0.5 flex-grow mx-3 sm:mx-4 transition-all duration-300 ${step > 2 ? 'bg-[#0891B2]' : 'bg-[#1E3A5F]'}`} />

              {/* Step 3 */}
              <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2">
                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border transition-all duration-300 ${
                  step === 3 ? 'bg-[#0891B2] border-[#0891B2] text-[#060D18] shadow-lg shadow-[#0891B2]/20' : step > 3 ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-[#1E3A5F] text-[#64748B]'
                }`}>
                  {step > 3 ? <Check className="w-4 h-4" /> : '3'}
                </span>
                <span className={`font-semibold ${step >= 3 ? 'text-[#0891B2]' : 'text-[#64748B]'}`}>Review</span>
              </div>

            </div>
          </div>
        )}

        {/* ────────────────────────────────────────── STEP 1: CATEGORY SELECTION ────────────────────────────────────────── */}
        {step === 1 && (
          <div className="flex flex-col gap-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#F1F5F9] text-center">What are we building?</h2>

            {errors.category_id && (
              <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/40 text-rose-300 text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-400" />
                {errors.category_id}
              </div>
            )}

            {isLoadingCats ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-44 rounded-2xl bg-slate-900/60 border border-slate-850 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {displayedCats.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleChange('category_id', cat.id)}
                    className={`p-5 sm:p-6 rounded-2xl border text-left flex flex-col gap-4 min-h-[160px] transition-all duration-300 group ${
                      formData.category_id === cat.id
                        ? 'border-[#0891B2] bg-[#0F2236]/80 shadow-lg shadow-[#0891B2]/10'
                        : 'border-[#1E3A5F] bg-[#0F2236]/40 hover:border-[#0891B2]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between w-full">
                      <div className="w-10 h-10 rounded-xl bg-[#0891B2]/10 border border-[#1E3A5F] flex items-center justify-center text-[#0891B2]">
                        <FileCode2 className="w-5 h-5" />
                      </div>
                      {formData.category_id === cat.id && (
                        <span className="w-5 h-5 rounded-full bg-[#0891B2] flex items-center justify-center text-[#060D18]">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-[#F1F5F9] group-hover:text-[#0891B2] transition-colors">
                        {cat.name}
                      </h4>
                      <p className="text-xs text-[#94A3B8] mt-2 line-clamp-2 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-center mt-2">
              <button
                onClick={handleNext}
                disabled={!formData.category_id}
                className="bg-[#0891B2] hover:bg-[#0e7490] text-[#060D18] font-bold px-8 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-2"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ────────────────────────────────────────── STEP 2: DETAILS FORM ────────────────────────────────────────── */}
        {step === 2 && (
          <div className="bg-[#0B1524]/40 border border-slate-850 rounded-2xl p-6 sm:p-8 flex flex-col gap-6 animate-in fade-in duration-300">
            <h2 className="text-xl font-bold text-slate-100 border-b border-slate-850 pb-4 flex items-center gap-2">
              <Info className="w-5 h-5 text-cyan-400" />
              Project Blueprint &amp; Contact Details
            </h2>

            {/* Core Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Client Name */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.client_name}
                  onChange={(e) => handleChange('client_name', e.target.value)}
                  className={`px-4.5 py-3 rounded-xl bg-slate-900 border text-sm text-slate-200 focus:outline-none focus:border-cyan-500/80 transition ${
                    errors.client_name ? 'border-rose-800' : 'border-slate-800'
                  }`}
                  placeholder="e.g. Alexander Pierce"
                />
                {errors.client_name && <span className="text-xs text-rose-455 font-medium">{errors.client_name}</span>}
              </div>

              {/* Client Email */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.client_email}
                  onChange={(e) => handleChange('client_email', e.target.value)}
                  className={`px-4.5 py-3 rounded-xl bg-slate-900 border text-sm text-slate-200 focus:outline-none focus:border-cyan-500/80 transition ${
                    errors.client_email ? 'border-rose-800' : 'border-slate-800'
                  }`}
                  placeholder="e.g. alex@company.com"
                />
                {errors.client_email && <span className="text-xs text-rose-455 font-medium">{errors.client_email}</span>}
              </div>

              {/* Client Phone */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.client_phone}
                  onChange={(e) => handleChange('client_phone', e.target.value)}
                  className="px-4.5 py-3 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/80 transition"
                  placeholder="e.g. +1 555 123 4567"
                />
              </div>

              {/* Client Company */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  Company / Organization
                </label>
                <input
                  type="text"
                  value={formData.client_company}
                  onChange={(e) => handleChange('client_company', e.target.value)}
                  className="px-4.5 py-3 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/80 transition"
                  placeholder="e.g. Acme Tech Inc."
                />
              </div>

              {/* Project Title */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  Project Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.project_title}
                  onChange={(e) => handleChange('project_title', e.target.value)}
                  className={`px-4.5 py-3 rounded-xl bg-slate-900 border text-sm text-slate-200 focus:outline-none focus:border-cyan-500/80 transition ${
                    errors.project_title ? 'border-rose-800' : 'border-slate-800'
                  }`}
                  placeholder="e.g. Real-Time Logistics Tracking Dashboard"
                />
                {errors.project_title && <span className="text-xs text-rose-455 font-medium">{errors.project_title}</span>}
              </div>

              {/* Project Description */}
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  Description of Requirements <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={formData.project_description}
                  onChange={(e) => handleChange('project_description', e.target.value)}
                  rows="6"
                  className={`px-4.5 py-3 rounded-xl bg-slate-900 border text-sm text-slate-200 focus:outline-none focus:border-cyan-500/80 transition resize-none ${
                    errors.project_description ? 'border-rose-800' : 'border-slate-800'
                  }`}
                  placeholder="Describe your system goals, intended user base, complex third-party features required..."
                />
                {errors.project_description && <span className="text-xs text-rose-455 font-medium">{errors.project_description}</span>}
              </div>

              {/* Budget Range Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                  Budget Guideline
                </label>
                <select
                  value={formData.budget_range}
                  onChange={(e) => handleChange('budget_range', e.target.value)}
                  className="px-4.5 py-3 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-350 focus:outline-none focus:border-cyan-500/80 transition"
                >
                  {budgetOptions.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Timeline Expectation Selection */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  Timeline Objective
                </label>
                <select
                  value={formData.timeline_expectation}
                  onChange={(e) => handleChange('timeline_expectation', e.target.value)}
                  className="px-4.5 py-3 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-350 focus:outline-none focus:border-cyan-500/80 transition"
                >
                  {timelineOptions.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

            </div>

            {/* Dynamic intake_fields from Service Category JSON schema */}
            {selectedCategory && Array.isArray(selectedCategory.intake_fields) && selectedCategory.intake_fields.length > 0 && (
              <div className="border-t border-slate-850 pt-6 flex flex-col gap-5">
                <h3 className="text-sm font-bold tracking-wider uppercase text-slate-355">
                  Category-Specific Specifications
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {selectedCategory.intake_fields.map((field) => (
                    <div key={field.key} className="flex flex-col gap-2 md:col-span-2">
                      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                        {field.label} {field.required && <span className="text-rose-500">*</span>}
                      </label>
                      {field.type === 'textarea' ? (
                        <textarea
                          value={formData.custom_field_data[field.key] || ''}
                          onChange={(e) => handleChange(field.key, e.target.value, true)}
                          rows="4"
                          className={`px-4.5 py-3 rounded-xl bg-slate-900 border text-sm text-slate-200 focus:outline-none focus:border-cyan-500/80 transition ${
                            errors[`custom_${field.key}`] ? 'border-rose-800' : 'border-slate-800'
                          }`}
                          placeholder={`Specify details regarding ${field.label.toLowerCase()}`}
                        />
                      ) : field.type === 'select' ? (
                        <select
                          value={formData.custom_field_data[field.key] || ''}
                          onChange={(e) => handleChange(field.key, e.target.value, true)}
                          className={`px-4.5 py-3 rounded-xl bg-slate-900 border text-sm text-slate-350 focus:outline-none focus:border-cyan-500/80 transition ${
                            errors[`custom_${field.key}`] ? 'border-rose-800' : 'border-slate-800'
                          }`}
                        >
                          <option value="">Choose an Option</option>
                          {Array.isArray(field.options) && field.options.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type || 'text'}
                          value={formData.custom_field_data[field.key] || ''}
                          onChange={(e) => handleChange(field.key, e.target.value, true)}
                          className={`px-4.5 py-3 rounded-xl bg-slate-900 border text-sm text-slate-200 focus:outline-none focus:border-cyan-500/80 transition ${
                            errors[`custom_${field.key}`] ? 'border-rose-800' : 'border-slate-800'
                          }`}
                        />
                      )}
                      {errors[`custom_${field.key}`] && (
                        <span className="text-xs text-rose-455 font-medium">{errors[`custom_${field.key}`]}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Back / Next buttons */}
            <div className="flex items-center justify-between border-t border-slate-850 pt-6 mt-2">
              <button
                onClick={handlePrev}
                className="inline-flex items-center gap-1 font-bold text-slate-400 hover:text-slate-200 transition text-sm py-2 px-3 hover:bg-slate-900/60 rounded-lg"
              >
                <ChevronLeft className="w-4 h-4" />
                Category Choice
              </button>
              <button
                onClick={handleNext}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-7 py-3 rounded-xl transition duration-200 flex items-center gap-1.5"
              >
                Review Application
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ────────────────────────────────────────── STEP 3: REVIEW & SUBMIT ────────────────────────────────────────── */}
        {step === 3 && (
          <div className="bg-[#0B1524]/40 border border-slate-850 rounded-2xl p-6 sm:p-8 flex flex-col gap-6 animate-in fade-in duration-300">
            <h2 className="text-xl font-bold text-slate-100 border-b border-slate-850 pb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              Review Intake Summary
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="p-5 rounded-xl border border-slate-850 bg-slate-900/40">
                <h4 className="text-xs font-bold uppercase text-cyan-400 tracking-wider mb-2">Core Contact</h4>
                <p className="font-bold text-slate-100">{formData.client_name}</p>
                <p className="text-slate-400 mt-1">{formData.client_email}</p>
                {formData.client_phone && <p className="text-slate-400 mt-0.5">{formData.client_phone}</p>}
                {formData.client_company && <p className="text-slate-500 mt-0.5">{formData.client_company}</p>}
              </div>

              <div className="p-5 rounded-xl border border-slate-850 bg-slate-900/40">
                <h4 className="text-xs font-bold uppercase text-[#0891B2] tracking-wider mb-2">Project Scope</h4>
                <p className="font-bold text-slate-100">{selectedCategory?.name}</p>
                <p className="text-slate-450 mt-1">Budget: <strong className="text-slate-200">{formData.budget_range}</strong></p>
                <p className="text-slate-450 mt-0.5">Timeline: <strong className="text-slate-200">{formData.timeline_expectation}</strong></p>
              </div>

              <div className="p-5 rounded-xl border border-slate-850 bg-slate-900/40 md:col-span-2">
                <h4 className="text-xs font-bold uppercase text-cyan-400 tracking-wider mb-2">Project Brief</h4>
                <p className="font-bold text-slate-200 mb-1.5">{formData.project_title}</p>
                <p className="text-slate-400 leading-relaxed whitespace-pre-wrap">{formData.project_description}</p>
              </div>

              {/* Dynamic summary */}
              {selectedCategory && Array.isArray(selectedCategory.intake_fields) && selectedCategory.intake_fields.length > 0 && (
                <div className="p-5 rounded-xl border border-slate-850 bg-slate-900/40 md:col-span-2">
                  <h4 className="text-xs font-bold uppercase text-cyan-400 tracking-wider mb-3">Dynamically Provided Parameters</h4>
                  <div className="flex flex-col gap-2">
                    {selectedCategory.intake_fields.map(f => (
                      <p key={f.key} className="text-slate-400">
                        <strong className="text-slate-300">{f.label}:</strong> {formData.custom_field_data[f.key] || 'Not provided'}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800 text-xs text-slate-500 leading-relaxed">
              By submitting this project request, you agree that we will process these details solely to analyze your requirements and compile your system quote proposal. Your data is kept strictly confidential and never shared with third parties.
            </div>

            <div className="flex items-center justify-between border-t border-slate-850 pt-6">
              <button
                onClick={handlePrev}
                className="inline-flex items-center gap-1 font-bold text-slate-400 hover:text-slate-200 transition text-sm py-2 px-3 hover:bg-slate-900/60 rounded-lg"
              >
                <ChevronLeft className="w-4 h-4" />
                Refine Inputs
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-bold px-8 py-3.5 rounded-xl transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 hover:shadow-cyan-500/20"
              >
                {submitting ? 'Submitting Request...' : 'Finalize Request & Submit'}
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {/* ────────────────────────────────────────── SUCCESS STATE SCREEN ────────────────────────────────────────── */}
        {step === 4 && (
          <div className="bg-[#0B1524]/60 border border-[#1E3A5F]/40 rounded-3xl p-8 sm:p-16 text-center flex flex-col items-center gap-6 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-350">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-cyan-400" />
            
            <div className="w-16 h-16 rounded-full bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center text-emerald-400 mb-2 shadow-lg shadow-emerald-500/10">
              <Check className="w-8 h-8" />
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
              Project Request Submitted!
            </h1>
            
            <p className="text-slate-350 max-w-lg leading-relaxed text-sm sm:text-md">
              Thank you, <strong className="text-slate-100">{formData.client_name}</strong>. I have successfully received your project blueprints. I will perform an architecture review and reach out to you at <span className="text-cyan-400 font-medium">{formData.client_email}</span> within 24 hours.
            </p>

            <div className="p-4 px-6 rounded-2xl bg-slate-900 border border-slate-850 font-mono text-xs sm:text-sm text-slate-450 tracking-wider">
              Request Identifier: <span className="text-cyan-400 font-bold select-all">{referenceId}</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 mt-6">
              <Link
                to="/"
                className="px-6 py-3 rounded-xl border border-slate-800 bg-slate-900/60 text-slate-300 hover:text-white hover:bg-slate-800 transition font-bold text-sm"
              >
                Back to Portfolio
              </Link>
              <Link
                to="/strategy"
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition duration-200"
              >
                Explore My Development Process
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
