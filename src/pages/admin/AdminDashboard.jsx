import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  InboxIcon, FolderKanban, FileText, DollarSign,
  ArrowRight, Clock, Users, ChevronRight,
  TrendingUp, Zap, Activity, Star, AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import { unwrapList, statusMatches, formatCurrency } from '../../utils/apiHelpers';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';

const KPICard = ({ icon: Icon, label, value, accent, sub, loading, to, trend }) => (
  <Link
    to={to || '#'}
    className={`${card} p-5 group hover:border-white/15 hover:bg-white/5 transition-all duration-300 block relative overflow-hidden`}
  >
    <div
      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
      style={{ background: `radial-gradient(ellipse at top left, ${accent}08 0%, transparent 60%)` }}
    />
    <div className="flex items-start justify-between mb-3 relative z-10">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${accent}15`, border: `1px solid ${accent}25` }}>
        <Icon className="w-5 h-5" style={{ color: accent }} />
      </div>
      {trend && (
        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          {trend}
        </span>
      )}
    </div>
    <div className="relative z-10">
      {loading ? (
        <div className="h-7 w-20 bg-white/5 rounded-lg animate-pulse mb-1" />
      ) : (
        <div className="text-2xl font-black text-white mb-0.5">{value ?? '0'}</div>
      )}
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      {sub && <div className="text-[10px] text-slate-600 mt-0.5">{sub}</div>}
    </div>
  </Link>
);

const StatusPill = ({ status }) => {
  const key = String(status || '').toLowerCase();
  const map = {
    pending: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
    under_review: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
    accepted: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
    invoiced: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20' },
    in_progress: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
    completed: { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/20' },
    rejected: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
    on_hold: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/20' },
    sent: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
    paid: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
    overdue: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20' },
  };
  const s = map[key] || { bg: 'bg-white/5', text: 'text-slate-400', border: 'border-white/10' };
  return (
    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${s.bg} ${s.text} ${s.border}`}>
      {key.replace(/_/g, ' ')}
    </span>
  );
};

const PIPE_COLS = [
  { key: 'accepted', label: 'Accepted', color: '#10b981', dot: 'bg-emerald-400' },
  { key: 'invoiced', label: 'Invoiced', color: '#a78bfa', dot: 'bg-violet-400' },
  { key: 'in_progress', label: 'In Progress', color: '#22d3ee', dot: 'bg-cyan-400' },
  { key: 'completed', label: 'Completed', color: '#34d399', dot: 'bg-teal-400' },
];

