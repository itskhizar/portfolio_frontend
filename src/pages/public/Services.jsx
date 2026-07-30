/**
 * Services — public services listing page.
 *
 * Architecture:
 *   data   → useServices hook (with fallback, single API call)
 *   cards  → <ServiceCard /> reusable component (same as Home.jsx)
 *   filter → category tabs derived from SERVICE_CATEGORIES + intelligent matching
 */

import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle, Clock, Zap } from 'lucide-react';
import { ServiceCard } from '../../components/ServiceCard';
import { useServices, SERVICE_CATEGORIES } from '../../hooks/useServices';

// ─── Constants ─────────────────────────────────────────────────────────────────

const PROCESS_STEPS = [
  { num: '01', label: 'Discovery',  desc: 'Technical audit, requirements scoping, and goal alignment.' },
  { num: '02', label: 'Blueprint',  desc: 'System architecture, DB modelling, and interface prototyping.' },
  { num: '03', label: 'Execution',  desc: 'Iterative development with type-safety and unit testing.' },
  { num: '04', label: 'Handoff',    desc: 'Deployment, full documentation, and team training.' },
];

const VALUE_PROPS = [
  {
    icon: CheckCircle,
    color: 'text-emerald-400',
    border: 'border-emerald-500/20',
    bg: 'bg-emerald-500/5',
    title: 'Production-Ready Code',
    desc: 'Every project ships with scalability, security, and performance built in from day one.',
  },
  {
    icon: Clock,
    color: 'text-[#22D3EE]',
    border: 'border-[#22D3EE]/20',
    bg: 'bg-[#22D3EE]/5',
    title: 'On-Time Delivery',
    desc: 'Structured sprints with clear milestones. No scope creep, no missed deadlines.',
  },
  {
    icon: Zap,
    color: 'text-[#F59E0B]',
    border: 'border-[#F59E0B]/20',
    bg: 'bg-[#F59E0B]/5',
    title: '30-Day Post-Launch Support',
    desc: 'Bug fixes, performance tuning, and scaling support included after delivery.',
  },
];

// Helper to check if a service matches a category slug
function matchesCategory(service, slug) {
  if (slug === 'all') return true;

  // Direct matches on properties
  if (service.icon_url === slug) return true;
  if (service.category?.slug === slug) return true;
  if (service.category_id === slug) return true;

  // Keyword / Fuzzy title & description matching
  const nameLower = (service.name || '').toLowerCase();
  const descLower = (service.description || '').toLowerCase();
  const text = `${nameLower} ${descLower}`;

  switch (slug) {
    case 'web-development':
      return text.includes('web') || text.includes('website') || text.includes('frontend') || text.includes('full-stack');
    case 'wordpress':
      return text.includes('wordpress') || text.includes('wp') || text.includes('cms');
    case 'shopify':
      return text.includes('shopify') || text.includes('woocommerce');
    case 'mobile-app':
      return text.includes('mobile') || text.includes('app') || text.includes('ios') || text.includes('android');
    case 'api-development':
      return text.includes('api') || text.includes('backend') || text.includes('rest') || text.includes('graphql');
    case 'ui-ux-design':
      return text.includes('design') || text.includes('ui') || text.includes('ux') || text.includes('figma');
    case 'saas':
      return text.includes('saas') || text.includes('software as a service') || text.includes('cloud') || text.includes('platform');
    case 'e-commerce':
      return text.includes('commerce') || text.includes('store') || text.includes('shop') || text.includes('cart');
    default:
      return false;
  }
}

// ─── Loading skeleton ────────────────────────────────────────────────────────

function ServicesSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="bg-[#0B1423] rounded-3xl border border-[#1E3A5F]/40 p-7 animate-pulse h-[240px]"
        />
      ))}
    </div>
  );
}

// ─── Category filter tab ─────────────────────────────────────────────────────

