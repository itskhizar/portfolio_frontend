import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Printer, Download, CheckCircle, AlertCircle, Clock, Ban } from 'lucide-react';
import api from '../../services/api';

const StatusWatermark = ({ status }) => {
  const map = {
    PAID: { label: 'PAID', color: '#16A34A' },
    DRAFT: { label: 'DRAFT', color: '#94A3B8' },
    SENT: { label: 'SENT', color: '#1A56DB' },
    OVERDUE: { label: 'OVERDUE', color: '#DC2626' },
    CANCELLED: { label: 'CANCELLED', color: '#6B7280' },
  };
  const s = map[status] || map['DRAFT'];
  return (
    <div
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%) rotate(-30deg)',
        fontSize: '96px',
        fontWeight: 900,
        color: s.color,
        opacity: 0.05,
        pointerEvents: 'none',
        userSelect: 'none',
        whiteSpace: 'nowrap',
        letterSpacing: '0.15em',
        zIndex: 0,
      }}
    >
      {s.label}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const variants = {
    DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
    SENT: 'bg-blue-100 text-blue-700 border-blue-200',
    PAID: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    OVERDUE: 'bg-red-100 text-red-700 border-red-200',
    CANCELLED: 'bg-gray-100 text-gray-500 border-gray-200',
  };
  const icons = {
    DRAFT: <Clock className="w-3.5 h-3.5" />,
    SENT: <AlertCircle className="w-3.5 h-3.5" />,
    PAID: <CheckCircle className="w-3.5 h-3.5" />,
    OVERDUE: <Ban className="w-3.5 h-3.5" />,
    CANCELLED: <Ban className="w-3.5 h-3.5" />,
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${variants[status] || variants['DRAFT']}`}>
      {icons[status]}
      {status}
    </span>
  );
};

const fmt = (n) => `$${Number(n || 0).toFixed(2)}`;
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—';

export default function InvoiceView() {
  const { token } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [invRes, profRes] = await Promise.all([
          api.get(`/invoices/view/${token}`),
          api.get('/profile').catch(() => ({ data: null })),
        ]);
        setInvoice(invRes.data);
        setProfile(profRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Invoice not found or link has expired.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const handlePrint = () => window.print();

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 font-medium">Loading invoice...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Ban className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Invoice Not Found</h2>
        <p className="text-slate-500">{error}</p>
      </div>
    </div>
  );

  if (!invoice) return null;

  const items = invoice.line_items || [];
  const subtotal = items.reduce((s, i) => s + (Number(i.quantity) * Number(i.unit_price)), 0);
  const discount = Number(invoice.discount_amount || 0);
  const taxRate = Number(invoice.tax_rate || 0);
  const taxAmount = (subtotal - discount) * (taxRate / 100);
  const grandTotal = subtotal - discount + taxAmount;

  return (
    <>
      {/* Action Bar - Hidden on print */}
      <div className="print:hidden fixed top-0 left-0 right-0 z-50 bg-slate-900 text-white px-6 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">K</div>
          <span className="font-semibold">Invoice #{invoice.invoice_number}</span>
          <StatusBadge status={invoice.status} />
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* Invoice Paper */}
      <div className="print:pt-0 pt-16 min-h-screen bg-slate-100 flex items-start justify-center p-6 print:p-0 print:bg-white">
        <div
          id="invoice-paper"
          className="relative bg-white w-full max-w-4xl shadow-xl print:shadow-none rounded-2xl print:rounded-none overflow-hidden"
          style={{ minHeight: '1100px' }}
        >
          <StatusWatermark status={invoice.status} />

          {/* Header */}
          <div className="relative z-10 bg-gradient-to-r from-slate-900 to-slate-700 text-white p-10">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center font-black text-xl">K</div>
                  <div>
                    <div className="font-bold text-xl">{profile?.full_name || 'Khizar'}</div>
                    <div className="text-slate-300 text-sm">{profile?.title || 'Full-Stack Software Engineer'}</div>
                  </div>
                </div>
                <div className="text-slate-300 text-sm space-y-1">
                  {profile?.email && <div>✉ {profile.email}</div>}
                  {profile?.location && <div>📍 {profile.location}</div>}
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl font-black tracking-tight mb-2">INVOICE</div>
                <div className="text-blue-300 font-mono text-lg font-semibold">#{invoice.invoice_number}</div>
                <div className="mt-3 space-y-1 text-sm text-slate-300">
                  <div>Issued: <span className="text-white">{fmtDate(invoice.issue_date)}</span></div>
                  <div>Due: <span className="text-white font-semibold">{fmtDate(invoice.due_date)}</span></div>
                </div>
                <div className="mt-3">
                  <StatusBadge status={invoice.status} />
                </div>
              </div>
            </div>
          </div>

          {/* Bill To + Project */}
          <div className="relative z-10 grid grid-cols-2 gap-6 px-10 py-8 border-b border-slate-100">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Bill To</div>
              <div className="font-bold text-slate-800 text-lg">
                {invoice.client_project?.client?.full_name || invoice.client?.full_name || 'Client'}
              </div>
              <div className="text-slate-500 text-sm mt-1">
                {invoice.client_project?.client?.email || invoice.client?.email}
              </div>
              {invoice.client_project?.client?.company_name && (
                <div className="text-slate-500 text-sm">{invoice.client_project.client.company_name}</div>
              )}
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Project</div>
              <div className="font-bold text-slate-800 text-lg">
                {invoice.client_project?.project_title || 'Project'}
              </div>
              <div className="text-slate-500 text-sm mt-1">
                Ref: {invoice.client_project?.id?.slice(0, 8)?.toUpperCase() || 'N/A'}
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="relative z-10 px-10 py-8">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 rounded-lg">
                  <th className="text-left py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest rounded-l-lg">Description</th>
                  <th className="text-center py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Qty</th>
                  <th className="text-right py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Unit Price</th>
                  <th className="text-right py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-widest rounded-r-lg">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-slate-400 italic">No line items</td>
                  </tr>
                ) : items.map((item, i) => (
                  <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="py-4 px-4">
                      <div className="font-medium text-slate-800">{item.description}</div>
                    </td>
                    <td className="py-4 px-4 text-center text-slate-600">{item.quantity}</td>
                    <td className="py-4 px-4 text-right text-slate-600">{fmt(item.unit_price)}</td>
                    <td className="py-4 px-4 text-right font-semibold text-slate-800">
                      {fmt(Number(item.quantity) * Number(item.unit_price))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end mt-6">
              <div className="w-80 space-y-2">
                <div className="flex justify-between text-sm text-slate-500 py-1">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-700">{fmt(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600 py-1">
                    <span>Discount</span>
                    <span className="font-medium">−{fmt(discount)}</span>
                  </div>
                )}
                {taxRate > 0 && (
                  <div className="flex justify-between text-sm text-slate-500 py-1">
                    <span>Tax ({taxRate}%)</span>
                    <span className="font-medium text-slate-700">{fmt(taxAmount)}</span>
                  </div>
                )}
                <div className="border-t-2 border-slate-800 pt-3 flex justify-between">
                  <span className="text-lg font-bold text-slate-800">Total Due</span>
                  <span className="text-2xl font-black text-slate-900">{fmt(grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Info */}
          {(profile?.payment_info || invoice.notes) && (
            <div className="relative z-10 grid grid-cols-2 gap-6 px-10 py-8 bg-slate-50 border-t border-slate-100">
              {profile?.payment_info && (
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Payment Methods</div>
                  <div className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{profile.payment_info}</div>
                </div>
              )}
              {invoice.notes && (
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Notes & Terms</div>
                  <div className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{invoice.notes}</div>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="relative z-10 px-10 py-6 border-t border-slate-100 flex items-center justify-between">
            <div className="text-sm text-slate-400">
              Thank you for your business. Payment is due by{' '}
              <span className="font-semibold text-slate-600">{fmtDate(invoice.due_date)}</span>.
            </div>
            <div className="text-xs text-slate-300 font-mono">Invoice #{invoice.invoice_number}</div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          body { margin: 0; }
          #invoice-paper { box-shadow: none; border-radius: 0; }
        }
      `}</style>
    </>
  );
}
