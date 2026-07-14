import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronUp, CheckCircle2, Search, Cpu, Layout, Server, TestTube2, Rocket, BarChart3 } from 'lucide-react';
import api from '../../services/api';

const phaseIcons = [Search, Layout, Cpu, Server, Layout, TestTube2, Rocket, BarChart3];
const phaseGradients = [
  'from-blue-600 to-cyan-400',
  'from-purple-600 to-blue-500',
  'from-pink-500 to-purple-500',
  'from-orange-500 to-amber-400',
  'from-cyan-500 to-teal-400',
  'from-emerald-500 to-green-400',
  'from-rose-500 to-orange-400',
  'from-indigo-600 to-blue-400',
];

const phaseColors = [
  { ring: 'ring-blue-500/30', dot: 'bg-cyan-400', bar: 'bg-gradient-to-r from-blue-600 to-cyan-400' },
  { ring: 'ring-purple-500/30', dot: 'bg-purple-400', bar: 'bg-gradient-to-r from-purple-600 to-blue-500' },
  { ring: 'ring-pink-500/30', dot: 'bg-pink-400', bar: 'bg-gradient-to-r from-pink-500 to-purple-500' },
  { ring: 'ring-orange-500/30', dot: 'bg-amber-400', bar: 'bg-gradient-to-r from-orange-500 to-amber-400' },
  { ring: 'ring-cyan-500/30', dot: 'bg-teal-400', bar: 'bg-gradient-to-r from-cyan-500 to-teal-400' },
  { ring: 'ring-emerald-500/30', dot: 'bg-emerald-400', bar: 'bg-gradient-to-r from-emerald-500 to-green-400' },
  { ring: 'ring-rose-500/30', dot: 'bg-rose-400', bar: 'bg-gradient-to-r from-rose-500 to-orange-400' },
  { ring: 'ring-indigo-500/30', dot: 'bg-indigo-400', bar: 'bg-gradient-to-r from-indigo-600 to-blue-400' },
];

