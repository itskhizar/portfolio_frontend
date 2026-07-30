import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Terminal,
  Webhook,
  Smartphone,
  SlidersHorizontal,
  Network,
  ShoppingCart,
  Palette,
  Cloud,
  Calendar,
  Clock,
  CheckCircle,
  Zap,
  Code2,
  Layers,
  Globe,
  Database,
} from 'lucide-react';
import api from '../../services/api';
import { unwrapList } from '../../utils/apiHelpers';

// Mirror Home.jsx CATEGORY_ICONS map for consistency
const CATEGORY_ICONS = {
  'web-development': 'code',
  terminal: 'code',
  wordpress: 'settings_input_component',
  'api-development': 'api',
  api: 'api',
  'mobile-app': 'smartphone',
  smartphone: 'smartphone',
  account_tree: 'account_tree',
  shopify: 'shopping_cart',
  shopping_cart: 'shopping_cart',
  'ui-ux-design': 'design_services',
  design_services: 'design_services',
  saas: 'cloud_done',
  cloud_done: 'cloud_done',
  database: 'database',
  globe: 'language',
  layers: 'layers',
};

const staggerDelays = ['reveal-delay-1', 'reveal-delay-2', 'reveal-delay-3', 'reveal-delay-4'];

const PROCESS_STEPS = [
  { num: '01', label: 'Discovery',  desc: 'Technical audit & requirements scoping to define scope and goals.' },
  { num: '02', label: 'Blueprint',  desc: 'Architecture design, database modeling, and interface prototyping.' },
  { num: '03', label: 'Execution',  desc: 'Iterative development with strict type-safety and unit testing.' },
  { num: '04', label: 'Handoff',    desc: 'Deployment, documentation, and training for your internal teams.' },
];

