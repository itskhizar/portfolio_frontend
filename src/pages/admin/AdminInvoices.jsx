import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Trash2, Eye, Send, Save, Loader2, AlertCircle, X, RefreshCw, FileText, Check } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList, unwrapData } from '../../utils/apiHelpers';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';
const labelCls = 'block text-[10px] font-bold text-slate-505 uppercase tracking-wider mb-1.5';
const selectCls = `${inputCls} bg-white/5`;

const STATUS_COLORS = {
  DRAFT: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  SENT: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  PAID: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  OVERDUE: 'bg-red-500/10 text-red-400 border-red-500/20',
  CANCELLED: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
};

const EMPTY_LINE = { description: '', quantity: 1, unit_price: 0 };

const fmt = (n) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

const InvoicePreview = ({ inv, items, profile }) => {
  const subtotal = items.reduce((s, i) => s + Number(i.quantity || 0) * Number(i.unit_price || 0), 0);
  const discount = Number(inv.discount_amount || 0);
  const tax = (subtotal - discount) * ((Number(inv.tax_rate || 0)) / 100);
  const total = subtotal - discount + tax;

  return (
    <div className={`${card} p-5 text-xs space-y-5 sticky top-4`}>
      <div className="flex items-start justify-between pb-3 border-b border-white/5">
        <div>
          <div className="font-black text-white text-sm">{profile?.full_name || 'Khizar'}</div>
          <div className="text-[10px] text-slate-505 font-mono">{profile?.email}</div>
        </div>
        <div className="text-right">
          <div className="text-[9px] font-bold text-slate-505 uppercase tracking-wider">Invoice</div>
          <div className="font-mono font-bold text-cyan-400">#{inv.invoice_number || 'DRAFT'}</div>
        </div>
      </div>

      <div className="text-[10px] text-slate-500">
        Due Date: <span className="font-semibold text-slate-300">{inv.due_date || '—'}</span>
      </div>

      <div className="space-y-1.5 py-2 border-b border-white/5 border-t border-white/5">
        {items.filter(i => i.description || Number(i.unit_price) > 0).map((item, i) => (
          <div key={i} className="flex justify-between text-[11px]">
            <span className="text-slate-400 flex-1 pr-2">{item.description || 'Milestone Payment'} × {item.quantity}</span>
            <span className="font-semibold text-slate-300">{fmt(Number(item.quantity || 0) * Number(item.unit_price || 0))}</span>
          </div>
        ))}
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-slate-500"><span>Subtotal</span><span className="font-mono">{fmt(subtotal)}</span></div>
        {discount > 0 && <div className="flex justify-between text-emerald-400"><span>Discount</span><span className="font-mono">−{fmt(discount)}</span></div>}
        {Number(inv.tax_rate) > 0 && <div className="flex justify-between text-slate-500"><span>Tax ({inv.tax_rate}%)</span><span className="font-mono">{fmt(tax)}</span></div>}
        <div className="flex justify-between font-black text-white text-sm pt-2 border-t border-white/5">
          <span>Total</span><span className="text-cyan-400 font-mono">{fmt(total)}</span>
        </div>
      </div>
    </div>
  );
};