export const Strategy = () => {
  const [phases, setPhases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedSteps, setExpandedSteps] = useState({});
  const [activePhase, setActivePhase] = useState(0);
  const phaseRefs = useRef([]);
  const navRef = useRef(null);

  useEffect(() => {
    api.get('/dev-strategy')
      .then(res => { if (Array.isArray(res.data)) setPhases(res.data); })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const displayedPhases = phases;

  const toggleStep = (stepId) => setExpandedSteps(prev => ({ ...prev, [stepId]: !prev[stepId] }));

  const scrollToPhase = (index) => {
    phaseRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActivePhase(index);
  };

  // Update active phase on scroll
  useEffect(() => {
    const handleScroll = () => {
      phaseRefs.current.forEach((ref, i) => {
        if (!ref) return;
        const rect = ref.getBoundingClientRect();
        if (rect.top <= 200 && rect.bottom >= 200) setActivePhase(i);
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="bg-[#0c141f] min-h-screen text-[#F1F5F9]" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── HERO ── */}
      <section className="relative py-20 sm:py-28 overflow-hidden border-b border-[#3e484d] bg-[#070e19]">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(#1E3A5F 1px, transparent 1px)',
          backgroundSize: '24px 24px', opacity: 0.15
        }} />
        {/* Glow orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#6cd3f7]/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-[1200px] mx-auto px-6 sm:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#1E3A5F] bg-[#6cd3f7]/5 text-[#6cd3f7] text-xs font-mono uppercase tracking-widest mb-6">
            <span className="w-1.5 h-1.5 bg-[#6cd3f7] rounded-full animate-pulse" />
            Engineering Methodology
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-tight mb-6"
            style={{ fontFamily: "'Syne', sans-serif" }}>
            My Development Process
          </h1>
          <p className="text-[#94A3B8] text-lg max-w-2xl mx-auto leading-relaxed">
            {phases.length > 0
              ? `Every project I deliver follows this structured ${phases.length}-phase engineering process — no guesswork, no scope creep, just systematic execution from discovery to deployment.`
              : 'A structured, systematic approach to engineering — from discovery to deployment, every project follows a proven process.'}
          </p>

          {/* Phase count badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-10">
            {displayedPhases.map((_, i) => (
              <button key={i} onClick={() => scrollToPhase(i)}
                className={`w-8 h-8 rounded-full text-xs font-mono font-bold transition-all ${activePhase === i
                    ? 'bg-[#6cd3f7] text-[#003543] scale-110 shadow-[0_0_12px_rgba(108,211,247,0.4)]'
                    : 'border border-[#3e484d] bg-[#19202c] text-[#475569] hover:border-[#6cd3f7]/50 hover:text-[#bdc8ce]'
                  }`}>
                {String(i + 1).padStart(2, '0')}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── STICKY PHASE NAV ── */}
      <div ref={navRef} className="sticky top-[72px] z-40 bg-[#0c141f]/95 border-b border-[#3e484d] backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2 py-3 min-w-max">
            {displayedPhases.map((phase, index) => (
              <button key={phase.id} onClick={() => scrollToPhase(index)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all whitespace-nowrap ${activePhase === index
                    ? 'bg-[#132237] border-[#6cd3f7]/60 text-[#6cd3f7]'
                    : 'bg-[#19202c]/60 border-[#3e484d] text-[#475569] hover:text-[#bdc8ce] hover:border-[#3e484d]'
                  }`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold ${activePhase === index ? 'bg-[#6cd3f7]/20 text-[#6cd3f7]' : 'bg-[#232a36] text-[#475569]'
                  }`}>
                  {String(phase.phase_number || index + 1).padStart(2, '0')}
                </span>
                <span className="hidden sm:inline">{phase.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── PHASES ── */}
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8 py-16">
        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-12 h-12 border-4 border-[#6cd3f7] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : phases.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-6 text-center">
            <div className="text-6xl">🔭</div>
            <div>
              <h2 className="text-xl font-bold text-[#F1F5F9] mb-2">Development Strategy Coming Soon</h2>
              <p className="text-[#94A3B8] text-sm max-w-sm">
                The detailed process breakdown will be published here. In the meantime, feel free to reach out to discuss your project.
              </p>
            </div>
            <Link to="/start-project"
              className="inline-flex items-center gap-2 bg-[#6cd3f7] text-[#003543] font-bold py-3 px-6 rounded-xl hover:opacity-90 transition">
              Start a Project <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {displayedPhases.map((phase, index) => {
              const Icon = phaseIcons[index % phaseIcons.length];
              const colors = phaseColors[index % phaseColors.length];
              const isActive = activePhase === index;

              return (
                <section
                  key={phase.id}
                  ref={el => phaseRefs.current[index] = el}
                  className={`rounded-2xl border overflow-hidden transition-all duration-300 ${isActive
                      ? `border-[#6cd3f7]/20 bg-[#151c27] ring-1 ${colors.ring}`
                      : 'border-[#3e484d] bg-[#19202c]/50 hover:border-[#3e484d]/80'
                    }`}
                >
                  {/* Phase Header */}
                  <div className={`h-1 ${colors.bar}`} />
                  <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-6 border-b border-[#3e484d]/60">
                    {/* Icon */}
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${phaseGradients[index % phaseGradients.length]} flex items-center justify-center text-2xl flex-shrink-0 shadow-lg`}>
                      {phase.icon || <Icon className="w-6 h-6 text-white" />}
                    </div>

                    <div className="flex-grow">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-5xl sm:text-6xl font-extrabold text-[#232a36] font-mono leading-none select-none">
                          {String(phase.phase_number || index + 1).padStart(2, '0')}
                        </span>
                        <h2 className="text-xl sm:text-2xl font-bold text-[#F1F5F9]"
                          style={{ fontFamily: "'Syne', sans-serif" }}>
                          {phase.title}
                        </h2>
                      </div>
                      <p className="text-[#94A3B8] leading-relaxed max-w-3xl text-[15px]">{phase.description}</p>
                    </div>

                    {/* Step count badge */}
                    <div className={`flex-shrink-0 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold ${isActive ? 'border-[#6cd3f7]/40 text-[#6cd3f7] bg-[#6cd3f7]/5' : 'border-[#3e484d] text-[#475569] bg-[#232a36]/50'
                      }`}>
                      {phase.steps?.length || 0} steps
                    </div>
                  </div>

                  {/* Steps */}
                  {phase.steps && phase.steps.length > 0 && (
                    <div className="divide-y divide-[#3e484d]/40">
                      {phase.steps.map((step) => {
                        const stepId = step.id || step.title;
                        const isExpanded = expandedSteps[stepId];
                        return (
                          <div key={stepId} className="hover:bg-[#232a36]/30 transition-colors">
                            <button onClick={() => toggleStep(stepId)}
                              className="w-full flex items-start justify-between gap-4 p-5 sm:p-6 text-left group">
                              <div className="flex items-start gap-3">
                                <div className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5 ${colors.dot} bg-opacity-20 border border-current`}>
                                  <CheckCircle2 className={`w-3.5 h-3.5 ${isExpanded ? 'text-[#6cd3f7]' : 'text-[#475569] group-hover:text-[#bdc8ce]'} transition-colors`} />
                                </div>
                                <div>
                                  <h4 className={`font-bold text-sm transition-colors ${isExpanded ? 'text-[#6cd3f7]' : 'text-[#bdc8ce] group-hover:text-[#F1F5F9]'}`}>
                                    {step.title}
                                  </h4>
                                  {!isExpanded && (
                                    <p className="text-xs text-[#475569] mt-1 leading-relaxed line-clamp-1">{step.description}</p>
                                  )}
                                </div>
                              </div>
                              {isExpanded
                                ? <ChevronUp className="w-4 h-4 text-[#6cd3f7] flex-shrink-0 mt-0.5" />
                                : <ChevronDown className="w-4 h-4 text-[#475569] flex-shrink-0 mt-0.5 group-hover:text-[#bdc8ce] transition-colors" />
                              }
                            </button>

                            {isExpanded && (
                              <div className="px-5 sm:px-6 pb-5 ml-8 border-l-2 border-[#6cd3f7]/20 ml-[42px]">
                                <p className="text-sm text-[#94A3B8] leading-relaxed mb-4">{step.description}</p>
                                {step.strategies && step.strategies.length > 0 && (
                                  <div className="flex flex-wrap gap-2">
                                    {step.strategies.map((strategy, si) => (
                                      <span key={si} className="text-xs font-semibold bg-[#0c141f] border border-[#1E3A5F]/60 text-[#bdc8ce] px-3 py-1.5 rounded-lg">
                                        {strategy.title || strategy.description || strategy}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* ── FINAL CTA ── */}
        <div className="mt-20 relative overflow-hidden rounded-2xl border border-[#1E3A5F]/40 bg-gradient-to-tr from-[#070e19] to-[#0d1b2a] p-10 sm:p-14 text-center">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(#1E3A5F 1px, transparent 1px)',
            backgroundSize: '24px 24px', opacity: 0.08
          }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-40 bg-[#6cd3f7]/5 rounded-full blur-[60px] pointer-events-none" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#1E3A5F] bg-[#6cd3f7]/5 text-[#6cd3f7] text-xs font-mono uppercase tracking-widest mb-6">
              <span className="w-1.5 h-1.5 bg-[#6cd3f7] rounded-full" />
              Ready to Build
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9] mb-4" style={{ fontFamily: "'Syne', sans-serif" }}>
              Every project I take on follows this exact process.
            </h3>
            <p className="text-[#94A3B8] max-w-xl mx-auto leading-relaxed mb-8">
              Consistency, transparency, and structured delivery — that's what separates a product from a project.
            </p>
            <Link to="/start-project"
              className="inline-flex items-center gap-2 bg-[#6cd3f7] text-[#003543] font-bold py-4 px-8 rounded-xl hover:shadow-[0_0_30px_rgba(108,211,247,0.3)] hover:scale-[1.02] active:scale-95 transition-all">
              Start a Project with This Process
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