export const Services = () => {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    Promise.all([
      api.get('/service-categories'),
      api.get('/services'),
    ])
      .then(([catRes, svcRes]) => {
        const catList = unwrapList(catRes);
        const svcList = unwrapList(svcRes);
        setCategories(catList.filter(c => c.is_active).sort((a, b) => (a.display_order || 0) - (b.display_order || 0)));
        setServices(svcList.filter(s => s.is_active));
      })
      .catch(err => console.log('Services API fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  const filteredServices = activeCategory === 'all'
    ? services
    : services.filter(s => s.category_id === activeCategory);

  return (
    <div className="bg-[#060D18] min-h-screen text-[#dce3f3] selection:bg-[#22D3EE]/20">
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0" />

      <main className="relative z-10">

        {/* ── Hero Header ── */}
        <section className="pt-16 pb-12 px-6 sm:px-8 max-w-[1280px] mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/8 border border-emerald-500/20 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[10px] tracking-[0.2em] text-emerald-400 uppercase">Available for new projects</span>
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl md:text-[62px] font-extrabold tracking-tight text-[#F1F5F9] mb-5 leading-tight">
            Technical{' '}
            <span className="bg-gradient-to-r from-[#22D3EE] to-[#0891B2] bg-clip-text text-transparent">
              Services
            </span>
          </h1>
          <p className="text-[#94A3B8] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Tailored technical packages designed for digital growth, reliability, and precision.
            I build from first principles — not from templates.
          </p>
        </section>

        {/* ── Category Filter Tabs ── */}
        {categories.length > 0 && (
          <div className="flex items-center justify-center gap-2 flex-wrap px-6 mb-12">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 border font-mono tracking-wider ${
                activeCategory === 'all'
                  ? 'bg-[#22D3EE]/10 border-[#22D3EE]/40 text-[#22D3EE]'
                  : 'border-[#1E3A5F]/60 text-[#64748B] hover:text-[#94A3B8] hover:border-[#1E3A5F]'
              }`}
            >
              ALL
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 border font-mono tracking-wider ${
                  activeCategory === cat.id
                    ? 'bg-[#22D3EE]/10 border-[#22D3EE]/40 text-[#22D3EE]'
                    : 'border-[#1E3A5F]/60 text-[#64748B] hover:text-[#94A3B8] hover:border-[#1E3A5F]'
                }`}
              >
                {cat.name?.toUpperCase()}
              </button>
            ))}
          </div>
        )}

        {/* ── Services Grid — matches Home.jsx card style exactly ── */}
        <section className="px-6 sm:px-8 max-w-[1280px] mx-auto pb-20">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-[#0B1423] rounded-3xl border border-[#1E3A5F]/60 p-8 sm:p-10 animate-pulse h-[240px]" />
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="text-center py-24 border border-dashed border-[#1E3A5F] rounded-3xl">
              <span className="material-symbols-outlined text-5xl text-[#1E3A5F] block mb-4">build_circle</span>
              <p className="font-semibold text-sm text-[#64748B] mb-1">No services found</p>
              <p className="text-xs text-[#475569]">
                Try a different category or{' '}
                <Link to="/contact" className="text-[#0891B2] hover:underline">contact me directly</Link>.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredServices.map((service, index) => {
                const catSlug = service.category?.slug || service.icon_url || service.slug || '';
                const icon = CATEGORY_ICONS[catSlug] || 'widgets';
                return (
                  <Link
                    key={service.id || service.name}
                    to={`/start-project?service=${encodeURIComponent(service.name)}`}
                    className={`bg-[#0B1423] p-8 sm:p-10 rounded-3xl border border-[#1E3A5F]/60 hover:border-[#22D3EE] hover:scale-[1.02] hover:shadow-[0_8px_30px_rgba(34,211,238,0.08)] transition-all duration-350 group flex flex-col justify-start items-start reveal ${staggerDelays[index % 4]}`}
                  >
                    {/* Icon */}
                    <div className="w-12 h-12 bg-[#0891B2]/5 border border-[#0891B2]/20 rounded-xl flex items-center justify-center text-[#22D3EE] mb-6 group-hover:bg-[#22D3EE] group-hover:text-[#060D18] transition-all duration-350">
                      <span className="material-symbols-outlined text-2xl">{icon}</span>
                    </div>

                    {/* Service Name */}
                    <h3 className="font-heading text-lg font-bold mb-3 text-[#F1F5F9] group-hover:text-[#22D3EE] transition-colors duration-300">
                      {service.name}
                    </h3>

                    {/* Description */}
                    <p className="text-[#94A3B8] text-sm leading-relaxed mb-4 flex-grow line-clamp-3">
                      {service.description || 'Professional service tailored to your project requirements and business goals.'}
                    </p>

                    {/* Badges row */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {service.price_from && (
                        <span className="font-mono text-[10px] text-[#F59E0B] bg-[#F59E0B]/5 border border-[#F59E0B]/20 px-2 py-0.5 rounded uppercase tracking-widest">
                          From ${Number(service.price_from).toLocaleString()}
                        </span>
                      )}
                      {service.delivery_days && (
                        <span className="font-mono text-[10px] text-[#22D3EE] bg-[#22D3EE]/5 border border-[#22D3EE]/20 px-2 py-0.5 rounded uppercase tracking-widest">
                          ⚡ {service.delivery_days}d delivery
                        </span>
                      )}
                      {service.category?.name && (
                        <span className="font-mono text-[10px] text-[#64748B] bg-white/3 border border-white/8 px-2 py-0.5 rounded uppercase tracking-widest">
                          {service.category.name}
                        </span>
                      )}
                    </div>

                    {/* CTA Link */}
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#22D3EE] tracking-wider uppercase group-hover:gap-2.5 transition-all duration-350 mt-auto">
                      <span>Start Project</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Stats Strip ── */}
        <section className="border-y border-[#1E3A5F]/40 bg-[#040912] py-10 px-6 sm:px-8">
          <div className="max-w-[1280px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { val: '50+',  label: 'Projects Delivered'    },
              { val: '100%', label: 'Client Satisfaction'   },
              { val: '<48h', label: 'Response Time'         },
              { val: '3yr+', label: 'Industry Experience'   },
            ].map(stat => (
              <div key={stat.label} className="flex flex-col items-center gap-1">
                <span className="font-heading text-2xl sm:text-3xl font-extrabold text-[#F1F5F9] tabular-nums">{stat.val}</span>
                <span className="font-mono text-[10px] text-[#475569] uppercase tracking-widest">{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Engineering Process ── */}
        <section className="py-16 lg:py-20 px-6 sm:px-8 max-w-[1280px] mx-auto">
          <div className="text-center mb-14">
            <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-3">// Transparent Process</span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#F1F5F9] mb-4 tracking-tight">The Engineering Methodology</h2>
            <p className="text-[#94A3B8] max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
              A rigorous methodology designed to eliminate risk and ensure technical excellence on every engagement.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step, i) => (
              <div
                key={step.num}
                className="bg-[#0B1423] rounded-2xl p-7 border border-[#1E3A5F]/60 hover:border-[#22D3EE]/40 hover:scale-[1.02] hover:shadow-[0_8px_30px_rgba(34,211,238,0.06)] transition-all duration-300 flex flex-col gap-4 group"
              >
                <span className="font-mono text-[#22D3EE] text-[11px] font-bold tracking-widest">{step.num}</span>
                <h4 className="font-heading font-bold text-[#F1F5F9] text-base group-hover:text-[#22D3EE] transition-colors">{step.label}</h4>
                <p className="text-[#94A3B8] text-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Value Props ── */}
        <section className="px-6 sm:px-8 max-w-[1280px] mx-auto pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: CheckCircle, color: 'text-emerald-400', border: 'border-emerald-500/20', bg: 'bg-emerald-500/5', title: 'Production-Ready Code', desc: 'Every project is built with scalability, security, and performance from day one — no shortcuts.' },
              { icon: Clock,       color: 'text-[#22D3EE]',  border: 'border-[#22D3EE]/20',   bg: 'bg-[#22D3EE]/5',   title: 'On-Time Delivery',    desc: 'Structured sprints with clear milestones. No surprises, no scope creep, no missed deadlines.' },
              { icon: Zap,         color: 'text-[#F59E0B]',  border: 'border-[#F59E0B]/20',   bg: 'bg-[#F59E0B]/5',   title: '30-Day Support',       desc: 'Bug fixes, performance updates, and scaling support included for 30 days after launch.' },
            ].map(({ icon: Icon, color, border, bg, title, desc }) => (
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

        {/* ── CTA Banner ── */}
        <section className="px-6 sm:px-8 pb-24 max-w-[1280px] mx-auto">
          <div className="relative bg-[#0B1423] rounded-3xl border border-[#1E3A5F]/60 overflow-hidden p-10 md:p-16 text-center">
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#22D3EE]/5 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#0891B2]/5 rounded-full blur-[100px] pointer-events-none" />
            <div className="relative z-10">
              <span className="font-mono text-[#22D3EE] text-[11.5px] uppercase tracking-[0.25em] font-bold block mb-4">// Let's Build Together</span>
              <h2 className="font-heading text-3xl md:text-4xl font-extrabold text-[#F1F5F9] mb-4 tracking-tight">
                Ready to build something{' '}
                <span className="bg-gradient-to-r from-[#22D3EE] to-[#0891B2] bg-clip-text text-transparent">real?</span>
              </h2>
              <p className="text-[#94A3B8] text-sm sm:text-base max-w-xl mx-auto mb-10 leading-relaxed">
                Stop worrying about the tech stack and start focusing on your business logic.
                Let's scope your project and get started — usually within 48 hours.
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
