import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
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
  Download
} from 'lucide-react';
import api from '../../services/api';
import { unwrapList } from '../../utils/apiHelpers';

export const Services = () => {
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/service-categories'),
      api.get('/services')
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

  const displayedServices = services.length > 0 ? services : categories.map(cat => ({
    id: cat.id,
    name: cat.name,
    description: cat.description || 'Professional design and development solutions built to your requirements.',
    icon: cat.slug || 'terminal',
    price_from: null
  }));

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'web-development':
      case 'terminal':
        return <Terminal className="w-6 h-6 text-[#6cd3f7]" />;
      case 'wordpress':
      case 'settings_input_component':
        return <SlidersHorizontal className="w-6 h-6 text-[#6cd3f7]" />;
      case 'api-development':
      case 'api':
        return <Webhook className="w-6 h-6 text-[#6cd3f7]" />;
      case 'mobile-app':
      case 'smartphone':
        return <Smartphone className="w-6 h-6 text-[#6cd3f7]" />;
      case 'account_tree':
        return <Network className="w-6 h-6 text-[#6cd3f7]" />;
      case 'shopify':
      case 'shopping_cart':
        return <ShoppingCart className="w-6 h-6 text-[#6cd3f7]" />;
      case 'ui-ux-design':
      case 'design_services':
        return <Palette className="w-6 h-6 text-[#6cd3f7]" />;
      case 'saas':
      case 'cloud_done':
        return <Cloud className="w-6 h-6 text-[#6cd3f7]" />;
      default:
        return <Terminal className="w-6 h-6 text-[#6cd3f7]" />;
    }
  };

  return (
    <div className="bg-[#0c141f] min-h-screen text-[#dce3f3] selection:bg-[#6cd3f7]/30 custom-scrollbar relative z-10">
      {/* Background Grid */}
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0"></div>

      <main className="relative z-10 overflow-hidden min-h-screen">
        {/* Page Header */}
        <section className="relative z-10 pt-6 sm:pt-10 pb-10 px-8 max-w-[1200px] mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#19202c] border border-[#1E3A5F] rounded-full mb-6">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
            <span className="font-mono text-[10px] tracking-widest text-[#6cd3f7] uppercase">Available for Projects</span>
          </div>
          <h1 className="font-heading text-5xl md:text-7xl font-bold tracking-tight text-[#F1F5F9] mb-6">
            Technical <span className="bg-gradient-to-r from-[#6cd3f7] to-[#0891B2] bg-clip-text text-transparent">Services</span>
          </h1>
          <p className="font-body-lg text-lg text-[#94A3B8] max-w-2xl mx-auto leading-relaxed">
            I engineer specialized digital products that prioritize performance and scale. I don't build from templates; I build from first principles.
          </p>
        </section>

        {/* Services Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-[#6cd3f7] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : displayedServices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
              <Terminal className="w-7 h-7 text-slate-600" />
            </div>
            <div>
              <p className="text-slate-400 font-semibold text-sm">Services coming soon</p>
              <p className="text-slate-600 text-xs mt-1">Service categories are currently being configured.</p>
            </div>
            <Link to="/contact" className="text-xs font-bold text-cyan-400 border border-[#6cd3f7]/30 px-4 py-2 rounded-lg hover:bg-cyan-500/10 transition mt-2">
              Contact Me →
            </Link>
          </div>
        ) : (
          <section className="relative z-10 py-16 px-8 max-w-[1200px] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayedServices.map((svc) => (
                <div key={svc.id || svc.name} className="glass-panel p-6 rounded-2xl flex flex-col h-full hover:border-[#0891B2] hover:translate-y-[-4px] hover:shadow-[0_10px_30px_-10px_rgba(8,145,178,0.2)] transition-all duration-300">
                  <div className="w-12 h-12 rounded-lg bg-[#19202c] flex items-center justify-center mb-6 border border-[#1E3A5F]">
                    {getIcon(svc.icon || 'terminal')}
                  </div>
                  <h3 className="font-heading text-xl font-bold text-[#F1F5F9] mb-3">{svc.name}</h3>
                  <p className="text-[#94A3B8] text-sm leading-relaxed mb-6 flex-grow">{svc.description}</p>
                  <div className="flex flex-col gap-4">
                    {svc.price_from && (
                      <span className="font-mono text-[11px] font-bold bg-[#F59E0B]/10 text-[#F59E0B] px-2.5 py-1 rounded self-start border border-[#F59E0B]/20 uppercase tracking-wider">
                        Starting from ${svc.price_from.toLocaleString()}
                      </span>
                    )}
                    <Link
                      to={`/start-project?service=${encodeURIComponent(svc.name)}`}
                      className="inline-flex items-center gap-2 font-mono text-[10px] font-bold text-[#6cd3f7] hover:text-[#2fd9f4] hover:gap-3 transition-all uppercase tracking-widest"
                    >
                      INQUIRE ABOUT SERVICE <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* The Engineering Process Section */}
        <section className="py-20 bg-[#070e19]/40 relative overflow-hidden">
          <div className="max-w-[1200px] mx-auto px-8 relative z-10">
            <div className="text-center mb-16">
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#F1F5F9] mb-4">The Engineering Process</h2>
              <p className="text-[#94A3B8] max-w-xl mx-auto text-sm leading-relaxed">A rigorous methodology designed to eliminate risk and ensure technical excellence.</p>
            </div>

            <div className="relative">
              {/* Connector line (desktop) */}
              <div className="hidden lg:block absolute top-8 left-1/2 -translate-x-1/2 w-[80%] h-[1px] border-t border-dashed border-[#1E3A5F] z-0"></div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                {/* Step 1 */}
                <div className="flex flex-col items-center text-center relative z-10">
                  <div className="w-16 h-16 rounded-full bg-[#2e3541] flex items-center justify-center font-heading text-lg text-[#6cd3f7] border-2 border-[#6cd3f7] mb-6 shadow-[0_0_20px_rgba(108,211,247,0.2)]">1</div>
                  <h4 className="font-bold text-[#F1F5F9] mb-2">Discovery</h4>
                  <p className="text-[#94A3B8] text-xs leading-relaxed max-w-[200px]">Deep technical audit and requirements gathering to define scope.</p>
                </div>
                {/* Step 2 */}
                <div className="flex flex-col items-center text-center relative z-10">
                  <div className="w-16 h-16 rounded-full bg-[#2e3541] flex items-center justify-center font-heading text-lg text-[#6cd3f7] border-2 border-[#6cd3f7] mb-6 shadow-[0_0_20px_rgba(108,211,247,0.2)]">2</div>
                  <h4 className="font-bold text-[#F1F5F9] mb-2">Blueprint</h4>
                  <p className="text-[#94A3B8] text-xs leading-relaxed max-w-[200px]">Architecture design, database modeling, and interface prototyping.</p>
                </div>
                {/* Step 3 */}
                <div className="flex flex-col items-center text-center relative z-10">
                  <div className="w-16 h-16 rounded-full bg-[#2e3541] flex items-center justify-center font-heading text-lg text-[#6cd3f7] border-2 border-[#6cd3f7] mb-6 shadow-[0_0_20px_rgba(108,211,247,0.2)]">3</div>
                  <h4 className="font-bold text-[#F1F5F9] mb-2">Execution</h4>
                  <p className="text-[#94A3B8] text-xs leading-relaxed max-w-[200px]">Iterative development with strict type-safety and unit testing.</p>
                </div>
                {/* Step 4 */}
                <div className="flex flex-col items-center text-center relative z-10">
                  <div className="w-16 h-16 rounded-full bg-[#2e3541] flex items-center justify-center font-heading text-lg text-[#6cd3f7] border-2 border-[#6cd3f7] mb-6 shadow-[0_0_20px_rgba(108,211,247,0.2)]">4</div>
                  <h4 className="font-bold text-[#F1F5F9] mb-2">Handoff</h4>
                  <p className="text-[#94A3B8] text-xs leading-relaxed max-w-[200px]">Deployment, documentation, and training for internal teams.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-20 px-8 max-w-[1200px] mx-auto">
          <div className="bg-gradient-to-br from-[#0F2236] to-[#0c141f] border border-[#1E3A5F] rounded-3xl p-10 md:p-16 text-center relative overflow-hidden group">
            {/* Abstract Glows */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#6cd3f7]/10 blur-[100px] pointer-events-none group-hover:bg-[#6cd3f7]/20 transition-all duration-700"></div>
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#6cd3f7]/5 blur-[100px] pointer-events-none"></div>

            <div className="relative z-10">
              <h2 className="font-heading text-4xl md:text-5xl font-bold text-[#F1F5F9] mb-6 tracking-tight">
                Ready to build something <span className="bg-gradient-to-r from-[#6cd3f7] to-[#0891B2] bg-clip-text text-transparent">real?</span>
              </h2>
              <p className="text-[#94A3B8] text-lg max-w-xl mx-auto mb-10 leading-relaxed">
                Stop worrying about the tech stack and start focusing on your business logic. Let's engineer your vision together.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/contact"
                  className="bg-[#6cd3f7] hover:bg-[#2fd9f4] text-[#003543] px-8 py-4 rounded-lg font-bold hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(108,211,247,0.3)] flex items-center justify-center gap-2 text-sm"
                >
                  Book a Technical Consult <Calendar className="w-4 h-4" />
                </Link>
                <a
                  href="#"
                  className="border border-[#6cd3f7] text-[#6cd3f7] hover:bg-[#6cd3f7]/5 px-8 py-4 rounded-lg font-bold hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  View Pricing Guide <Download className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
