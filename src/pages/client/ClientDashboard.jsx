import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Folder, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  ArrowRight, 
  Receipt, 
  FileText,
  MessageSquare
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList } from '../../utils/apiHelpers';

export const ClientDashboard = () => {
  const { addToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projRes, invRes] = await Promise.all([
          api.get('/client-projects'),
          api.get('/invoices')
        ]);
        
        const projList = unwrapList(projRes);
        setProjects(projList);
        setInvoices(unwrapList(invRes));
        if (projList.length > 0) setSelectedProject(projList[0]);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        addToast('Failed to load dashboard workspace. Please try again.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [addToast]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-10 h-10 border-4 border-[#6cd3f7] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-[#bdc8ce] animate-pulse">Loading project details...</p>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="glass-panel p-12 text-center max-w-xl mx-auto rounded-3xl mt-8">
        <div className="w-16 h-16 rounded-2xl bg-[#0F2236] text-[#6cd3f7] border border-[#1E3A5F] flex items-center justify-center mx-auto mb-6">
          <Folder className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-[#F1F5F9] mb-2 font-heading" style={{ fontFamily: "'Syne', sans-serif" }}>No Active Projects</h2>
        <p className="text-sm text-[#94A3B8] leading-relaxed mb-6">
          We haven't initialized your project workspace yet. Once your project request is approved, your project details will appear here.
        </p>
        <Link 
          to="/start-project" 
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#6cd3f7] hover:bg-[#2fd9f4] text-[#003543] font-bold rounded-lg shadow-sm transition-all"
        >
          Submit a Project Proposal <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  // Calculate stats
  const completedMilestones = selectedProject?.milestones?.filter(m => m.is_completed) || [];
  const totalMilestonesCount = selectedProject?.milestones?.length || 0;
  const pendingInvoices = invoices.filter(inv => inv.status !== 'PAID');
  const paidInvoices = invoices.filter(inv => inv.status === 'PAID');

  const getStatusStyle = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'IN_PROGRESS':
        return 'bg-[#6cd3f7]/10 text-[#6cd3f7] border border-[#6cd3f7]/20';
      case 'TESTING':
        return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      default:
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#F1F5F9] tracking-tight font-heading" style={{ fontFamily: "'Syne', sans-serif" }}>Project Workspace</h1>
          <p className="text-sm text-[#94A3B8] mt-1">Monitor project deliverables, timeline updates, and invoices</p>
        </div>
        
        {/* Project Selector if multiple */}
        {projects.length > 1 && (
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold text-[#bdc8ce] uppercase tracking-wider font-mono">Project:</span>
            <select 
              value={selectedProject?.id} 
              onChange={(e) => setSelectedProject(projects.find(p => p.id === e.target.value))}
              className="bg-[#070e19] border border-[#1E3A5F] rounded-xl px-3 py-2 text-sm font-semibold text-[#bdc8ce] focus:outline-none focus:border-[#6cd3f7]"
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Hero Project Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative overflow-hidden">
        {/* Background Radial Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#6cd3f7]/5 rounded-full blur-3xl -z-10"></div>
        <div className="space-y-4 max-w-xl">
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 text-xs font-bold uppercase rounded-lg tracking-wider font-mono ${getStatusStyle(selectedProject?.status)}`}>
              {selectedProject?.status?.replace('_', ' ')}
            </span>
            <span className="text-xs font-medium text-[#bdc8ce] font-mono">
              Created {new Date(selectedProject?.created_at).toLocaleDateString()}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[#F1F5F9] tracking-tight">{selectedProject?.title}</h2>
          <p className="text-sm text-[#94A3B8] leading-relaxed line-clamp-2">
            {selectedProject?.description || 'Your custom project workspace.'}
          </p>
        </div>

        {/* Progress Circle/Value */}
        <div className="flex items-center gap-6 bg-[#070e19]/60 rounded-2xl p-5 border border-[#1E3A5F] min-w-[240px]">
          <div className="w-14 h-14 rounded-full bg-[#6cd3f7] flex items-center justify-center text-[#003543] font-extrabold text-lg shadow-md shadow-[#6cd3f7]/20 flex-shrink-0">
            {selectedProject?.completion_percentage}%
          </div>
          <div className="flex-grow">
            <p className="text-xs font-bold text-[#bdc8ce] uppercase tracking-wider font-mono">Overall Progress</p>
            <div className="w-full bg-[#19202c] h-2 rounded-full mt-2.5 overflow-hidden border border-[#1E3A5F]/40">
              <div 
                className="bg-[#6cd3f7] h-full rounded-full transition-all duration-500" 
                style={{ width: `${selectedProject?.completion_percentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Milestones */}
        <div className="glass-panel p-6 rounded-2xl flex items-center gap-4 hover:border-[#6cd3f7]/30 hover:translate-y-[-2px] transition-all">
          <div className="w-12 h-12 rounded-xl bg-[#6cd3f7]/10 text-[#6cd3f7] border border-[#6cd3f7]/20 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#bdc8ce] uppercase tracking-wider font-mono">Milestones</p>
            <h3 className="text-xl font-extrabold text-[#F1F5F9] mt-1 font-heading" style={{ fontFamily: "'Syne', sans-serif" }}>
              {completedMilestones.length} / {totalMilestonesCount}
            </h3>
            <p className="text-xs text-[#94A3B8] mt-1">Deliverables completed</p>
          </div>
        </div>

        {/* Card 2: Unpaid Billing */}
        <div className="glass-panel p-6 rounded-2xl flex items-center gap-4 hover:border-[#6cd3f7]/30 hover:translate-y-[-2px] transition-all">
          <div className="w-12 h-12 rounded-xl bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20 flex items-center justify-center flex-shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#bdc8ce] uppercase tracking-wider font-mono">Pending Payments</p>
            <h3 className="text-xl font-extrabold text-[#F1F5F9] mt-1 font-heading" style={{ fontFamily: "'Syne', sans-serif" }}>
              {pendingInvoices.length} {pendingInvoices.length === 1 ? 'Invoice' : 'Invoices'}
            </h3>
            <p className="text-xs text-[#94A3B8] mt-1">Awaiting settlement</p>
          </div>
        </div>

        {/* Card 3: Files Shared */}
        <div className="glass-panel p-6 rounded-2xl flex items-center gap-4 hover:border-[#6cd3f7]/30 hover:translate-y-[-2px] transition-all">
          <div className="w-12 h-12 rounded-xl bg-[#2fd9f4]/10 text-[#2fd9f4] border border-[#2fd9f4]/20 flex items-center justify-center flex-shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#bdc8ce] uppercase tracking-wider font-mono">Deliverables Shared</p>
            <h3 className="text-xl font-extrabold text-[#F1F5F9] mt-1 font-heading" style={{ fontFamily: "'Syne', sans-serif" }}>
              {selectedProject?.files?.length || 0} Files
            </h3>
            <p className="text-xs text-[#94A3B8] mt-1">Assets & build packages</p>
          </div>
        </div>
      </div>

      {/* Main Workspace split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Recent Updates & Milestones preview */}
        <div className="lg:col-span-2 space-y-8">
          {/* Milestones Preview */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-[#F1F5F9] tracking-tight">Milestone Pipeline</h3>
              <Link to="/client/milestones" className="text-xs font-bold text-[#6cd3f7] hover:text-[#2fd9f4] flex items-center gap-1 font-mono uppercase tracking-wider">
                View Timeline <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            
            {selectedProject?.milestones && selectedProject.milestones.length > 0 ? (
              <div className="space-y-4">
                {selectedProject.milestones.slice(0, 3).map((m) => (
                  <div key={m.id} className="flex items-center justify-between p-4 bg-[#070e19]/60 rounded-2xl border border-[#1E3A5F]/40 hover:border-[#6cd3f7]/20 transition-all">
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        m.is_completed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#19202c] text-slate-500 border border-[#1E3A5F]'
                      }`}>
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-200">{m.title}</p>
                        {m.due_date && (
                          <p className="text-xs text-[#bdc8ce] font-mono">Due {new Date(m.due_date).toLocaleDateString()}</p>
                        )}
                      </div>
                    </div>
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-md font-mono ${
                      m.is_completed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[#19202c] text-slate-400 border border-[#1E3A5F]/40'
                    }`}>
                      {m.is_completed ? 'Done' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#bdc8ce] italic">No milestones defined for this project.</p>
            )}
          </div>

          {/* Recent Status Feed */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-[#F1F5F9] tracking-tight">Latest Developer Logs</h3>
              <Link to="/client/updates" className="text-xs font-bold text-[#6cd3f7] hover:text-[#2fd9f4] flex items-center gap-1 font-mono uppercase tracking-wider">
                View All Logs <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {selectedProject?.status_updates && selectedProject.status_updates.length > 0 ? (
              <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-[#1E3A5F]/50">
                {selectedProject.status_updates.slice(0, 2).map((log) => (
                  <div key={log.id} className="flex gap-4 relative">
                    <div className="w-6.5 h-6.5 rounded-full bg-[#0c141f] border border-[#1E3A5F] text-[#6cd3f7] flex items-center justify-center flex-shrink-0 z-10">
                      <TrendingUp className="w-3.5 h-3.5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-[#bdc8ce] font-mono">
                        {new Date(log.created_at).toLocaleString()}
                      </p>
                      <h4 className="text-sm font-bold text-slate-200">{log.title}</h4>
                      <p className="text-xs text-[#94A3B8] leading-relaxed">{log.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#bdc8ce] italic">No status logs recorded yet.</p>
            )}
          </div>
        </div>

        {/* Right Side: Quick Action & Billing panel */}
        <div className="space-y-8">
          {/* Quick Chat Widget */}
          <div className="bg-gradient-to-br from-[#0F2236] to-[#070e19] text-white rounded-3xl p-6 sm:p-8 border border-[#1E3A5F] space-y-5 relative overflow-hidden group">
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-[#6cd3f7]/5 rounded-full blur-2xl group-hover:bg-[#6cd3f7]/10 transition-all"></div>
            <div className="w-10 h-10 rounded-xl bg-[#6cd3f7]/10 text-[#6cd3f7] border border-[#6cd3f7]/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-md font-bold tracking-tight">Need a quick consult?</h3>
              <p className="text-xs text-[#bdc8ce] leading-relaxed">
                Connect directly with the developer regarding requirements, changes, or clarifications.
              </p>
            </div>
            <Link 
              to="/client/messages" 
              className="w-full flex items-center justify-center gap-2 py-3 bg-[#6cd3f7] hover:bg-[#2fd9f4] text-[#003543] font-bold rounded-lg transition-all text-xs"
            >
              Open Messaging Panel <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Pending Invoices Widget */}
          <div className="glass-panel p-6 rounded-3xl space-y-5">
            <h3 className="text-md font-bold text-[#F1F5F9] tracking-tight">Pending Invoices</h3>
            
            {pendingInvoices.length > 0 ? (
              <div className="space-y-3">
                {pendingInvoices.slice(0, 2).map((inv) => (
                  <div key={inv.id} className="p-4 bg-[#070e19]/60 rounded-2xl border border-[#1E3A5F]/40 flex justify-between items-center hover:border-[#6cd3f7]/30 transition-all">
                    <div>
                      <p className="text-xs font-bold text-[#bdc8ce] font-mono">{inv.invoice_number}</p>
                      <p className="text-sm font-extrabold text-[#F1F5F9] mt-0.5">${Number(inv.total_amount).toFixed(2)}</p>
                    </div>
                    {inv.shareable_link_token ? (
                      <Link 
                        to={`/invoices/view/${inv.shareable_link_token}`} 
                        target="_blank"
                        className="px-3.5 py-1.5 bg-[#6cd3f7]/10 border border-[#6cd3f7]/35 hover:bg-[#6cd3f7] hover:text-[#003543] text-[#6cd3f7] rounded-lg font-bold text-xs transition-all"
                      >
                        Pay Invoice
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-500 italic font-mono">No link</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-[#070e19]/60 rounded-2xl border border-[#1E3A5F]/30 text-center">
                <p className="text-xs font-medium text-emerald-400">All invoices settled! Thank you.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
