import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldAlert, Key, Clipboard, Trash2, Loader2,
  AlertCircle, RefreshCw, Eye, EyeOff, Edit2, X,
  Users, Lock, Mail, User, CheckCircle2, XCircle, Save,
  Info, ArrowRight, Shield,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';
const labelCls = 'block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5';

export default function AdminClients() {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', password: '' });
  const [editSaving, setEditSaving] = useState(false);

  // Password visibility per row
  const [visiblePasswords, setVisiblePasswords] = useState({});

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data || []);
    } catch (err) {
      addToast('Failed to retrieve users.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const toggleStatus = async (id, isActive) => {
    try {
      await api.patch(`/users/${id}`, { is_active: !isActive });
      addToast('Client status updated.', 'success');
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: !isActive } : u));
    } catch { addToast('Failed to toggle status.', 'error'); }
  };

  const handleDeleteClient = async (id) => {
    if (!window.confirm('Are you sure you want to remove this client? This cannot be undone.')) return;
    try {
      await api.delete(`/users/${id}`);
      addToast('Client removed.', 'success');
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch { addToast('Failed to remove client.', 'error'); }
  };

  const startEdit = (client) => {
    setEditingId(client.id);
    setEditForm({ name: client.name || '', email: client.email || '', password: '' });
  };

  const cancelEdit = () => { setEditingId(null); setEditForm({ name: '', email: '', password: '' }); };

  const handleEditSave = async () => {
    setEditSaving(true);
    try {
      const payload = { name: editForm.name, email: editForm.email };
      if (editForm.password) payload.password = editForm.password;
      await api.patch(`/users/${editingId}`, payload);
      addToast('Client updated.', 'success');
      setUsers(prev => prev.map(u => u.id === editingId
        ? { ...u, name: editForm.name, email: editForm.email, ...(editForm.password ? { plain_password: editForm.password } : {}) }
        : u
      ));
      cancelEdit();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update client.', 'error');
    } finally { setEditSaving(false); }
  };

  const togglePasswordVisibility = (id) => {
    setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (text, label = 'Copied!') => {
    navigator.clipboard.writeText(text);
    addToast(label, 'success');
  };

  const clientsList = users.filter(u => u.role === 'client');
  const adminsList = users.filter(u => u.role === 'admin');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-violet-400" />
            Client Management
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">View credentials, manage access, and monitor client accounts.</p>
        </div>
        <button
          onClick={loadUsers}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/8 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-cyan-500/5 border border-cyan-500/15 rounded-2xl p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-xs text-cyan-300 font-semibold">Automatic Client Provisioning</p>
          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
            Client accounts are <strong className="text-slate-300">automatically created</strong> when you accept a project request.
            The system generates secure credentials and sends them to the client by email. View and copy those credentials below.
          </p>
        </div>
        <button
          onClick={() => navigate('/admin/requests')}
          className="flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/15 border border-cyan-500/20 rounded-xl px-3 py-1.5 transition-all whitespace-nowrap flex-shrink-0"
        >
          Go to Requests <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Clients Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Client Accounts ({clientsList.length})
          </h2>
          {clientsList.length > 0 && (
            <span className="text-[10px] text-slate-600">
              {clientsList.filter(c => c.plain_password).length} with credentials ·{' '}
              {clientsList.filter(c => c.first_login_complete).length} verified
            </span>
          )}
        </div>

        {loading ? (
          <div className={`${card} p-16 flex items-center justify-center`}>
            <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
          </div>
        ) : clientsList.length === 0 ? (
          <div className={`${card} p-14 text-center space-y-3`}>
            <AlertCircle className="w-8 h-8 text-slate-700 mx-auto" />
            <div>
              <p className="text-slate-400 text-sm font-medium">No client accounts yet</p>
              <p className="text-slate-600 text-xs mt-1">Accept a project request to automatically provision a client account.</p>
            </div>
            <button
              onClick={() => navigate('/admin/requests')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/15 border border-cyan-500/20 rounded-xl px-4 py-2 transition-all"
            >
              View Requests <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {clientsList.map(client => (
              <div key={client.id} className={`${card} hover:border-white/15 transition-all`}>
                {editingId === client.id ? (
                  // ── Edit Mode ──
                  <div className="p-5 space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                      <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="text-xs font-bold text-slate-300">Editing {client.name}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}><User className="w-3 h-3 inline mr-1" />Full Name</label>
                        <input
                          value={editForm.name}
                          onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}><Mail className="w-3 h-3 inline mr-1" />Email</label>
                        <input
                          type="email"
                          value={editForm.email}
                          onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>
                        <Lock className="w-3 h-3 inline mr-1" />New Password
                        <span className="normal-case text-slate-600 font-normal ml-1">(leave blank to keep current)</span>
                      </label>
                      <input
                        type="text"
                        value={editForm.password}
                        onChange={e => setEditForm(p => ({ ...p, password: e.target.value }))}
                        placeholder="Enter new password or leave blank"
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={handleEditSave}
                        disabled={editSaving}
                        className="flex items-center gap-1.5 px-4 py-2 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/25 text-cyan-400 rounded-xl text-xs font-bold transition"
                      >
                        {editSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                        Save Changes
                      </button>
                      <button onClick={cancelEdit} className="flex items-center gap-1.5 px-4 py-2 bg-white/5 border border-white/10 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition">
                        <X className="w-3 h-3" /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // ── Display Mode ──
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      {/* Left: Identity */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border border-white/10 flex items-center justify-center text-white font-bold text-base flex-shrink-0">
                          {(client.name || client.email || 'C').charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-slate-200">{client.name}</span>
                            {client.first_login_complete ? (
                              <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                                <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                              </span>
                            ) : (
                              <span className="text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                                <ShieldAlert className="w-2.5 h-2.5" /> Pending Setup
                              </span>
                            )}
                            {!client.is_active && (
                              <span className="text-[9px] font-bold bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded-full">Suspended</span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono mt-0.5">{client.email}</div>
                          <div className="text-[10px] text-slate-700 mt-0.5">
                            Last login: {client.last_login_at
                              ? new Date(client.last_login_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                              : 'Never'}
                          </div>
                        </div>
                      </div>

                      {/* Right: Credentials Box */}
                      <div className="sm:flex-shrink-0 sm:w-72">
                        <div className="bg-black/25 border border-white/8 rounded-xl p-3">
                          <div className="flex items-center gap-1.5 mb-2.5">
                            <Shield className="w-3 h-3 text-slate-500" />
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Login Credentials</span>
                          </div>

                          {/* Email row */}
                          <div className="flex items-center gap-2 mb-2">
                            <Mail className="w-3 h-3 text-slate-600 flex-shrink-0" />
                            <span className="text-[11px] font-mono text-slate-300 flex-1 truncate">{client.email}</span>
                            <button
                              onClick={() => copyToClipboard(client.email, 'Email copied!')}
                              className="text-slate-600 hover:text-cyan-400 transition flex-shrink-0"
                              title="Copy email"
                            >
                              <Clipboard className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Password row */}
                          <div className="flex items-center gap-2">
                            <Key className="w-3 h-3 text-slate-600 flex-shrink-0" />
                            {client.plain_password ? (
                              <>
                                <span className={`text-[11px] font-mono flex-1 select-all ${visiblePasswords[client.id] ? 'text-amber-300' : 'text-slate-600'}`}>
                                  {visiblePasswords[client.id] ? client.plain_password : '••••••••••••'}
                                </span>
                                <button
                                  onClick={() => togglePasswordVisibility(client.id)}
                                  className="text-slate-600 hover:text-slate-300 transition flex-shrink-0"
                                  title={visiblePasswords[client.id] ? 'Hide password' : 'Reveal password'}
                                >
                                  {visiblePasswords[client.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                </button>
                                <button
                                  onClick={() => copyToClipboard(client.plain_password, 'Password copied!')}
                                  className="text-slate-600 hover:text-cyan-400 transition flex-shrink-0"
                                  title="Copy password"
                                >
                                  <Clipboard className="w-3 h-3" />
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] italic text-slate-700 flex-1">
                                Not stored — client set their own
                              </span>
                            )}
                          </div>

                          {/* Copy both credentials */}
                          {client.plain_password && (
                            <button
                              onClick={() => copyToClipboard(`Email: ${client.email}\nPassword: ${client.plain_password}`, 'Credentials copied!')}
                              className="mt-2.5 w-full flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-slate-200 bg-white/3 hover:bg-white/6 border border-white/8 hover:border-white/15 rounded-lg py-1.5 transition"
                            >
                              <Clipboard className="w-3 h-3" /> Copy Both
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions row */}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                      <div className="text-[10px] text-slate-700 flex items-center gap-3">
                        <span>ID: <span className="font-mono">{client.id.split('-')[0]}…</span></span>
                        {client.credentials_sent && (
                          <span className="text-emerald-700">✓ Credentials emailed</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => toggleStatus(client.id, client.is_active)}
                          title={client.is_active ? 'Suspend access' : 'Restore access'}
                          className={`text-[9px] font-bold px-2.5 py-1 rounded-lg border transition flex items-center gap-1 ${
                            client.is_active
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                              : 'bg-slate-500/10 text-slate-400 border-slate-500/20 hover:bg-slate-500/20'
                          }`}
                        >
                          {client.is_active
                            ? <><CheckCircle2 className="w-3 h-3" /> Active</>
                            : <><XCircle className="w-3 h-3" /> Suspended</>
                          }
                        </button>
                        <button
                          onClick={() => startEdit(client)}
                          className="p-1.5 text-slate-500 hover:text-cyan-400 bg-white/5 border border-white/10 rounded-lg transition"
                          title="Edit client"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClient(client.id)}
                          className="p-1.5 text-slate-500 hover:text-red-400 bg-white/5 border border-white/10 rounded-lg transition"
                          title="Remove client"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Admin Accounts */}
      {adminsList.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">
            Administrators ({adminsList.length})
          </h2>
          <div className="space-y-2">
            {adminsList.map(admin => (
              <div key={admin.id} className={`${card} p-4`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-sm">
                    {(admin.name || 'A').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-200">{admin.name}</span>
                      <span className="text-[9px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-1.5 py-0.5 rounded-full">Admin</span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">{admin.email}</div>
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
