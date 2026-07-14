import React, { useState, useEffect, useRef } from 'react';
import { Mail, Edit2, Play, Save, Check, RefreshCw, AlertCircle, Info, ChevronRight, Send, CheckCircle2, Loader2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const card = 'bg-white/3 border border-white/8 rounded-2xl backdrop-blur-sm';
const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 focus:bg-white/8 transition-all';
const labelCls = 'block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5';

export default function AdminTemplates() {
  const { addToast } = useToast();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  
  // Editor form state
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [bodyHtml, setBodyHtml] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [variables, setVariables] = useState([]);
  
  // Testing details
  const [testEmail, setTestEmail] = useState('');
  const [sendingTest, setSendingTest] = useState(false);
  const [saving, setSaving] = useState(false);

  const textareaRef = useRef(null);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await api.get('/email-templates');
      // Normalize response — may be array directly or {data:[]}
      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
          ? res.data.data
          : [];
      setTemplates(list);
      if (list.length > 0) {
        selectTemplate(list[0]);
      } else {
        setSelectedTemplate(null);
      }
    } catch (err) {
      console.error('Failed to load email templates:', err);
      addToast('Failed to retrieve email templates.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const selectTemplate = (template) => {
    setSelectedTemplate(template);
    setName(template.name || '');
    setSubject(template.subject || '');
    setBodyHtml(template.body_html || '');
    setIsActive(template.is_active ?? true);
    setVariables(template.available_variables || []);
  };

  const handleInsertVariable = (variable) => {
    const token = `{{${variable}}}`;
    const textarea = textareaRef.current;
    if (!textarea) return;

    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const beforeText = bodyHtml.substring(0, startPos);
    const afterText = bodyHtml.substring(endPos, bodyHtml.length);

    const newText = beforeText + token + afterText;
    setBodyHtml(newText);

    // Reposition cursor after token
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = startPos + token.length;
    }, 0);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedTemplate) return;
    setSaving(true);
    try {
      const res = await api.patch(`/email-templates/${selectedTemplate.id}`, {
        name,
        subject,
        body_html: bodyHtml,
        is_active: isActive,
      });
      const updated = res.data?.data || res.data;
      addToast('Template saved successfully.', 'success');
      setTemplates((prev) =>
        prev.map((t) => (t.id === selectedTemplate.id ? updated : t))
      );
      setSelectedTemplate(updated);
    } catch (err) {
      console.error(err);
      addToast('Failed to update email template.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSendTest = async () => {
    if (!testEmail) {
      addToast('Please enter a test email address.', 'warning');
      return;
    }
    setSendingTest(true);
    try {
      await api.post(`/email-templates/${selectedTemplate.id}/test`, {
        email: testEmail,
      });
      addToast('Test email sent successfully!', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to send test email.', 'error');
    } finally {
      setSendingTest(false);
    }
  };

  // Helper to compile a live preview
  const getCompiledPreview = () => {
    let html = bodyHtml;
    // Simple placeholder compiler
    const sampleData = {
      clientName: 'John Doe',
      client_name: 'John Doe',
      projectTitle: 'Stripe Payment Gateway Integration',
      project_title: 'Stripe Payment Gateway Integration',
      invoiceNumber: 'INV-72810',
      invoice_number: 'INV-72810',
      amount: '$1,250.00',
      dueDate: 'June 15, 2026',
      due_date: 'June 15, 2026',
      resetLink: 'https://portfolio.dev/client/reset-password?token=sample_token',
      reset_link: 'https://portfolio.dev/client/reset-password?token=sample_token',
      invoiceLink: 'https://portfolio.dev/invoices/view/invoice_token',
      invoice_link: 'https://portfolio.dev/invoices/view/invoice_token',
      messageContent: 'I have finished setting up the database schemas and migrations. Let me know when you can review.',
      message_content: 'I have finished setting up the database schemas and migrations. Let me know when you can review.',
    };

    Object.keys(sampleData).forEach((key) => {
      const re = new RegExp(`{{${key}}}`, 'g');
      html = html.replace(re, sampleData[key]);
    });

    return html;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Title */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Mail className="w-5 h-5 text-cyan-400" />
          Email Template Manager
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          Customize notifications, invoices, updates, and chat message layouts.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        </div>
      ) : templates.length === 0 ? (
        <div className={`p-12 text-center ${card} flex flex-col items-center justify-center py-20 gap-4`}>
          <Mail className="w-10 h-10 text-slate-700" />
          <p className="text-slate-500 text-sm font-medium">No email templates found.</p>
          <p className="text-slate-600 text-xs max-w-xs">
            Templates are seeded automatically when the backend starts. Check that the email-templates module is running correctly.
          </p>
          <button onClick={fetchTemplates} className="flex items-center gap-2 text-xs text-cyan-400 hover:text-cyan-300 border border-cyan-500/20 hover:border-cyan-500/40 px-4 py-2 rounded-xl transition">
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Templates list - Sidebar */}
          <div className={`lg:col-span-1 ${card} p-4 space-y-2`}>
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-3">
              Templates
            </h2>
            <div className="space-y-1">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => selectTemplate(template)}
                  className={`w-full text-left px-3 py-3 rounded-xl flex items-center justify-between group transition-all text-xs font-semibold ${
                    selectedTemplate?.id === template.id
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                      : 'text-slate-500 hover:bg-white/5 border border-transparent hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Mail className={`w-3.5 h-3.5 flex-shrink-0 ${
                      selectedTemplate?.id === template.id ? 'text-cyan-400' : 'text-slate-600'
                    }`} />
                    <span className="truncate">{template.name}</span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-slate-600 opacity-0 group-hover:opacity-100 transition flex-shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Editor + Previews */}
          {selectedTemplate ? (
            <div className="lg:col-span-3 space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                
                {/* Form Editor */}
                <form onSubmit={handleSave} className={`xl:col-span-3 ${card} p-6 space-y-5`}>
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <h3 className="text-sm font-bold text-white">Edit Template</h3>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <div onClick={() => setIsActive(!isActive)} className={`w-10 h-5 rounded-full transition-all flex items-center px-0.5 ${isActive ? 'bg-cyan-500' : 'bg-white/10'}`}>
                        <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${isActive ? 'translate-x-5' : ''}`} />
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active</span>
                    </label>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className={labelCls}>Template Name</label>
                      <input type="text" value={name} onChange={e => setName(e.target.value)} required className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Subject Line</label>
                      <input type="text" value={subject} onChange={e => setSubject(e.target.value)} required placeholder="Enter email subject line" className={inputCls} />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">HTML Body Structure</label>
                        <span className="text-slate-600 text-[10px]">Supports {"{{variable}}"} injection</span>
                      </div>
                      <textarea
                        ref={textareaRef}
                        value={bodyHtml}
                        onChange={e => setBodyHtml(e.target.value)}
                        required rows={16}
                        placeholder="<html>..."
                        className={`${inputCls} resize-none font-mono text-xs leading-relaxed`}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit" disabled={saving}
                      className="flex items-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl text-sm font-bold transition shadow-sm disabled:opacity-60"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      {saving ? 'Saving...' : 'Save Template'}
                    </button>
                  </div>
                </form>

                {/* Tokens and Live Preview */}
                <div className="xl:col-span-2 space-y-6">
                  {/* Variable tokens */}
                  <div className={`${card} p-5 space-y-3`}>
                    <div className="flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-cyan-400" />
                      <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Available Tokens</h3>
                    </div>
                    <p className="text-[10px] text-slate-600 leading-relaxed">
                      Click a token to insert it at your cursor position in the editor.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {variables.map(variable => (
                        <button
                          key={variable} type="button"
                          onClick={() => handleInsertVariable(variable)}
                          className="px-2.5 py-1 text-[10px] font-mono font-bold bg-cyan-500/5 hover:bg-cyan-500/15 text-cyan-400 border border-cyan-500/15 hover:border-cyan-500/30 rounded-lg transition"
                        >
                          {`{{${variable}}}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* HTML Live Simulator */}
                  <div className={`${card} overflow-hidden flex flex-col h-[380px]`}>
                    <div className="border-b border-white/8 px-4 py-3 flex items-center justify-between" style={{ background: 'rgba(6,10,18,0.8)' }}>
                      <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                        <Play className="w-3.5 h-3.5 text-slate-600 fill-slate-600" /> Live Preview Simulator
                      </h3>
                      <span className="text-[9px] font-bold text-slate-600 bg-white/5 border border-white/8 px-2 py-0.5 rounded">Mock Data</span>
                    </div>
                    <div className="flex-1 overflow-y-auto scrollbar-none p-4 bg-white/2">
                      {bodyHtml ? (
                        <div
                          className="bg-white rounded-xl border border-white/10 p-4 min-h-full text-xs overflow-x-auto text-black"
                          dangerouslySetInnerHTML={{ __html: getCompiledPreview() }}
                        />
                      ) : (
                        <div className="h-full flex items-center justify-center text-slate-600 text-xs italic">
                          Preview is blank. Add HTML structure.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Send Test Email Drawer */}
                  <div className={`${card} p-4 space-y-3`}>
                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Send Test Email</h3>
                    <div className="flex items-center gap-2">
                      <input
                        type="email" value={testEmail} onChange={e => setTestEmail(e.target.value)}
                        placeholder="test@example.com"
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 transition"
                      />
                      <button
                        type="button" onClick={handleSendTest} disabled={sendingTest}
                        className="bg-white/8 hover:bg-white/12 border border-white/10 disabled:opacity-60 text-slate-300 hover:text-white rounded-xl px-3.5 py-2 text-xs font-bold flex items-center gap-1 transition"
                      >
                        {sendingTest ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        Send
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          ) : (
            <div className={`lg:col-span-3 ${card} p-12 text-center`}>
              <AlertCircle className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">Select a template to configure.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
