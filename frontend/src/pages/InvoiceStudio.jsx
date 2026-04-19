import React, { useEffect, useState } from 'react';
import { createInvoice, getInvoices, updateInvoiceStatus, getProfile, BASE_URL } from '../api';
import { buildInvoiceEmailDraft, openMailApp } from '../emailDrafts';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Receipt, ShieldCheck, Plus, Check, Download, Mail,
  AlertCircle, Clock, Save, Trash2, Eye, FileText
} from 'lucide-react';

const currency = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

const initialForm = {
  client_name: '',
  client_email: '',
  sender_address: '', // Will be derived from profile
  recipient_address: '',
  issue_date: new Date().toISOString().slice(0, 10),
  due_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  items: [
    { description: 'Consulting Services', quantity: 1, unit_price: 0 }
  ],
  gst_percent: 18,
  notes: '',
};

/* ─── Components ───────────────────────────────────── */

const SectionTitle = ({ children }) => (
  <h4 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 16 }}>
    {children}
  </h4>
);

const FormLabel = ({ children }) => (
  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', marginBottom: 6 }}>
    {children}
  </label>
);

export default function InvoiceStudio() {
  const [form, setForm] = useState(initialForm);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [emailOpened, setEmailOpened] = useState({});
  const [signature, setSignature] = useState(null);
  const [view, setView] = useState('create');
  const [profile, setProfile] = useState(null);

  const load = async () => {
    try {
      const [history, userProfile] = await Promise.all([getInvoices(), getProfile()]);
      setInvoices(history);
      setProfile(userProfile);
      
      // Dynamic Sender construction
      const senderText = `${userProfile.name}\n${userProfile.address || ''}\nPhone: ${userProfile.phone_number || ''}\nGSTIN: ${userProfile.gst_number || 'N/A'}`;
      
      setForm(prev => ({ 
        ...prev, 
        sender_address: senderText,
        gst_percent: userProfile.gst_registered ? 18 : 0
      }));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { load(); }, []);

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { description: '', quantity: 1, unit_price: 0 }] });
  };

  const removeItem = (idx) => {
    if (form.items.length === 1) return;
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });
  };

  const updateItem = (idx, field, value) => {
    const newItems = [...form.items];
    newItems[idx][field] = field === 'description' ? value : Number(value);
    setForm({ ...form, items: newItems });
  };

  const handleEmailInvoice = async (invoice) => {
    if (!invoice.client_email) return alert('This invoice has no client email address.');
    handleDownload(invoice.invoice_number);
    openMailApp(buildInvoiceEmailDraft(invoice, profile));
    setEmailOpened(prev => ({ ...prev, [invoice.id]: true }));
  };

  const handleDownload = (invoiceNumber) => {
    const downloadUrl = `${BASE_URL}/generated/${invoiceNumber}.pdf`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', `${invoiceNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const subtotal = form.items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0);
  const gst = subtotal * (form.gst_percent / 100);
  const total = subtotal + gst;

  const onSignatureChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setSignature(reader.result);
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await createInvoice({
        ...form,
        subtotal,
        signature_base64: signature,
      });
      handleDownload(res.invoice_number);
      setForm(prev => ({...initialForm, sender_address: prev.sender_address, gst_percent: prev.gst_percent}));
      setSignature(null);
      await load();
      setView('history');
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto', padding: '40px 48px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: '#000', letterSpacing: '-0.05em' }}>Invoice Studio</h1>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)' }}>Itemized billing with verifiable trust proofs.</p>
        </div>
        <div style={{ display: 'flex', backgroundColor: 'var(--bg-tertiary)', padding: 5, borderRadius: 14 }}>
          {['create', 'history'].map(v => (
            <button key={v} onClick={() => setView(v)} style={{ 
              padding: '10px 24px', borderRadius: 10, fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer',
              textTransform: 'capitalize',
              backgroundColor: view === v ? '#FFF' : 'transparent',
              color: view === v ? '#000' : 'var(--text-muted)',
              boxShadow: view === v ? '0 4px 12px rgba(0,0,0,0.06)' : 'none'
            }}>{v === 'history' ? `Ledger (${invoices.length})` : 'Create'}</button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {view === 'create' ? (
          <motion.div key="create" initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 48, alignItems: 'start' }}
          >
            {/* Input Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              
              <div className="card" style={{ padding: 32 }}>
                <SectionTitle>Billed To (Client)</SectionTitle>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div className="space-y-2">
                    <FormLabel>Client Name</FormLabel>
                    <input type="text" value={form.client_name} onChange={e => setForm({...form, client_name: e.target.value})} className="input-field" placeholder="Acme Corp" />
                  </div>
                  <div className="space-y-2">
                    <FormLabel>Email Address</FormLabel>
                    <input type="email" value={form.client_email} onChange={e => setForm({...form, client_email: e.target.value})} className="input-field" placeholder="billing@acme.com" />
                  </div>
                </div>
                <div style={{ marginTop: 20 }}>
                  <FormLabel>Client Address (Optional)</FormLabel>
                  <textarea value={form.recipient_address} onChange={e => setForm({...form, recipient_address: e.target.value})} className="input-field" style={{ minHeight: 80 }} placeholder="Street, City, Zip" />
                </div>
              </div>

              <div className="card" style={{ padding: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <SectionTitle>Services Rendered</SectionTitle>
                  <button onClick={addItem} className="btn-ghost" style={{ fontWeight: 700 }}><Plus size={14}/> Add Service</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {form.items.map((item, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 100px 32px', gap: 12 }}>
                      <input type="text" value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} className="input-field" placeholder="Description" />
                      <input type="number" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', e.target.value)} className="input-field" placeholder="Rate" />
                      <input type="number" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} className="input-field" placeholder="Hours" />
                      <button onClick={() => removeItem(i)} className="btn-ghost" style={{ color: 'var(--red)', opacity: form.items.length > 1 ? 1 : 0.3 }} disabled={form.items.length === 1}><Trash2 size={14}/></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: 32 }}>
                <SectionTitle>Execution & Terms</SectionTitle>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
                  <div className="space-y-2">
                    <FormLabel>Issue Date</FormLabel>
                    <input type="date" value={form.issue_date} onChange={e => setForm({...form, issue_date: e.target.value})} className="input-field" />
                  </div>
                  <div className="space-y-2">
                    <FormLabel>Due Date</FormLabel>
                    <input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} className="input-field" />
                  </div>
                </div>
                <button onClick={submit} disabled={loading || !form.client_name} className="btn-primary" style={{ width: '100%', height: 56, fontSize: 16, fontWeight: 800 }}>
                   {loading ? 'Anchoring Truth...' : `Generate Verified Invoice (${currency(total)})`}
                </button>
              </div>

            </div>

            {/* Blueprint Preview */}
            <div style={{ position: 'sticky', top: 40 }}>
              <p style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)', marginBottom: 16, textAlign: 'center' }}>Official Blueprint Preview</p>
              <div 
                style={{ 
                  backgroundColor: '#FAF7F0', borderRadius: 24, padding: '48px 40px', minHeight: 700, 
                  boxShadow: '0 30px 100px rgba(0,0,0,0.1)', border: '1px solid var(--border-subtle)',
                  display: 'flex', flexDirection: 'column'
                }}
              >
                 {/* Header */}
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40 }}>
                    <h2 style={{ fontSize: 60, fontWeight: 900, color: '#000', margin: 0, letterSpacing: '-0.06em' }}>Invoice</h2>
                    <div style={{ textAlign: 'right' }}>
                       <p style={{ fontSize: 12, fontWeight: 600 }}>{new Date().toLocaleDateString('en-GB')}</p>
                       <p style={{ fontSize: 12, fontWeight: 800 }}>No. #AUTO-GEN</p>
                    </div>
                 </div>

                 <div style={{ borderTop: '0.5px solid #000', paddingTop: 24, marginBottom: 80 }}>
                    <p style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', marginBottom: 12 }}>Billed To:</p>
                    <p style={{ fontSize: 14, fontWeight: 600 }}>{form.client_name || 'Client Name'}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, whiteSpace: 'pre-wrap' }}>{form.recipient_address}</p>
                 </div>

                 {/* Table */}
                 <div style={{ flex: 1 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', paddingBottom: 10, borderBottom: '1.5px solid #000' }}>
                       <span style={{ fontSize: 11, fontWeight: 900 }}>Description</span>
                       <span style={{ fontSize: 11, fontWeight: 900, textAlign: 'right' }}>Rate</span>
                       <span style={{ fontSize: 11, fontWeight: 900, textAlign: 'right' }}>Hours</span>
                       <span style={{ fontSize: 11, fontWeight: 900, textAlign: 'right' }}>Amount</span>
                    </div>
                    {form.items.map((it, i) => (
                      <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', padding: '16px 0', borderBottom: '0.5px solid rgba(0,0,0,0.1)' }}>
                         <span style={{ fontSize: 13, fontWeight: 600 }}>{it.description || 'Service name...'}</span>
                         <span style={{ fontSize: 12, textAlign: 'right' }}>{currency(it.unit_price)}/hr</span>
                         <span style={{ fontSize: 12, textAlign: 'right' }}>{it.quantity}</span>
                         <span style={{ fontSize: 13, fontWeight: 700, textAlign: 'right' }}>{currency(it.quantity * it.unit_price)}</span>
                      </div>
                    ))}
                 </div>

                 {/* Summary */}
                 <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                    <div style={{ width: 140, display: 'flex', justifyContent: 'space-between' }}>
                       <span style={{ fontSize: 12, fontWeight: 800 }}>Subtotal</span>
                       <span style={{ fontSize: 12 }}>{currency(subtotal)}</span>
                    </div>
                    <div style={{ width: 140, display: 'flex', justifyContent: 'space-between' }}>
                       <span style={{ fontSize: 12, fontWeight: 800 }}>Tax ({form.gst_percent}%)</span>
                       <span style={{ fontSize: 12 }}>{currency(gst)}</span>
                    </div>
                    <div style={{ borderTop: '1px solid #000', width: 180, paddingTop: 12, marginTop: 12, display: 'flex', justifyContent: 'space-between' }}>
                       <span style={{ fontSize: 14, fontWeight: 900 }}>Total</span>
                       <span style={{ fontSize: 16, fontWeight: 900 }}>{currency(total)}</span>
                    </div>
                 </div>

                 {/* Footer */}
                 <div style={{ marginTop: 80, borderTop: '0.5px solid #000', paddingTop: 32, display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                    <div>
                        <p style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', marginBottom: 12 }}>Payment Information</p>
                        <p style={{ fontSize: 12, fontWeight: 600 }}>{profile?.bank_name || 'Loading bank...'}</p>
                        <p style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 4 }}>A/C: {profile?.bank_account_number || 'N/A'}</p>
                        <p style={{ fontSize: 10, color: 'var(--text-secondary)' }}>IFSC: {profile?.bank_ifsc || 'N/A'}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: 12, fontWeight: 800 }}>{profile?.name || 'Your Identity'}</p>
                        <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4, whiteSpace: 'pre-wrap' }}>{profile?.address}</p>
                        <p style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 4 }}>{profile?.phone_number}</p>
                        <p style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{profile?.email}</p>
                        {profile?.gst_number && <p style={{ fontSize: 11, fontWeight: 800, marginTop: 8 }}>GSTIN: {profile.gst_number}</p>}
                    </div>
                 </div>
              </div>
            </div>

          </motion.div>
        ) : (
          <motion.div key="history" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
             style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 24 }}
          >
            {invoices.map(invoice => (
              <div key={invoice.id} className="card" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
                 <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                       <Receipt size={22} />
                    </div>
                    <div style={{ textAlign: 'right' }}>
                       <p style={{ fontSize: 12, fontWeight: 800 }}>#{invoice.invoice_number}</p>
                       <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{invoice.created_at.slice(0,10)}</p>
                    </div>
                 </div>
                 <div>
                    <h3 style={{ fontSize: 18, fontWeight: 900, marginBottom: 4 }}>{invoice.client_name}</h3>
                    <p style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.04em' }}>{currency(invoice.total_amount)}</p>
                 </div>
                 <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => handleDownload(invoice.invoice_number)} className="btn-secondary" style={{ flex: 1, height: 40, border: '1px solid var(--border-primary)', backgroundColor: '#FFF', fontSize: 13 }}>
                        <Download size={13} /> Download
                      </button>
                      <button
                        onClick={() => handleEmailInvoice(invoice)}
                        disabled={!invoice.client_email}
                        className={emailOpened[invoice.id] ? 'btn-secondary' : 'btn-primary'}
                        style={{ flex: 1, height: 40, fontSize: 13, opacity: !invoice.client_email ? 0.4 : 1 }}
                        title={!invoice.client_email ? 'No client email on record' : ''}
                      >
                        <Mail size={13} />
                        {emailOpened[invoice.id] ? '✓ Email App Opened' : 'Email Invoice'}
                      </button>
                    </div>
                    {invoice.status !== 'paid' && (
                       <button onClick={() => updateInvoiceStatus(invoice.id, 'paid').then(load)} className="btn-primary" style={{ width: '100%', height: 40, fontSize: 13 }}>Mark Paid</button>
                    )}
                 </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