const InvoiceBuilder = ({ projectId, invoiceId, clients, projects, profile, onSaved, onCancel }) => {
  const { addToast } = useToast();
  const [form, setForm] = useState({
    client_project_id: projectId || '',
    invoice_number: `INV-${Date.now().toString().slice(-6)}`,
    issue_date: new Date().toISOString().slice(0, 10),
    due_date: '',
    tax_rate: 0,
    discount_amount: 0,
    notes: '',
    status: 'DRAFT',
  });
  const [items, setItems] = useState([{ ...EMPTY_LINE }]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (invoiceId) {
      api.get(`/invoices/${invoiceId}`).then(r => {
        const inv = unwrapData(r);
        if (!inv) return;
        setForm({
          client_project_id: inv.client_project_id || '',
          invoice_number: inv.invoice_number || '',
          issue_date: inv.issue_date?.slice(0, 10) || '',
          due_date: inv.due_date?.slice(0, 10) || '',
          tax_rate: inv.tax_rate || 0,
          discount_amount: inv.discount_amount || 0,
          notes: inv.notes || '',
          status: inv.status || 'DRAFT',
        });
        setItems(inv.line_items?.length ? inv.line_items.map(i => ({ description: i.description, quantity: i.quantity, unit_price: i.unit_price })) : [{ ...EMPTY_LINE }]);
      }).catch(() => {});
    }
  }, [invoiceId]);

  const addItem = () => setItems(p => [...p, { ...EMPTY_LINE }]);
  const removeItem = (i) => setItems(p => p.filter((_, idx) => idx !== i));
  const updateItem = (i, field, val) => setItems(p => p.map((it, idx) => idx === i ? { ...it, [field]: val } : it));

  const save = async (status = form.status) => {
    // 1. Check if project is selected
    if (!form.client_project_id) {
      addToast('Please select a project.', 'warning');
      return;
    }

    // 2. Filter and process line items: keep items that have a description or a positive price
    const processedItems = items
      .filter(i => (i.description && i.description.trim()) || Number(i.unit_price) > 0)
      .map(i => ({
        description: i.description && i.description.trim() ? i.description.trim() : 'Milestone Payment',
        quantity: Number(i.quantity || 1),
        unit_price: Number(i.unit_price || 0),
      }));

    if (processedItems.length === 0) {
      addToast('Please add at least one line item with a price or description.', 'warning');
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form, status, line_items: processedItems };
      if (invoiceId) {
        await api.patch(`/invoices/${invoiceId}`, payload);
      } else {
        await api.post('/invoices', payload);
      }
      addToast(status === 'SENT' ? 'Invoice sent!' : 'Invoice saved.', 'success');
      onSaved();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save invoice.', 'error');
    } finally { setSaving(false); }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
      {/* Form */}
      <div className="xl:col-span-3 space-y-4">
        <div className={`${card} p-5 space-y-4`}>
          <h3 className="text-sm font-bold text-white">Invoice Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Invoice Number</label>
              <input value={form.invoice_number} onChange={e => setForm({ ...form, invoice_number: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Project</label>
              <select value={form.client_project_id} onChange={e => setForm({ ...form, client_project_id: e.target.value })} className={selectCls}>
                <option value="">Select project…</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.project_title || p.title}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Issue Date</label>
              <input type="date" value={form.issue_date} onChange={e => setForm({ ...form, issue_date: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Due Date</label>
              <input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} className={inputCls} />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className={`${card} p-5 space-y-3`}>
          <h3 className="text-sm font-bold text-white">Line Items</h3>
          <div className="space-y-2">
            {items.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <input value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} placeholder="Description" className={`${inputCls} flex-1`} />
                <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', Number(e.target.value))} placeholder="Qty" className={`${inputCls} w-16 text-center`} />
                <input type="number" min="0" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', Number(e.target.value))} placeholder="Price" className={`${inputCls} w-24 text-right`} />
                <span className="text-xs font-semibold text-slate-300 w-20 text-right flex-shrink-0 font-mono">
                  {fmt(Number(item.quantity || 0) * Number(item.unit_price || 0))}
                </span>
                <button onClick={() => removeItem(i)} disabled={items.length === 1} className="p-2 text-slate-505 hover:text-red-400 bg-white/5 border border-white/10 rounded-lg transition disabled:opacity-30 flex-shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <button onClick={addItem} className="flex items-center gap-2 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition mt-2">
            <Plus className="w-4.5 h-4.5" /> Add Line Item
          </button>
        </div>

        {/* Totals config */}
        <div className={`${card} p-5 space-y-4`}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Tax Rate (%)</label>
              <input type="number" min="0" max="100" value={form.tax_rate} onChange={e => setForm({ ...form, tax_rate: Number(e.target.value) })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Discount ($)</label>
              <input type="number" min="0" value={form.discount_amount} onChange={e => setForm({ ...form, discount_amount: Number(e.target.value) })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Notes / Payment Terms</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Payment instructions, terms, or notes..." className={`${inputCls} resize-none`} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button onClick={onCancel} className="px-5 py-2.5 bg-white/5 border border-white/10 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition">
            Cancel
          </button>
          <button onClick={() => save('DRAFT')} disabled={saving} className="flex items-center gap-1.5 px-5 py-2.5 bg-white/8 hover:bg-white/12 border border-white/10 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Save Draft
          </button>
          <button onClick={() => save('SENT')} disabled={saving} className="flex items-center gap-1.5 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl text-xs font-bold transition shadow-lg shadow-cyan-500/25">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />} Save & Send
          </button>
        </div>
      </div>

      {/* Preview */}
      <div className="xl:col-span-2">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 px-1">Live Preview</div>
        <InvoicePreview inv={form} items={items} profile={profile} />
      </div>
    </div>
  );
};

export default function AdminInvoices() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [invoices, setInvoices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBuilder, setShowBuilder] = useState(!!searchParams.get('project') || !!searchParams.get('edit'));
  const [editId, setEditId] = useState(searchParams.get('edit') || null);
  const [projectId, setProjectId] = useState(searchParams.get('project') || null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const { addToast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [invRes, projRes, profRes] = await Promise.all([
        api.get('/invoices?limit=100&sortBy=created_at&sortOrder=DESC'),
        api.get('/client-projects?limit=100'),
        api.get('/profile').catch(() => ({ data: null })),
      ]);
      setInvoices(unwrapList(invRes));
      setProjects(unwrapList(projRes));
      setProfile(unwrapData(profRes));
    } catch { addToast('Failed to load invoices.', 'error'); }
    finally { setLoading(false); }
  }, [addToast]);

  useEffect(() => { load(); }, [load]);

  const handleSaved = () => {
    setShowBuilder(false); setEditId(null); setProjectId(null);
    setSearchParams({});
    load();
  };

  const markPaid = async (id) => {
    try {
      await api.patch(`/invoices/${id}`, { status: 'PAID' });
      setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status: 'PAID' } : inv));
      addToast('Invoice marked as paid.', 'success');
    } catch { addToast('Failed.', 'error'); }
  };

  const filtered = statusFilter === 'ALL' ? invoices : invoices.filter(i => i.status === statusFilter);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            {showBuilder ? (editId ? 'Edit Invoice' : 'Create Invoice') : 'Invoice Manager'}
          </h1>
          {!showBuilder && <p className="text-slate-500 text-xs mt-0.5">{invoices.length} invoices total</p>}
        </div>
        {!showBuilder && (
          <button onClick={() => { setShowBuilder(true); setEditId(null); setProjectId(null); }}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-4 py-2 rounded-xl text-xs transition">
            <Plus className="w-3.5 h-3.5" /> Create Invoice
          </button>
        )}
      </div>

      {showBuilder ? (
        <InvoiceBuilder
          projectId={projectId} invoiceId={editId}
          clients={clients} projects={projects} profile={profile}
          onSaved={handleSaved}
          onCancel={() => { setShowBuilder(false); setEditId(null); setProjectId(null); setSearchParams({}); }}
        />
      ) : (
        <>
          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            {['ALL', 'DRAFT', 'SENT', 'PAID', 'OVERDUE', 'CANCELLED'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all ${statusFilter === s ? 'bg-cyan-505/15 border-cyan-500/25 text-cyan-400' : 'bg-white/3 border-white/8 text-slate-505 hover:bg-white/5 hover:text-slate-350'}`}>
                {s}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-cyan-400 animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className={`${card} p-16 text-center`}>
              <FileText className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <div className="text-slate-500 text-sm">No invoices found</div>
            </div>
          ) : (
            <div className={`${card} overflow-hidden`}>
              <div className="overflow-x-auto scrollbar-none">
                <table className="w-full">
                  <thead className="border-b border-white/8" style={{ background: 'rgba(6,10,18,0.8)' }}>
                    <tr>{['Invoice #', 'Project / Client', 'Amount', 'Due Date', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-600 uppercase tracking-widest">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filtered.map(inv => (
                      <tr key={inv.id} className="hover:bg-white/3 transition group">
                        <td className="py-4 px-4 font-mono text-xs font-semibold text-slate-200">#{inv.invoice_number}</td>
                        <td className="py-4 px-4">
                          <div className="text-xs font-bold text-slate-300">{inv.client_project?.project_title || '—'}</div>
                          <div className="text-[10px] text-slate-500">{inv.client_project?.client?.full_name}</div>
                        </td>
                        <td className="py-4 px-4 text-xs font-bold text-emerald-400">{fmt(inv.total_amount)}</td>
                        <td className="py-4 px-4 text-[10px] text-slate-500">{inv.due_date ? new Date(inv.due_date).toLocaleDateString() : '—'}</td>
                        <td className="py-4 px-4">
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${STATUS_COLORS[inv.status] || 'bg-white/5 text-slate-505 border-white/10'}`}>{inv.status}</span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition">
                            <button onClick={() => { setEditId(inv.id); setShowBuilder(true); }} className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300">Edit</button>
                            {inv.status !== 'PAID' && (
                              <button onClick={() => markPaid(inv.id)} className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
                                <Check className="w-3 h-3" /> Mark Paid
                              </button>
                            )}
                            <a href={`/invoices/view/${inv.share_token}`} target="_blank" rel="noreferrer" className="text-[10px] font-bold text-slate-400 hover:text-white flex items-center gap-1">
                              <Eye className="w-3 h-3" /> View
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
