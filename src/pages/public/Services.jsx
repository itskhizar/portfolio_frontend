import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Terminal,
  SlidersHorizontal,
  Webhook,
  Smartphone,
  Network,
  ShoppingCart,
  Palette,
  Cloud,
  Calendar,
  Clock,
  DollarSign,
  Zap,
  CheckCircle,
  Code2,
  Layers,
  Globe,
  Database,
  ChevronRight,
} from 'lucide-react';
import api from '../../services/api';
import { unwrapList } from '../../utils/apiHelpers';

const PROCESS_STEPS = [
  { num: '01', label: 'Discovery', desc: 'Technical audit & requirement scoping' },
  { num: '02', label: 'Blueprint',  desc: 'Architecture design & UI prototyping' },
  { num: '03', label: 'Execution',  desc: 'Iterative development with TDD' },
  { num: '04', label: 'Handoff',    desc: 'Deployment, docs & team training' },
];

const ICON_MAP = {
  'web-development': Code2,
  terminal: Code2,
  wordpress: SlidersHorizontal,
  settings_input_component: SlidersHorizontal,
  'api-development': Webhook,
  api: Webhook,
  'mobile-app': Smartphone,
  smartphone: Smartphone,
  account_tree: Network,
  shopify: ShoppingCart,
  shopping_cart: ShoppingCart,
  'ui-ux-design': Palette,
  design_services: Palette,
  saas: Cloud,
  cloud_done: Cloud,
  database: Database,
  globe: Globe,
  layers: Layers,
};

const getIcon = (iconName) => {
  const Icon = ICON_MAP[iconName] || Terminal;
  return <Icon className="w-5 h-5" />;
};

