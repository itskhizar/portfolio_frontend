import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Receipt, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  ExternalLink,
  Printer
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList } from '../../utils/apiHelpers';

export const ClientInvoices = () => {
  const { addToast } = useToast();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const res = await api.get('/invoices');
        setInvoices(unwrapList(res));
      } catch (err) {
        console.error('Failed to load client invoices:', err);
        addToast('Failed to retrieve billing records.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, [addToast]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading billing details...</p>
      </div>
    );
  }

  // Calculate totals
  const totalInvoiced = invoices.reduce((sum, inv) => sum + Number(inv.total_amount), 0);
  const paidTotal = invoices
    .filter(inv => inv.status === 'PAID')
    .reduce((sum, inv) => sum + Number(inv.total_amount), 0);
  const pendingTotal = invoices
    .filter(inv => inv.status !== 'PAID')
    .reduce((sum, inv) => sum + Number(inv.total_amount), 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Invoices & Billing</h1>
        <p className="text-sm text-slate-500 mt-1">Review active estimates, total balances, and retrieve printable receipts</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Total Invoiced */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Billed</p>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">${totalInvoiced.toFixed(2)}</h3>
            <p className="text-[10px] text-slate-400 mt-1">Cumulative project amount</p>
          </div>
        </div>

        {/* Card 2: Total Settled */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Paid</p>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">${paidTotal.toFixed(2)}</h3>
            <p className="text-[10px] text-emerald-600 mt-1">Payments approved & processed</p>
          </div>
        </div>

        {/* Card 3: Total Outstanding */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Outstanding Balance</p>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">${pendingTotal.toFixed(2)}</h3>
            <p className="text-[10px] text-amber-600 mt-1">Awaiting bank settlement</p>
          </div>
        </div>
      </div>

      {/* Invoices List */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Receipt className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="text-md font-bold text-slate-900">Invoicing Statements</h2>
            <p className="text-xs text-slate-400">Manage payment items and print options</p>
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="p-16 text-center">
            <Receipt className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-sm font-semibold text-slate-400">No invoices generated yet.</p>
            <p className="text-xs text-slate-400 mt-1">Your bill statements will appear here upon starting milestone phases.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4">Invoice #</th>
                  <th className="px-6 py-4">Due Date</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4">Total Price</th>
                  <th className="px-6 py-4 text-right">Invoice View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4.5 font-bold text-sm text-slate-700">
                      {inv.invoice_number}
                    </td>
                    <td className="px-6 py-4.5 text-xs text-slate-500">
                      {inv.due_date ? new Date(inv.due_date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' :
                        inv.status === 'DRAFT' ? 'bg-slate-100 text-slate-600' :
                        inv.status === 'SENT' ? 'bg-blue-100 text-blue-800 animate-pulse' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {inv.status === 'PAID' && <CheckCircle className="w-3 h-3" />}
                        {inv.status === 'SENT' && <Clock className="w-3 h-3" />}
                        {inv.status === 'OVERDUE' && <AlertTriangle className="w-3 h-3" />}
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4.5 font-extrabold text-sm text-slate-800">
                      ${Number(inv.total_amount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4.5 text-right">
                      {inv.share_token || inv.shareable_link_token ? (
                        <Link 
                          to={`/invoices/view/${inv.share_token || inv.shareable_link_token}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg font-bold text-xs transition"
                        >
                          View & Pay <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No link</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
