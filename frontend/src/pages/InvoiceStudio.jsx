import React, { useEffect, useState } from 'react';
import { createInvoice, getInvoices, updateInvoiceStatus } from '../api';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Receipt, 
  ArrowRight, 
  ShieldCheck, 
  MoreHorizontal,
  CheckCircle,
  Clock,
  Send
} from 'lucide-react';

const initialForm = {
  client_name: '',
  client_email: '',
  issue_date: new Date().toISOString().slice(0, 10),
  due_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  subtotal: 25000,
  gst_percent: 18,
  notes: '',
};

const currency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

export default function InvoiceStudio() {
  const [form, setForm] = useState(initialForm);
  const [invoices, setInvoices] = useState([]);
  const [created, setCreated] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const items = await getInvoices();
      setInvoices(items);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await createInvoice({
        ...form,
        subtotal: Number(form.subtotal),
        gst_percent: Number(form.gst_percent),
      });
      setCreated(response);
      setForm(initialForm);
      setError('');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = async (invoiceId, status) => {
    try {
      await updateInvoiceStatus(invoiceId, status);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1200px] mx-auto space-y-12 pb-20"
    >
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-[32px] font-bold tracking-tight text-[var(--text-primary)]">Invoices</h1>
          <p className="text-[15px] text-[var(--text-secondary)] mt-1">Verifiable billing and automated collections tracking.</p>
        </div>
        <div className="apple-card px-4 py-2 flex items-center gap-2">
            <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase">Active Drafts</span>
            <span className="text-[13px] font-bold">0</span>
        </div>
      </header>

      <div className="grid gap-12 lg:grid-cols-[1fr,1.2fr]">
        {/* Form Panel */}
        <div className="space-y-8">
           <form onSubmit={submit} className="apple-card p-10 space-y-8">
              <div className="grid grid-cols-2 gap-6">
                {[
                  ['client_name', 'Client Name', 'text'],
                  ['client_email', 'Client Email', 'email'],
                  ['issue_date', 'Issue Date', 'date'],
                  ['due_date', 'Due Date', 'date'],
                  ['subtotal', 'Subtotal (INR)', 'number'],
                  ['gst_percent', 'GST (%)', 'number'],
                ].map(([key, label, type]) => (
                  <div key={key} className="space-y-2">
                    <label className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight">{label}</label>
                    <input
                      type={type}
                      value={form[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg px-4 py-3 text-[14px] focus:outline-none focus:border-[var(--text-primary)]"
                      required
                    />
                  </div>
                ))}
              </div>
              
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight">Public Notes</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg px-4 py-3 text-[14px] focus:outline-none focus:border-[var(--text-primary)] min-h-[100px]"
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="apple-button w-full h-12 text-[15px]"
              >
                {loading ? 'Anchoring...' : 'Generate Verifiable Invoice'}
              </button>

              {error && <div className="text-red-500 text-[12px] font-medium text-center">{error}</div>}
           </form>

           {created && (
             <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className="apple-card p-8 border-l-4 border-green-500"
             >
               <div className="flex items-center gap-3 mb-4">
                 <ShieldCheck className="text-green-500 w-5 h-5" />
                 <h4 className="font-bold">Proof Record Secured</h4>
               </div>
               <div className="space-y-2">
                 <p className="text-[13px] text-[var(--text-secondary)]">Ref: {created.invoice_number}</p>
                 <code className="text-[10px] block bg-[var(--bg-secondary)] p-3 rounded-lg border border-[var(--border-primary)] break-all font-mono">
                   {created.hash}
                 </code>
               </div>
             </motion.div>
           )}
        </div>

        {/* List Panel */}
        <div className="space-y-8">
           <h3 className="text-[20px] font-bold flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            Ledger View
          </h3>
          <div className="space-y-4">
            {invoices.map((invoice, idx) => (
              <motion.div 
                key={invoice.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="apple-card p-8 group"
              >
                <div className="flex justify-between items-start mb-6">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-center border border-[var(--border-primary)]">
                         <Receipt className="w-5 h-5 text-[var(--text-secondary)]" />
                      </div>
                      <div>
                         <h4 className="text-[16px] font-bold group-hover:underline">{invoice.invoice_number}</h4>
                         <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight">
                            {invoice.client_name} • Due {invoice.due_date}
                         </p>
                      </div>
                   </div>
                   <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tight ${invoice.status === 'paid' ? 'bg-green-500/10 text-green-500' : 'bg-[var(--accent-secondary)] text-[var(--text-secondary)]'}`}>
                        {invoice.status}
                      </span>
                   </div>
                </div>

                <div className="flex justify-between items-end">
                   <div>
                      <p className="text-[20px] font-bold">{currency(invoice.total_amount)}</p>
                      <p className="text-[10px] text-[var(--text-secondary)] font-mono mt-1">HASH: {invoice.hash.slice(0, 32)}...</p>
                   </div>
                   <div className="flex gap-2">
                      {['sent', 'paid'].map((s) => (
                        <button 
                          key={s}
                          onClick={() => changeStatus(invoice.id, s)}
                          className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border border-[var(--border-primary)] transition-all ${invoice.status === s ? 'hidden' : 'hover:bg-[var(--text-primary)] hover:text-[var(--bg-primary)]'}`}
                        >
                          Mark {s}
                        </button>
                      ))}
                   </div>
                </div>
              </motion.div>
            ))}
            {!invoices.length && (
              <div className="p-20 text-center border-2 border-dashed border-[var(--border-primary)] rounded-3xl text-[var(--text-secondary)] font-medium">
                No invoices found in ledger.
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