const healthForStatus = (status) => {
  const s = String(status || '').toLowerCase();
  if (['completed', 'accepted'].includes(s)) return { label: 'Optimal', color: 'bg-emerald-400' };
  if (['on_hold', 'rejected'].includes(s)) return { label: 'Warning', color: 'bg-orange-400' };
  return { label: 'Active', color: 'bg-cyan-400' };
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [projects, setProjects] = useState([]);
  const [requests, setRequests] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [projRes, reqRes, invRes, clientRes] = await Promise.all([
          api.get('/client-projects'),
          api.get('/project-requests'),
          api.get('/invoices'),
          api.get('/users').catch(() => ({ data: [] })),
        ]);
        const projs = unwrapList(projRes);
        const reqs = unwrapList(reqRes);
        const invs = unwrapList(invRes);
        const clientList = unwrapList(clientRes);
        setProjects(projs);
        setRequests(reqs);
        const filteredClients = clientList.filter((c) => c.role === 'client');
        setClients(filteredClients);
        const totalEarned = invs
          .filter((i) => statusMatches(i.status, 'paid'))
          .reduce((s, i) => s + Number(i.total_amount || 0), 0);
        const pendingInv = invs.filter((i) => ['sent', 'overdue'].some((st) => statusMatches(i.status, st))).length;
        const activeCount = projs.filter((p) => ['in_progress', 'on_hold'].some((st) => statusMatches(p.status, st))).length;
        const pendingCount = reqs.filter((r) => statusMatches(r.status, 'pending')).length;
        setStats({
          newRequests: pendingCount,
          activeProjects: activeCount,
          pendingInvoices: pendingInv,
          totalEarned,
          totalClients: filteredClients.length,
          totalProjects: projs.length,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const pipeline = PIPE_COLS.reduce((acc, col) => {
    acc[col.key] = projects.filter((p) => statusMatches(p.status, col.key));
    return acc;
  }, {});

  const recentRequests = [...requests]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const topProjects = [...projects]
    .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at))
    .slice(0, 5);


  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-slate-500 text-xs mt-0.5">Welcome back — here's what's happening across your workspace.</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1.5 rounded-full w-fit">
          <Activity className="w-3 h-3 animate-pulse" />
          LIVE
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard
          icon={DollarSign}
          label="Total Revenue"
          value={loading ? null : formatCurrency(stats.totalEarned || 0)}
          accent="#34d399"
          loading={loading}
          to="/admin/invoices"
          sub="From paid invoices"
          trend={stats.totalEarned > 0 ? '+12.5%' : null}
        />
        <KPICard
          icon={FolderKanban}
          label="Projects"
          value={stats.totalProjects ?? 0}
          accent="#22d3ee"
          loading={loading}
          to="/admin/projects"
          sub={`${stats.activeProjects ?? 0} active`}
        />
        <KPICard
          icon={InboxIcon}
          label="New Requests"
          value={stats.newRequests}
          accent="#f59e0b"
          loading={loading}
          to="/admin/requests"
          sub="Awaiting review"
        />
        <KPICard
          icon={Users}
          label="Clients"
          value={stats.totalClients}
          accent="#a78bfa"
          loading={loading}
          to="/admin/clients"
          sub={`${stats.pendingInvoices ?? 0} pending invoices`}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className={`xl:col-span-2 ${card} p-5 overflow-hidden`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-cyan-400" />
              Project Health
            </h2>
            <Link to="/admin/projects" className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[520px]">
              <thead>
                <tr className="text-[10px] font-bold text-slate-600 uppercase tracking-wider border-b border-white/5">
                  <th className="pb-3 pr-4">Project</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Health</th>
                  <th className="pb-3">Progress</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [1, 2, 3].map((i) => (
                    <tr key={i} className="border-b border-white/5">
                      <td colSpan={4} className="py-3"><div className="h-8 bg-white/5 rounded-lg animate-pulse" /></td>
                    </tr>
                  ))
                ) : topProjects.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-slate-600 text-xs">No projects yet — create one from Requests.</td>
                  </tr>
                ) : topProjects.map((p) => {
                  const health = healthForStatus(p.status);
                  return (
                    <tr key={p.id} className="border-b border-white/5 hover:bg-white/3 transition group">
                      <td className="py-3 pr-4">
                        <Link to={`/admin/projects/${p.id}`} className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 text-xs font-bold">
                            {(p.title || 'P').charAt(0).toUpperCase()}
                          </div>
                          <span className="text-xs font-semibold text-slate-300 group-hover:text-white truncate max-w-[160px]">{p.title}</span>
                        </Link>
                      </td>
                      <td className="py-3 pr-4"><StatusPill status={p.status} /></td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${health.color}`} />
                          <span className="text-[11px] text-slate-400">{health.label}</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden max-w-[80px]">
                            <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${p.completion_percentage || 0}%` }} />
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">{p.completion_percentage || 0}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              Recent Requests
            </h2>
            <Link to="/admin/requests" className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {loading ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/5 rounded-full animate-pulse flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-white/5 rounded animate-pulse w-3/4" />
                    <div className="h-2.5 bg-white/5 rounded animate-pulse w-1/2" />
                  </div>
                </div>
              ))
            ) : recentRequests.length === 0 ? (
              <div className="py-8 text-center text-slate-600 text-xs flex flex-col items-center gap-2">
                <AlertCircle className="w-5 h-5 text-slate-700" />
                No requests yet
              </div>
            ) : recentRequests.map((req) => (
              <Link
                key={req.id}
                to="/admin/requests"
                className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/4 transition group"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {req.full_name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-slate-300 group-hover:text-white truncate transition">
                    {req.project_title || req.full_name}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <StatusPill status={req.status} />
                    <span className="text-[10px] text-slate-600">{new Date(req.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 flex-shrink-0 transition" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Project Pipeline
            </h2>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
            {PIPE_COLS.map((col) => {
              const items = pipeline[col.key] || [];
              return (
                <div key={col.key} className="flex-shrink-0 w-40">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                    <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: col.color }}>{col.label}</span>
                    <span className="ml-auto text-[10px] font-bold text-slate-600 bg-white/5 rounded-full w-5 h-5 flex items-center justify-center">{items.length}</span>
                  </div>
                  <div className="space-y-2 min-h-[60px]">
                    {items.length === 0 ? (
                      <div className="h-10 border border-dashed border-white/8 rounded-xl flex items-center justify-center text-slate-600 text-[10px]">Empty</div>
                    ) : items.slice(0, 2).map((p) => (
                      <Link key={p.id} to={`/admin/projects/${p.id}`} className="block bg-white/3 hover:bg-white/6 border border-white/8 rounded-xl px-2.5 py-2 transition">
                        <div className="text-[11px] font-semibold text-slate-300 truncate">{p.title || p.project_title}</div>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-violet-400" />
              Top Clients
            </h2>
            <Link to="/admin/clients" className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {loading ? (
              [1, 2].map((i) => <div key={i} className="h-14 bg-white/5 rounded-xl animate-pulse" />)
            ) : clients.length === 0 ? (
              <div className="py-6 text-center text-slate-600 text-xs">No client accounts yet</div>
            ) : clients.slice(0, 4).map((c) => (
              <div key={c.id} className="flex items-center justify-between p-3 bg-white/3 border border-white/8 rounded-xl hover:border-white/15 transition">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 text-xs font-bold">
                    {(c.name || c.email || 'C').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{c.name || 'Client'}</p>
                    <p className="text-[10px] text-slate-600 truncate max-w-[140px]">{c.email}</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                  {c.is_active ? 'Active' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-cyan-500/15 p-5"
        style={{ background: 'linear-gradient(135deg, rgba(6,182,212,0.08) 0%, rgba(59,130,246,0.06) 50%, rgba(139,92,246,0.05) 100%)' }}>
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-4 h-4 text-cyan-400" />
              <h3 className="font-bold text-white text-sm">Quick Actions</h3>
            </div>
            <p className="text-slate-500 text-xs">Jump to common admin tasks instantly.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Review Requests', to: '/admin/requests' },
              { label: 'Create Invoice', to: '/admin/invoices' },
              { label: 'Edit Portfolio', to: '/admin/cms' },
              { label: 'Write Blog Post', to: '/admin/blog', primary: true },
            ].map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                  action.primary
                    ? 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-lg shadow-cyan-500/25'
                    : 'bg-white/8 hover:bg-white/12 text-slate-300 hover:text-white border border-white/10 hover:border-white/20'
                }`}
              >
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
