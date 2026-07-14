import React, { useEffect, useState } from 'react';
import { Milestone, CheckCircle2, Clock, Calendar, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList } from '../../utils/apiHelpers';

export const ClientMilestones = () => {
  const { addToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/client-projects');
        const projList = unwrapList(res);
        setProjects(projList);
        if (projList.length > 0) {
          setSelectedProject(projList[0]);
        }
      } catch (err) {
        console.error('Failed to load project milestones:', err);
        addToast('Failed to load milestones timeline.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [addToast]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-10 h-10 border-4 border-[#6cd3f7] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-[#bdc8ce] animate-pulse">Loading milestone timeline...</p>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="glass-panel p-12 text-center max-w-xl mx-auto rounded-3xl mt-8">
        <div className="w-16 h-16 rounded-2xl bg-[#0F2236] text-[#6cd3f7] border border-[#1E3A5F] flex items-center justify-center mx-auto mb-6">
          <Milestone className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-[#F1F5F9] mb-2 font-heading" style={{ fontFamily: "'Syne', sans-serif" }}>No Active Projects</h2>
        <p className="text-sm text-[#94A3B8] leading-relaxed">
          Milestones will be visible once your active project workspace is created by the administrator.
        </p>
      </div>
    );
  }

  const milestones = selectedProject?.milestones || [];
  // Sort milestones by display_order
  const sortedMilestones = [...milestones].sort((a, b) => a.display_order - b.display_order);

  // Find the current active milestone (the first uncompleted one)
  const currentActiveIndex = sortedMilestones.findIndex(m => !m.is_completed);

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#F1F5F9] tracking-tight font-heading" style={{ fontFamily: "'Syne', sans-serif" }}>Project Milestones</h1>
          <p className="text-sm text-[#94A3B8] mt-1">Track deliverables, current phases, and schedule deadlines</p>
        </div>

        {projects.length > 1 && (
          <select 
            value={selectedProject?.id} 
            onChange={(e) => setSelectedProject(projects.find(p => p.id === e.target.value))}
            className="bg-[#070e19] border border-[#1E3A5F] rounded-xl px-3 py-2 text-sm font-semibold text-[#bdc8ce] focus:outline-none focus:border-[#6cd3f7]"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        )}
      </div>

      {/* Timeline Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#6cd3f7]/10 border border-[#6cd3f7]/30 text-[#6cd3f7] flex items-center justify-center">
            <Milestone className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="text-md font-bold text-[#F1F5F9] font-heading" style={{ fontFamily: "'Syne', sans-serif" }}>Workspace Pipeline</h2>
            <p className="text-xs text-[#bdc8ce]">Chronological breakdown of deliverables</p>
          </div>
        </div>

        {sortedMilestones.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-[#1E3A5F] rounded-2xl">
            <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-3 animate-bounce" />
            <p className="text-sm text-[#bdc8ce] font-semibold">No milestones set up for this project yet.</p>
          </div>
        ) : (
          <div className="relative pl-8 sm:pl-10 space-y-10 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-[#1E3A5F]">
            {sortedMilestones.map((m, index) => {
              const isActive = index === currentActiveIndex;
              const isCompleted = m.is_completed;
              
              return (
                <div key={m.id} className="relative group">
                  {/* Status Circle indicator */}
                  <div className={`absolute -left-8 sm:-left-10 top-0.5 w-8.5 h-8.5 rounded-full flex items-center justify-center border-4 border-[#0c141f] transition-all duration-300 ${
                    isCompleted 
                      ? 'bg-[#10B981] text-[#003543] shadow-md shadow-[#10B981]/25' 
                      : isActive
                      ? 'bg-[#6cd3f7] text-[#003543] shadow-md shadow-[#6cd3f7]/30 scale-110'
                      : 'bg-[#19202c] text-[#bdc8ce] border-[#1E3A5F]'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle2 className="w-4.5 h-4.5" />
                    ) : isActive ? (
                      <Clock className="w-4 h-4 animate-pulse" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-[#bdc8ce]"></div>
                    )}
                  </div>

                  {/* Milestone Card Content */}
                  <div className={`p-5 rounded-2xl border transition-all duration-200 ${
                    isCompleted 
                      ? 'bg-emerald-500/5 border-emerald-500/20' 
                      : isActive
                      ? 'bg-[#6cd3f7]/5 border-[#6cd3f7]/30 shadow-[0_0_20px_rgba(108,211,247,0.1)]'
                      : 'bg-[#070e19]/60 border-[#1E3A5F]/60'
                  }`}>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-200 tracking-tight">{m.title}</h3>
                          {isActive && (
                            <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded bg-[#6cd3f7] text-[#003543] tracking-wider font-mono">
                              In Progress
                            </span>
                          )}
                        </div>
                        {m.due_date && (
                          <div className="flex items-center gap-1.5 text-xs text-[#bdc8ce] font-medium font-mono">
                            <Calendar className="w-3.5 h-3.5 text-[#6cd3f7]" />
                            Target Delivery: {new Date(m.due_date).toLocaleDateString()}
                          </div>
                        )}
                      </div>

                      <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-md font-mono ${
                        isCompleted ? 'bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/25' :
                        isActive ? 'bg-[#6cd3f7]/10 text-[#6cd3f7] border border-[#6cd3f7]/25' :
                        'bg-[#19202c] text-[#bdc8ce] border border-[#1E3A5F]/40'
                      }`}>
                        {isCompleted ? 'Done' : isActive ? 'Current' : 'Pending'}
                      </span>
                    </div>

                    {m.description ? (
                      <p className="text-xs text-[#94A3B8] leading-relaxed bg-[#070e19]/40 p-3.5 rounded-xl border border-[#1E3A5F]/40">
                        {m.description}
                      </p>
                    ) : (
                      <p className="text-xs text-[#bdc8ce] italic">No description provided.</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