function CategoryTab({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-[0.18em] font-bold border transition-all duration-200 ${
        active
          ? 'bg-[#22D3EE]/10 border-[#22D3EE]/40 text-[#22D3EE] shadow-sm shadow-[#22D3EE]/10'
          : 'border-[#1E3A5F]/60 text-[#475569] hover:text-[#94A3B8] hover:border-[#1E3A5F]'
      }`}
    >
      {label}
    </button>
  );
}

// ─── Page component ──────────────────────────────────────────────────────────

export const Services = () => {
  const { services, loading } = useServices();   // hook handles API + fallback
  const [activeSlug, setActiveSlug] = useState('all');

  /**
   * Filter services by selected category slug using intelligent matcher.
   */
  const displayedServices = useMemo(() => {
    return services.filter(s => matchesCategory(s, activeSlug));
  }, [services, activeSlug]);

  return (
    <div className="bg-[#060D18] min-h-screen text-[#dce3f3] selection:bg-[#22D3EE]/20">
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0" />

      <main className="relative z-10">

        {/* ── Hero ── */}
        <section className="pt-16 pb-10 px-6 sm:px-8 max-w-[1280px] mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/[0.08] border border-emerald-500/20 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[10px] tracking-[0.2em] text-emerald-400 uppercase">
              Available for New Projects
            </span>
          </div>

          <h1 className="font-heading text-4xl sm:text-5xl md:text-[60px] font-extrabold tracking-tight text-[#F1F5F9] mb-4 leading-tight">
            Technical{' '}
            <span className="bg-gradient-to-r from-[#22D3EE] to-[#0891B2] bg-clip-text text-transparent">
              Services
            </span>
          </h1>

          <p className="text-[#94A3B8] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Tailored technical packages for digital growth, reliability, and precision.
            Built from first principles — not from templates.
          </p>
        </section>

        {/* ── Category filter tabs ── */}
        <div className="flex items-center justify-center gap-2 flex-wrap px-6 mb-10 max-w-[1280px] mx-auto">
          <CategoryTab
            label="All Services"
            active={activeSlug === 'all'}
            onClick={() => setActiveSlug('all')}
          />
          {SERVICE_CATEGORIES.map(cat => (
            <CategoryTab
              key={cat.slug}
              label={cat.label}
              active={activeSlug === cat.slug}
              onClick={() => setActiveSlug(cat.slug)}
            />
          ))}
        </div>

        {/* ── Services grid ── */}
        <section className="px-6 sm:px-8 max-w-[1280px] mx-auto pb-20">
          {loading ? (
            <ServicesSkeleton />
          ) : displayedServices.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-[#1E3A5F] rounded-3xl">
              <span className="material-symbols-outlined text-4xl text-[#1E3A5F] block mb-3">
                build_circle
              </span>
              <p className="font-semibold text-sm text-[#64748B] mb-1">No services matched in this category</p>
              <p className="text-xs text-[#475569]">
                View{' '}
                <button
                  className="text-[#0891B2] hover:underline font-semibold"
                  onClick={() => setActiveSlug('all')}
                >
                  All Services
                </button>{' '}
                or{' '}
                <Link to="/contact" className="text-[#0891B2] hover:underline font-semibold">
                  contact me directly
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {displayedServices.map((svc, idx) => (
                <ServiceCard key={svc.id} service={svc} index={idx} reveal={false} />
              ))}
            </div>
          )}
        </section>

        {/* ── Stats strip ── */}
        <section className="border-y border-[#1E3A5F]/40 bg-[#040912] py-10 px-6 sm:px-8">
          <div className="max-w-[1280px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { val: '50+',  label: 'Projects Delivered'  },
              { val: '100%', label: 'Client Satisfaction' },
              { val: '<48h', label: 'Response Time'       },
              { val: '3yr+', label: 'Industry Experience' },
            ].map(stat => (
              <div key={stat.label} className="flex flex-col items-center gap-1">
                <span className="font-heading text-2xl sm:text-3xl font-extrabold text-[#F1F5F9] tabular-nums">
                  {stat.val}
                </span>
                <span className="font-mono text-[10px] text-[#475569] uppercase tracking-widest">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Engineering process ── */}
        <section className="py-16 lg:py-20 px-6 sm:px-8 max-w-[1280px] mx-auto">
          <div className="text-center mb-14">
            <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">
              // Transparent Process
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#F1F5F9] mb-4 tracking-tight">
              The Engineering Methodology
            </h2>
            <p className="text-[#94A3B8] max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
              A rigorous methodology designed to eliminate risk and deliver technical excellence on every engagement.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map(step => (
              <div
                key={step.num}
                className="bg-[#0B1423] rounded-2xl p-7 border border-[#1E3A5F]/60 hover:border-[#22D3EE]/40 hover:scale-[1.015] hover:shadow-[0_8px_25px_rgba(34,211,238,0.06)] transition-all duration-300 flex flex-col gap-4 group"
              >
                <span className="font-mono text-[#22D3EE] text-[11px] font-bold tracking-widest">
                  {step.num}
                </span>
                <h4 className="font-heading font-bold text-[#F1F5F9] text-base group-hover:text-[#22D3EE] transition-colors">
                  {step.label}
                </h4>
                <p className="text-[#94A3B8] text-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Value props ── */}
        <section className="px-6 sm:px-8 max-w-[1280px] mx-auto pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {VALUE_PROPS.map(({ icon: Icon, color, border, bg, title, desc }) => (
              <div key={title} className={`bg-[#0B1423] flex gap-5 rounded-2xl border ${border} p-6`}>
                <div className={`flex-shrink-0 w-10 h-10 rounded-xl ${bg} border ${border} flex items-center justify-center ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-[#F1F5F9] text-sm mb-1.5">{title}</h4>
                  <p className="text-[#64748B] text-xs leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA banner ── */}
        <section className="px-6 sm:px-8 pb-24 max-w-[1280px] mx-auto">
          <div className="relative bg-[#0B1423] rounded-3xl border border-[#1E3A5F]/60 overflow-hidden p-10 md:p-16 text-center">
            {/* Ambient glows */}
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#22D3EE]/5 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#0891B2]/5 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10">
              <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-4">
                // Let's Build Together
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-[#F1F5F9] mb-4 tracking-tight">
                Ready to build something{' '}
                <span className="bg-gradient-to-r from-[#22D3EE] to-[#0891B2] bg-clip-text text-transparent">
                  real?
                </span>
              </h2>
              <p className="text-[#94A3B8] text-sm sm:text-base max-w-xl mx-auto mb-10 leading-relaxed">
                Stop worrying about the tech stack. Let's scope your project and get started — usually within 48 hours.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/start-project"
                  className="inline-flex items-center justify-center gap-2 bg-[#22D3EE] hover:bg-[#0891B2] text-[#060D18] px-8 py-4 rounded-xl font-bold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-[#22D3EE]/20"
                >
                  Start a Project <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 border border-[#1E3A5F] hover:border-[#22D3EE]/40 text-[#94A3B8] hover:text-[#F1F5F9] px-8 py-4 rounded-xl font-bold text-sm transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  Book a Consultation
                </Link>
              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
};
