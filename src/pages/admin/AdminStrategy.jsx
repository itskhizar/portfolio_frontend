import React, { useState, useEffect } from 'react';
import { HelpCircle, ChevronRight, ChevronDown, CheckSquare, Square, RefreshCw, Loader2, Sparkles, BookOpen } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList } from '../../utils/apiHelpers';

export default function AdminStrategy() {
  const { addToast } = useToast();
  const [phases, setPhases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedPhaseId, setExpandedPhaseId] = useState(null);
  
  const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
  const card3 = 'bg-white/3 border border-white/8 rounded-3xl backdrop-blur-sm';

  // Custom interactive mock simulation states (binding strategy to overall client progress simulation)
  const [completedSteps, setCompletedSteps] = useState({});

  const loadStrategy = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dev-strategy');
      const data = unwrapList(res);
      setPhases(data);
      if (data.length > 0) {
        setExpandedPhaseId(data[0].id);
      }
    } catch (err) {
      console.error(err);
      addToast('Failed to load engineering phases.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStrategy();
  }, []);

  const toggleStep = (stepId) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  const calculatePhaseProgress = (phase) => {
    if (!phase.steps || phase.steps.length === 0) return 0;
    const completed = phase.steps.filter((s) => completedSteps[s.id]).length;
    return Math.round((completed / phase.steps.length) * 100);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            8-Phase Engineering Strategy
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Detailed modular roadmap illustrating system planning, infrastructure build, QA testing, and launch.
          </p>
        </div>
        <button
          onClick={loadStrategy}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/8 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        </div>
      ) : phases.length === 0 ? (
        <div className={`${card} p-12 text-center`}>
          <HelpCircle className="w-8 h-8 text-slate-700 mx-auto mb-2" />
          <p className="text-slate-500 text-sm">No engineering phases found in database.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Vertical Timeline Roadmap Map */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-3">
              Phases List
            </h2>
            <div className="space-y-2">
              {phases.map((phase) => {
                const isExpanded = expandedPhaseId === phase.id;
                const progress = calculatePhaseProgress(phase);
                return (
                  <button
                    key={phase.id}
                    onClick={() => setExpandedPhaseId(phase.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 ${
                      isExpanded
                        ? 'bg-cyan-500/10 border-cyan-500/25'
                        : 'bg-white/3 border-white/8 hover:bg-white/5 hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shadow-sm flex-shrink-0"
                        style={{ backgroundColor: phase.color_hex || '#22d3ee' }}
                      >
                        {phase.phase_number}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                          Phase 0{phase.phase_number}
                        </div>
                        <div className="text-sm font-bold text-slate-200 truncate">
                          {phase.title}
                        </div>
                      </div>
                    </div>

                    {/* Simple progress metric */}
                    <div className="mt-3 flex items-center justify-between text-[10px] text-slate-600 font-bold">
                      <span>Simulation Status</span>
                      <span className="text-cyan-400">{progress}%</span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-1 mt-1">
                      <div
                        className="h-1 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%`, background: phase.color_hex || '#22d3ee' }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Steps Drawer (Detail) */}
          <div className="lg:col-span-2 space-y-4">
            {phases
              .filter((p) => p.id === expandedPhaseId)
              .map((phase) => (
                <div key={phase.id} className={`${card3} p-6 space-y-6`}>
                  {/* Phase Summary */}
                  <div className="pb-4 border-b border-white/8 space-y-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[10px] font-extrabold uppercase tracking-widest text-white px-2 py-0.5 rounded"
                        style={{ backgroundColor: phase.color_hex || '#22d3ee' }}
                      >
                        Active Phase 0{phase.phase_number}
                      </span>
                      <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                    </div>
                    <h2 className="text-xl font-bold text-white">{phase.title}</h2>
                    <p className="text-xs text-slate-400 leading-relaxed">{phase.description}</p>
                  </div>

                  {/* Steps Checklist */}
                  <div className="space-y-4">
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Actionable Steps ({phase.steps?.length || 0})
                    </h3>
                    <div className="space-y-3">
                      {phase.steps?.map((step) => {
                        const isDone = !!completedSteps[step.id];
                        return (
                          <div
                            key={step.id}
                            className={`p-4 rounded-2xl border transition-all duration-300 ${
                              isDone
                                ? 'bg-white/2 border-white/5 opacity-60'
                                : 'bg-white/3 border-white/8 hover:border-white/15'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                onClick={() => toggleStep(step.id)}
                                className="mt-0.5 transition"
                              >
                                {isDone ? (
                                  <CheckSquare className="w-5 h-5 text-cyan-400" />
                                ) : (
                                  <Square className="w-5 h-5 text-slate-600" />
                                )}
                              </button>
                              <div className="flex-1 min-w-0">
                                <h4
                                  className={`text-sm font-bold transition-all ${
                                    isDone ? 'line-through text-slate-600' : 'text-slate-200'
                                  }`}
                                >
                                  {step.title}
                                </h4>
                                {step.description && (
                                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                    {step.description}
                                  </p>
                                )}

                                {/* Strategies nested */}
                                {step.strategies && step.strategies.length > 0 && (
                                  <div className="mt-3 bg-white/3 rounded-xl p-3 space-y-1.5 border border-white/8">
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                                      <BookOpen className="w-3 h-3 text-slate-500" /> Strategies Guidelines
                                    </div>
                                    <ul className="list-disc list-inside text-xs text-slate-400 space-y-1 pl-1">
                                      {step.strategies.map((strat) => (
                                        <li key={strat.id} className="leading-relaxed">
                                          {strat.strategy_text}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              ))}
          </div>

        </div>
      )}
    </div>
  );
}