const CARD_ACCENT_COLORS = [
  { border: 'hover:border-cyan-500/40', glow: 'hover:shadow-cyan-500/10', dot: 'bg-cyan-400', iconBg: 'bg-cyan-500/10', iconText: 'text-cyan-400' },
  { border: 'hover:border-blue-500/40',  glow: 'hover:shadow-blue-500/10',  dot: 'bg-blue-400',  iconBg: 'bg-blue-500/10',  iconText: 'text-blue-400'  },
  { border: 'hover:border-violet-500/40',glow: 'hover:shadow-violet-500/10',dot: 'bg-violet-400',iconBg: 'bg-violet-500/10',iconText: 'text-violet-400'},
  { border: 'hover:border-emerald-500/40',glow:'hover:shadow-emerald-500/10',dot:'bg-emerald-400',iconBg:'bg-emerald-500/10',iconText:'text-emerald-400'},
  { border: 'hover:border-amber-500/40', glow: 'hover:shadow-amber-500/10', dot: 'bg-amber-400', iconBg: 'bg-amber-500/10', iconText: 'text-amber-400' },
  { border: 'hover:border-rose-500/40',  glow: 'hover:shadow-rose-500/10',  dot: 'bg-rose-400',  iconBg: 'bg-rose-500/10',  iconText: 'text-rose-400'  },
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
    <div className="bg-[#060D18] min-h-screen text-[#dce3f3] selection:bg-cyan-500/20 relative">
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0" />

      <main className="relative z-10">

        {/* ── Hero Header ── */}
        <section className="pt-16 pb-12 px-6 max-w-[1160px] mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/8 border border-emerald-500/20 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[10px] tracking-widest text-emerald-400 uppercase">Available for new projects</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#F1F5F9] mb-4 leading-tight">
            Technical{' '}
            <span className="bg-gradient-to-r from-[#22D3EE] to-[#0891B2] bg-clip-text text-transparent">
              Services
            </span>
          </h1>
          <p className="text-[#94A3B8] text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
            Engineered from first principles — not templates. Scalable, production-ready software for serious businesses.
          </p>
        </section>

        {/* ── Category Filter Tabs ── */}
        {categories.length > 0 && (
          <div className="flex items-center justify-center gap-2 flex-wrap px-6 mb-10">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 border ${
                activeCategory === 'all'
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                  : 'border-white/8 text-slate-500 hover:text-slate-300 hover:border-white/15'
              }`}
            >
              All Services
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 border ${
                  activeCategory === cat.id
                    ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                    : 'border-white/8 text-slate-500 hover:text-slate-300 hover:border-white/15'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* ── Services Grid ── */}
        <section className="px-6 max-w-[1160px] mx-auto pb-16">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-2xl border border-white/6 bg-white/3 p-5 animate-pulse h-[160px]" />
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center">
                <Terminal className="w-6 h-6 text-slate-600" />
              </div>
              <p className="text-slate-400 font-semibold text-sm">No services found</p>
              <p className="text-slate-600 text-xs">Try selecting a different category or check back soon.</p>
              <Link to="/contact" className="text-xs font-bold text-cyan-400 border border-cyan-500/30 px-4 py-2 rounded-lg hover:bg-cyan-500/8 transition mt-1">
                Contact Me →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredServices.map((svc, idx) => {
                const accent = CARD_ACCENT_COLORS[idx % CARD_ACCENT_COLORS.length];
                return (
                  <Link
                    key={svc.id || svc.name}
                    to={`/start-project?service=${encodeURIComponent(svc.name)}`}
                    className={`group relative flex flex-col rounded-2xl border border-white/8 bg-white/[0.03] hover:bg-white/[0.055] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${accent.border} ${accent.glow} cursor-pointer`}
                  >
                    {/* Top Row: Icon + Name */}
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border border-white/8 ${accent.iconBg} ${accent.iconText}`}>
                        {getIcon(svc.icon_url || svc.icon || 'terminal')}
                      </div>
                      <div className="flex-1 min-w-0 pt-0.5">
                        <h3 className="font-bold text-[#F1F5F9] text-sm leading-snug group-hover:text-white transition-colors line-clamp-1">
                          {svc.name}
                        </h3>
                        {svc.category?.name && (
                          <span className="text-[10px] text-slate-600 font-medium mt-0.5 block">{svc.category.name}</span>
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-[#64748B] text-xs leading-relaxed line-clamp-2 mb-4 flex-1">
                      {svc.description || 'Professional service tailored to your project requirements.'}
                    </p>

                    {/* Bottom Row: Price + Delivery + Arrow */}
                    <div className="flex items-center justify-between gap-2 mt-auto">
                      <div className="flex items-center gap-2 flex-wrap">
                        {svc.price_from && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-400/8 border border-amber-400/15 px-2 py-0.5 rounded-md">
                            <DollarSign className="w-2.5 h-2.5" />
                            From ${Number(svc.price_from).toLocaleString()}
                          </span>
                        )}
                        {svc.delivery_days && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-400 bg-cyan-400/8 border border-cyan-400/15 px-2 py-0.5 rounded-md">
                            <Zap className="w-2.5 h-2.5" />
                            {svc.delivery_days}d
                          </span>
                        )}
                      </div>
                      <span className="flex-shrink-0 w-6 h-6 rounded-full border border-white/10 flex items-center justify-center text-slate-600 group-hover:border-cyan-500/40 group-hover:text-cyan-400 transition-all duration-200">
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Stats Strip ── */}
        <section className="border-y border-white/5 bg-white/[0.02] py-8 px-6">
          <div className="max-w-[1160px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { val: '50+', label: 'Projects Delivered' },
              { val: '100%', label: 'Client Satisfaction' },
              { val: '<48h', label: 'Response Time' },
              { val: '3yr+', label: 'Industry Experience' },
            ].map(stat => (
              <div key={stat.label} className="flex flex-col items-center gap-1">
                <span className="text-2xl font-bold text-[#F1F5F9] tabular-nums">{stat.val}</span>
                <span className="text-[11px] text-slate-500 font-medium">{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Engineering Process ── */}
        <section className="py-16 px-6 max-w-[1160px] mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9] mb-2">The Engineering Process</h2>
            <p className="text-[#64748B] text-sm max-w-md mx-auto">A rigorous methodology to eliminate risk and deliver technical excellence.</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {PROCESS_STEPS.map((step, i) => (
              <div key={step.num} className="relative flex flex-col rounded-xl border border-white/6 bg-white/[0.025] p-5 group hover:border-cyan-500/20 hover:bg-white/[0.04] transition-all duration-200">
                <span className="font-mono text-[10px] text-cyan-500/60 font-bold mb-3">{step.num}</span>
                <h4 className="font-bold text-[#F1F5F9] text-sm mb-1.5">{step.label}</h4>
                <p className="text-[#64748B] text-[11px] leading-relaxed">{step.desc}</p>
                {i < PROCESS_STEPS.length - 1 && (
                  <ChevronRight className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700 z-10" />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── Value Props ── */}
        <section className="px-6 max-w-[1160px] mx-auto pb-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-400/8', border: 'border-emerald-500/15', title: 'Production-Ready', desc: 'Every project is built with scalability, security, and performance from day one.' },
              { icon: Clock,       color: 'text-cyan-400',    bg: 'bg-cyan-400/8',    border: 'border-cyan-500/15',    title: 'On-Time Delivery', desc: 'Structured sprints with clear milestones. No surprises, no missed deadlines.' },
              { icon: Zap,         color: 'text-amber-400',   bg: 'bg-amber-400/8',   border: 'border-amber-500/15',   title: 'Post-Launch Support', desc: 'Bug fixes, updates, and scaling support for 30 days after project delivery.' },
            ].map(({ icon: Icon, color, bg, border, title, desc }) => (
              <div key={title} className={`flex gap-4 rounded-xl border ${border} ${bg} p-5`}>
                <div className={`flex-shrink-0 w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-[#F1F5F9] text-sm mb-1">{title}</h4>
                  <p className="text-[#64748B] text-[11px] leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA Banner ── */}
        <section className="px-6 pb-20 max-w-[1160px] mx-auto">
          <div className="relative rounded-2xl border border-white/8 overflow-hidden bg-gradient-to-br from-[#0c1929] via-[#070e18] to-[#060D18] p-8 sm:p-12 text-center">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-transparent to-blue-500/5 pointer-events-none" />
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-500/8 rounded-full blur-[80px] pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9] mb-3 tracking-tight">
                Ready to build something{' '}
                <span className="bg-gradient-to-r from-[#22D3EE] to-[#0891B2] bg-clip-text text-transparent">real?</span>
              </h2>
              <p className="text-[#64748B] text-sm max-w-md mx-auto mb-8 leading-relaxed">
                Let's scope your project, define architecture, and get started — usually within 48 hours.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/start-project"
                  className="inline-flex items-center justify-center gap-2 bg-[#22D3EE] hover:bg-[#0891B2] text-[#060D18] px-7 py-3 rounded-xl font-bold text-sm hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-cyan-500/20"
                >
                  Start a Project <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 border border-white/10 text-[#94A3B8] hover:text-[#F1F5F9] hover:border-white/20 px-7 py-3 rounded-xl font-bold text-sm transition-all"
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
