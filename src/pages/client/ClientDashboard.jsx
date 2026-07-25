import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Folder, CheckCircle2, Clock, TrendingUp, ArrowRight, Receipt,
  FileText, MessageSquare, DollarSign, CalendarDays, Zap, BadgeCheck
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList } from '../../utils/apiHelpers';

const fmt = (n) => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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
        <h2 className="text-xl font-bold text-[#F1F5F9] mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>No Active Projects</h2>
        <p className="text-sm text-[#94A3B8] leading-relaxed mb-6">
          We haven't initialized your project workspace yet. Once your project request is approved, your project details will appear here.
        </p>
        <Link to="/start-project" className="inline-flex items-center gap-2 px-6 py-3 bg-[#6cd3f7] hover:bg-[#2fd9f4] text-[#003543] font-bold rounded-lg shadow-sm transition-all">
          Submit a Project Proposal <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const completedMilestones = selectedProject?.milestones?.filter(m => m.is_completed) || [];
  const totalMilestonesCount = selectedProject?.milestones?.length || 0;
  const pendingInvoices = invoices.filter(inv => !['PAID','paid'].includes(inv.status));
  const paidInvoices = invoices.filter(inv => ['PAID','paid'].includes(inv.status));
  const totalPaid = paidInvoices.reduce((s, inv) => s + Number(inv.total_amount || 0), 0);
  const totalPending = pendingInvoices.reduce((s, inv) => s + Number(inv.total_amount || 0), 0);
  const agreedAmount = selectedProject?.agreed_amount;
  const pct = selectedProject?.completion_percentage || 0;

  const getStatusStyle = (status) => {
    switch ((status || '').toUpperCase()) {
      case 'COMPLETED': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'IN_PROGRESS': return 'bg-[#6cd3f7]/10 text-[#6cd3f7] border border-[#6cd3f7]/20';
      case 'TESTING': return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case 'DELIVERY': return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
      default: return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    }
  };

  const circumference = 2 * Math.PI * 26;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#F1F5F9] tracking-tight" style={{ fontFamily: "'Syne', sans-serif" }}>Project Workspace</h1>
          <p className="text-sm text-[#94A3B8] mt-1">Monitor deliverables, timeline updates, and billing</p>
        </div>
        {projects.length > 1 && (
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold text-[#bdc8ce] uppercase tracking-wider font-mono">Project:</span>
            <select
              value={selectedProject?.id}
              onChange={(e) => setSelectedProject(projects.find(p => p.id === e.target.value))}
              className="bg-[#070e19] border border-[#1E3A5F] rounded-xl px-3 py-2 text-sm font-semibold text-[#bdc8ce] focus:outline-none focus:border-[#6cd3f7]"
            >
              {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Hero Project Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#6cd3f7]/4 rounded-full blur-3xl -z-10"></div>
        <div className="flex flex-col md:flex-row justify-between items-start gap-8">
          <div className="space-y-4 max-w-xl flex-grow">
            <div className="flex items-center gap-3 flex-wrap">
              <span className={`px-3 py-1 text-xs font-bold uppercase rounded-lg tracking-wider font-mono ${getStatusStyle(selectedProject?.status)}`}>
                {selectedProject?.status?.replace(/_/g, ' ')}
              </span>
              <span className="text-xs font-medium text-[#bdc8ce] font-mono flex items-center gap-1.5">
                <CalendarDays className="w-3 h-3" />
                Started {selectedProject?.start_date
                  ? new Date(selectedProject.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                  : new Date(selectedProject?.created_at).toLocaleDateString()}
              </span>
              {selectedProject?.end_date && (
                <span className="text-xs font-medium text-amber-400 font-mono flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  Due {new Date(selectedProject.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              )}
            </div>
            <h2 className="text-2xl font-bold text-[#F1F5F9] tracking-tight">{selectedProject?.title}</h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed line-clamp-2">
              {selectedProject?.description || 'Your custom project workspace. Check milestones, updates and billing below.'}
            </p>
            {agreedAmount && Number(agreedAmount) > 0 && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs font-bold text-emerald-400 font-mono">Agreed Budget: {fmt(agreedAmount)}</span>
              </div>
            )}
          </div>
          {/* Circular Progress */}
          <div className="flex items-center gap-5 bg-[#070e19]/60 rounded-2xl p-5 border border-[#1E3A5F] min-w-[220px] flex-shrink-0">
            <div className="relative w-16 h-16 flex-shrink-0">
              <svg className="w-16 h-16" style={{ transform: 'rotate(-90deg)' }} viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" fill="none" stroke="#1E3A5F" strokeWidth="6" />
                <circle cx="32" cy="32" r="26" fill="none" stroke="#6cd3f7" strokeWidth="6"
                  strokeDasharray={`${(pct / 100) * circumference} ${circumference}`}
                  strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.7s ease' }} />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold text-[#6cd3f7]">{pct}%</span>
            </div>
            <div className="flex-grow">
              <p className="text-[10px] font-bold text-[#bdc8ce] uppercase tracking-wider font-mono">Progress</p>
              <p className="text-xs text-[#94A3B8] mt-1.5">{completedMilestones.length}/{totalMilestonesCount} milestones</p>
              <div className="w-full bg-[#19202c] h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div className="bg-gradient-to-r from-[#6cd3f7] to-[#2fd9f4] h-full rounded-full" style={{ width: pct + '%', transition: 'width 0.5s ease' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: CheckCircle2, color: 'text-[#6cd3f7]', bg: 'bg-[#6cd3f7]/10', border: 'border-[#6cd3f7]/20', label: 'Milestones', value: completedMilestones.length + '/' + totalMilestonesCount, sub: 'Completed' },
          { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Pending', value: fmt(totalPending), sub: pendingInvoices.length + ' invoice' + (pendingInvoices.length !== 1 ? 's' : '') },
          { icon: BadgeCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'Total Paid', value: fmt(totalPaid), sub: paidInvoices.length + ' settled' },
          { icon: FileText, color: 'text-[#2fd9f4]', bg: 'bg-[#2fd9f4]/10', border: 'border-[#2fd9f4]/20', label: 'Deliverables', value: String(selectedProject?.files?.length || 0), sub: 'Files shared' },
        ].map(({ icon: Icon, color, bg, border, label, value, sub }) => (
          <div key={label} className="glass-panel p-5 rounded-2xl flex items-center gap-4 hover:translate-y-[-2px] transition-all">
            <div className={`w-11 h-11 rounded-xl ${bg} ${color} border ${border} flex items-center justify-center flex-shrink-0`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#bdc8ce] uppercase tracking-wider font-mono">{label}</p>
              <h3 className="text-lg font-extrabold text-[#F1F5F9] mt-0.5" style={{ fontFamily: "'Syne', sans-serif" }}>{value}</h3>
              <p className="text-[10px] text-[#94A3B8] mt-0.5">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Milestones + Updates */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-5">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-[#F1F5F9] flex items-center gap-2"><Zap className="w-4 h-4 text-[#6cd3f7]" /> Milestone Pipeline</h3>
              <Link to="/client/milestones" className="text-xs font-bold text-[#6cd3f7] hover:text-[#2fd9f4] flex items-center gap-1 font-mono uppercase tracking-wider">View All <ArrowRight className="w-3.5 h-3.5" /></Link>
            </div>
            {selectedProject?.milestones && selectedProject.milestones.length > 0 ? (
              <div className="space-y-3">
                {selectedProject.milestones.slice(0, 4).map((m, idx) => (
                  <div key={m.id} className="flex items-center justify-between p-4 bg-[#070e19]/60 rounded-2xl border border-[#1E3A5F]/40 hover:border-[#6cd3f7]/20 transition-all">
                    <div className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${m.is_completed ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-[#19202c] text-[#6cd3f7] border border-[#1E3A5F]'}`}>
                        {m.is_completed ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                      </div>
                      <div>
                        <p className={`text-sm font-semibold ${m.is_completed ? 'text-[#94A3B8] line-through' : 'text-slate-200'}`}>{m.title}</p>
                        {m.due_date && <p className="text-[10px] text-[#bdc8ce] font-mono mt-0.5">Due {new Date(m.due_date).toLocaleDateString()}</p>}
                      </div>
                    </div>
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-md font-mono flex-shrink-0 ${m.is_completed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[#19202c] text-slate-400 border border-[#1E3A5F]/40'}`}>
                      {m.is_completed ? 'Done' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-[#bdc8ce] italic text-center py-4">No milestones defined yet.</p>}
          </div>

          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-5">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-[#F1F5F9] flex items-center gap-2"><TrendingUp className="w-4 h-4 text-[#6cd3f7]" /> Developer Logs</h3>
              <Link to="/client/updates" className="text-xs font-bold text-[#6cd3f7] hover:text-[#2fd9f4] flex items-center gap-1 font-mono uppercase tracking-wider">View All <ArrowRight className="w-3.5 h-3.5" /></Link>
            </div>
            {selectedProject?.status_updates && selectedProject.status_updates.length > 0 ? (
              <div className="space-y-5 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-[#1E3A5F]/50">
                {selectedProject.status_updates.slice(0, 3).map((log) => (
                  <div key={log.id} className="flex gap-4 relative">
                    <div className="w-6 h-6 rounded-full bg-[#0c141f] border border-[#1E3A5F] text-[#6cd3f7] flex items-center justify-center flex-shrink-0 z-10 mt-0.5">
                      <TrendingUp className="w-3 h-3" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-[#bdc8ce] font-mono">{new Date(log.created_at).toLocaleString()}</p>
                      <h4 className="text-sm font-bold text-slate-200">{log.title}</h4>
                      <p className="text-xs text-[#94A3B8] leading-relaxed">{log.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-[#bdc8ce] italic text-center py-4">No status logs recorded yet.</p>}
          </div>
        </div>

        {/* Right: Chat + Billing + Quick Links */}
        <div className="space-y-5">
          <div className="bg-gradient-to-br from-[#0F2236] to-[#070e19] text-white rounded-3xl p-6 border border-[#1E3A5F] space-y-4 relative overflow-hidden group">
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-[#6cd3f7]/5 rounded-full blur-2xl group-hover:bg-[#6cd3f7]/10 transition-all"></div>
            <div className="w-10 h-10 rounded-xl bg-[#6cd3f7]/10 text-[#6cd3f7] border border-[#6cd3f7]/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Need a quick consult?</h3>
              <p className="text-xs text-[#bdc8ce] mt-1 leading-relaxed">Connect directly with the developer for requirements, changes, or clarifications.</p>
            </div>
            <Link to="/client/messages" className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#6cd3f7] hover:bg-[#2fd9f4] text-[#003543] font-bold rounded-lg transition-all text-xs">
              Open Chat <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="glass-panel p-5 rounded-3xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-[#F1F5F9] flex items-center gap-2"><Receipt className="w-4 h-4 text-amber-400" /> Billing</h3>
              <Link to="/client/invoices" className="text-[10px] font-bold text-[#6cd3f7] font-mono uppercase tracking-wider">View All →</Link>
            </div>
            {pendingInvoices.length > 0 ? (
              <div className="space-y-2.5">
                {pendingInvoices.slice(0, 2).map((inv) => (
                  <div key={inv.id} className="p-3.5 bg-[#070e19]/60 rounded-xl border border-[#1E3A5F]/40 flex justify-between items-center hover:border-amber-500/30 transition-all gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-[#bdc8ce] font-mono truncate">{inv.invoice_number}</p>
                      <p className="text-sm font-extrabold text-[#F1F5F9] mt-0.5">{fmt(inv.total_amount)}</p>
                    </div>
                    {inv.share_token || inv.shareable_link_token ? (
                      <Link to={`/invoices/view/${inv.share_token || inv.shareable_link_token}`} target="_blank"
                        className="px-3 py-1.5 bg-[#6cd3f7]/10 border border-[#6cd3f7]/35 hover:bg-[#6cd3f7] hover:text-[#003543] text-[#6cd3f7] rounded-lg font-bold text-[10px] transition-all flex-shrink-0">
                        Pay
                      </Link>
                    ) : <span className="text-[10px] text-slate-500 italic font-mono flex-shrink-0">Link pending</span>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/20 text-center">
                <BadgeCheck className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                <p className="text-xs font-bold text-emerald-400">All invoices settled!</p>
              </div>
            )}
            {paidInvoices.length > 0 && (
              <div className="pt-2 border-t border-[#1E3A5F]/40 flex justify-between">
                <span className="text-[10px] font-bold text-[#bdc8ce] uppercase tracking-widest font-mono">Total Paid</span>
                <span className="text-sm font-extrabold text-emerald-400">{fmt(totalPaid)}</span>
              </div>
            )}
          </div>

          <div className="glass-panel p-5 rounded-2xl space-y-1">
            <p className="text-[10px] font-bold text-[#475569] uppercase tracking-widest font-mono mb-3">Quick Access</p>
            {[
              { to: '/client/milestones', icon: CheckCircle2, label: 'Milestone Timeline' },
              { to: '/client/files', icon: FileText, label: 'Shared Files' },
              { to: '/client/invoices', icon: Receipt, label: 'All Invoices' },
              { to: '/client/messages', icon: MessageSquare, label: 'Messages' },
            ].map(({ to, icon: Icon, label }) => (
              <Link key={to} to={to} className="flex items-center justify-between p-3 rounded-xl hover:bg-[#070e19]/60 border border-transparent hover:border-[#1E3A5F]/60 transition-all group">
                <div className="flex items-center gap-2.5">
                  <Icon className="w-3.5 h-3.5 text-[#6cd3f7]" />
                  <span className="text-xs font-semibold text-[#bdc8ce] group-hover:text-white transition-colors">{label}</span>
                </div>
                <ArrowRight className="w-3 h-3 text-[#475569] group-hover:text-[#6cd3f7] transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
