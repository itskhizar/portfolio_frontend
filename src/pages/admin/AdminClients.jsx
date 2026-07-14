import React, { useState, useEffect, useCallback } from 'react';
import {
  UserPlus, ShieldAlert, Key, Clipboard, Trash2, Loader2,
  AlertCircle, RefreshCw, Eye, EyeOff, Edit2, Check, X,
  Users, Lock, Mail, User, CheckCircle2, XCircle, Save
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';
const labelCls = 'block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5';

export default function AdminClients() {
  const { addToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [creating, setCreating] = useState(false);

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

  const generatePassword = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
    let pw = 'Client#';
    for (let i = 0; i < 6; i++) pw += chars.charAt(Math.floor(Math.random() * chars.length));
    setPassword(pw);
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    if (!password) { addToast('Please generate a secure password first.', 'warning'); return; }
    setCreating(true);
    try {
      const res = await api.post('/users', { name, email, password, role: 'client' });
      addToast('Client created successfully.', 'success');
      setCreatedCredentials({ name: res.data.name, email: res.data.email, password });
      setName(''); setEmail(''); setPassword('');
      loadUsers();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create user.', 'error');
    } finally { setCreating(false); }
  };

  const toggleStatus = async (id, isActive) => {
    try {
      await api.patch(`/users/${id}`, { is_active: !isActive });
      addToast('Client status updated.', 'success');
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: !isActive } : u));
    } catch { addToast('Failed to toggle status.', 'error'); }
  };

  const handleDeleteClient = async (id) => {
    if (!window.confirm('Are you sure you want to remove this client?')) return;
    try {
      await api.delete(`/users/${id}`);
      addToast('Client deleted.', 'success');
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch { addToast('Failed to delete client.', 'error'); }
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

  const handleCopy = () => {
    if (!createdCredentials) return;
    navigator.clipboard.writeText(`Email: ${createdCredentials.email}\nPassword: ${createdCredentials.password}`);
    addToast('Credentials copied!', 'success');
  };

  const togglePasswordVisibility = (id) => {
    setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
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
            User Management
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">Manage client access, credentials, and account status.</p>
        </div>
        <button
          onClick={loadUsers}
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/8 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Left: Create Form */}
        <div className="lg:col-span-2 space-y-5">
          <form onSubmit={handleCreateClient} className={`${card} p-6 space-y-4`}>
            <div className="flex items-center gap-2 pb-3 border-b border-white/5">
              <UserPlus className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold text-white">Provision New Client</h2>
            </div>

            <div className="space-y-3">
              <div>
                <label className={labelCls}><User className="w-3 h-3 inline mr-1" />Full Name</label>
                <input
                  type="text" required value={name} onChange={e => setName(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}><Mail className="w-3 h-3 inline mr-1" />Email Address</label>
                <input
                  type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. billing@acme.com"
                  className={inputCls}
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className={labelCls.replace('mb-1.5', '')}><Lock className="w-3 h-3 inline mr-1" />Initial Password</label>
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 uppercase transition"
                  >
                    Auto-Generate
                  </button>
                </div>
                <input
                  type="text" required readOnly value={password}
                  placeholder="Click Auto-Generate..."
                  className={`${inputCls} font-mono text-cyan-300`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl py-2.5 text-sm font-bold transition disabled:opacity-60"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
              Create Account
            </button>
          </form>

          {/* Credentials Handover Banner */}
          {createdCredentials && (
            <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-5 space-y-4">
              <div className="flex items-start gap-3 text-amber-400">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-sm">Secure Handover Required</h3>
                  <p className="text-xs text-amber-500/80 mt-0.5 leading-relaxed">
                    Share these credentials with the client. They will be prompted to set a new password on first login.
                  </p>
                </div>
              </div>
              <div className="bg-black/20 border border-white/5 rounded-xl p-3 font-mono text-xs select-all space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 w-14">Email:</span>
                  <span className="text-slate-200">{createdCredentials.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 w-14">Password:</span>
                  <span className="text-emerald-400 font-bold">{createdCredentials.password}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/25 text-amber-400 rounded-xl py-2 text-xs font-bold transition"
                >
                  <Clipboard className="w-3.5 h-3.5" /> Copy Credentials
                </button>
                <button
                  onClick={() => setCreatedCredentials(null)}
                  className="p-2 text-slate-500 hover:text-slate-300 bg-white/5 border border-white/10 rounded-xl transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Users Table */}
        <div className="lg:col-span-3 space-y-5">
          {/* Clients */}
          <div className="space-y-3">
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">
              Clients ({clientsList.length})
            </h2>
            {loading ? (
              <div className={`${card} p-12 flex items-center justify-center`}>
                <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
              </div>
            ) : clientsList.length === 0 ? (
              <div className={`${card} p-12 text-center`}>
                <AlertCircle className="w-7 h-7 text-slate-700 mx-auto mb-2" />
                <p className="text-slate-500 text-xs">No clients provisioned yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {clientsList.map(client => (
                  <div key={client.id} className={`${card} p-4 hover:border-white/15 transition-all`}>
                    {editingId === client.id ? (
                      // Edit Mode
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelCls}>Name</label>
                            <input
                              value={editForm.name}
                              onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Email</label>
                            <input
                              type="email"
                              value={editForm.email}
                              onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))}
                              className={inputCls}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>New Password (leave blank to keep)</label>
                          <input
                            type="text"
                            value={editForm.password}
                            onChange={e => setEditForm(p => ({ ...p, password: e.target.value }))}
                            placeholder="Enter new password or leave blank"
                            className={`${inputCls} font-mono`}
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={handleEditSave}
                            disabled={editSaving}
                            className="flex items-center gap-1.5 px-3 py-2 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/25 text-cyan-400 rounded-xl text-xs font-bold transition"
                          >
                            {editSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                            Save Changes
                          </button>
                          <button onClick={cancelEdit} className="flex items-center gap-1.5 px-3 py-2 bg-white/5 border border-white/10 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition">
                            <X className="w-3 h-3" /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      // Display Mode
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border border-white/10 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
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
                                <span className="text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded-full">
                                  Pending Setup
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono mt-0.5">{client.email}</div>
                            {/* Credentials Row */}
                            <div className="flex items-center gap-2 mt-2">
                              <Key className="w-3 h-3 text-slate-600 flex-shrink-0" />
                              <span className="text-[10px] font-mono text-slate-500">
                                {client.plain_password
                                  ? (visiblePasswords[client.id]
                                    ? <span className="text-amber-400">{client.plain_password}</span>
                                    : '••••••••••••')
                                  : <span className="italic text-slate-700">No plain text stored</span>
                                }
                              </span>
                              {client.plain_password && (
                                <button
                                  onClick={() => togglePasswordVisibility(client.id)}
                                  className="text-slate-600 hover:text-slate-300 transition"
                                >
                                  {visiblePasswords[client.id]
                                    ? <EyeOff className="w-3 h-3" />
                                    : <Eye className="w-3 h-3" />
                                  }
                                </button>
                              )}
                              {client.plain_password && visiblePasswords[client.id] && (
                                <button
                                  onClick={() => { navigator.clipboard.writeText(client.plain_password); addToast('Password copied!', 'success'); }}
                                  className="text-slate-600 hover:text-cyan-400 transition"
                                >
                                  <Clipboard className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-700 mt-1">
                              Last login: {client.last_login_at
                                ? new Date(client.last_login_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                                : 'Never'}
                            </div>
                          </div>
                        </div>
                        {/* Actions */}
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => toggleStatus(client.id, client.is_active)}
                            className={`text-[9px] font-bold px-2 py-1 rounded-lg border transition ${
                              client.is_active
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                                : 'bg-slate-500/10 text-slate-400 border-slate-500/20 hover:bg-slate-500/20'
                            }`}
                          >
                            {client.is_active ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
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
                            title="Delete client"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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
      </div>
    </div>
  );
}
