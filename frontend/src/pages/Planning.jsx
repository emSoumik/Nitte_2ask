import React, { useEffect, useState } from 'react';
import { getPlanning, getInvoices } from '../api';
import { motion } from 'framer-motion';
import {
  Calendar, Clock, AlertTriangle, CheckCircle2,
  TrendingUp, Mail, ChevronRight, Bell, Info
} from 'lucide-react';

const currency = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

function daysUntil(dateStr) {
  const now = new Date(); now.setHours(0,0,0,0);
  const due = new Date(dateStr);
  return Math.round((due - now) / 86400000);
}

function buildReminderBody(invoice) {
  const days = Math.abs(daysUntil(invoice.due_date));
  const isOverdue = daysUntil(invoice.due_date) < 0;
  return `Dear ${invoice.client_name},

${isOverdue
  ? `This is a friendly reminder that invoice ${invoice.invoice_number} for ${currency(invoice.total_amount)} was due ${days} day(s) ago.`
  : `This is a reminder that invoice ${invoice.invoice_number} for ${currency(invoice.total_amount)} is due in ${days} day(s).`
}

Kindly arrange payment at your earliest convenience.

Invoice Details:
- Invoice #: ${invoice.invoice_number}
- Amount: ${currency(invoice.total_amount)}
- Due Date: ${invoice.due_date}

Thank you for your continued partnership.

Best regards`;
}

export default function Planning() {
  const [data, setData] = useState(null);
  const [clientInvoices, setClientInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reminderSent, setReminderSent] = useState({});

  useEffect(() => {
    Promise.all([getPlanning(), getInvoices()])
      .then(([planningData, invoiceData]) => {
        setData(planningData);
        const today = new Date(); today.setHours(0,0,0,0);
        const relevant = invoiceData
          .filter(inv => inv.status !== 'paid')
          .sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
        setClientInvoices(relevant);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSendReminder = (invoice) => {
    const subject = encodeURIComponent(`Payment Reminder: ${invoice.invoice_number}`);
    const body = encodeURIComponent(buildReminderBody(invoice));
    const email = invoice.client_email || '';
    window.open(`mailto:${email}?subject=${subject}&body=${body}`, '_blank');
    setReminderSent(prev => ({ ...prev, [invoice.id]: true }));
  };

  if (loading) return (
    <div style={{ height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Loading planning data...</p>
    </div>
  );

  const deadlines = data?.deadlines || [];
  const overdueInvoices = clientInvoices.filter(inv => daysUntil(inv.due_date) < 0);
  const upcomingInvoices = clientInvoices.filter(inv => daysUntil(inv.due_date) >= 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 80 }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 28, letterSpacing: '-0.01em' }}>Planning</h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
            GST compliance roadmap and client payment reminders
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="badge badge-gray">FY {new Date().getMonth() >= 3 ? `${new Date().getFullYear()}-${(new Date().getFullYear() + 1).toString().slice(2)}` : `${new Date().getFullYear()-1}-${new Date().getFullYear().toString().slice(2)}`}</span>
          {data?.is_gst_registered && <span className="badge badge-green">GST Registered</span>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24 }}>
        {/* ── LEFT: Compliance Feed ───────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
            Compliance Timeline
          </h3>

          {deadlines.length === 0 ? (
            <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
              No upcoming compliance deadlines found.
            </div>
          ) : (
            <div style={{ position: 'relative', paddingLeft: 28 }}>
              {/* Vertical line */}
              <div style={{ position: 'absolute', left: 7, top: 8, bottom: 8, width: 1, backgroundColor: 'var(--border-primary)' }} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {deadlines.map((deadline, i) => {
                  const days = daysUntil(deadline.date);
                  const isOverdue = days < 0;
                  const isUrgent = days >= 0 && days <= 14;
                  const dotColor = isOverdue ? '#ef4444' : isUrgent ? '#eab308' : 'var(--text-secondary)';

                  return (
                    <motion.div
                      key={deadline.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      style={{ position: 'relative' }}
                    >
                      {/* Dot */}
                      <div style={{
                        position: 'absolute', left: -28 + 3, top: 16,
                        width: 10, height: 10, borderRadius: '50%',
                        backgroundColor: dotColor, border: '2px solid var(--bg-primary)', zIndex: 1,
                      }} />

                      <div className="card" style={{ padding: 20 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                          <div>
                            <span className={`badge ${isOverdue ? 'badge-red' : isUrgent ? 'badge-yellow' : 'badge-gray'}`} style={{ marginBottom: 6 }}>
                              {deadline.type}
                            </span>
                            <h4 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 15 }}>{deadline.title}</h4>
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 16 }}>
                            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Est. liability</p>
                            <p style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 16 }}>{currency(deadline.est_liability)}</p>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Clock size={12} color="var(--text-muted)" />
                            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                              Due {new Date(deadline.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                          <span style={{
                            fontSize: 11, fontWeight: 700,
                            color: isOverdue ? '#ef4444' : isUrgent ? '#eab308' : 'var(--text-muted)',
                          }}>
                            {isOverdue ? `${Math.abs(days)}d overdue` : days === 0 ? 'Due today' : `${days}d left`}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Planning summary card */}
          {data?.planning_summary && (
            <div className="card" style={{ marginTop: 20, padding: 20, borderLeft: '3px solid var(--accent-primary)' }}>
              <div style={{ display: 'flex', gap: 10 }}>
                <Info size={14} color="var(--accent-primary)" style={{ flexShrink: 0, marginTop: 1 }} />
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {data.planning_summary}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT: Client Reminders ──────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
            Client Reminders
          </h3>

          {/* Overdue */}
          {overdueInvoices.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <AlertTriangle size={13} color="#ef4444" />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Overdue ({overdueInvoices.length})
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {overdueInvoices.map(inv => (
                  <ReminderCard
                    key={inv.id}
                    invoice={inv}
                    isOverdue
                    sent={reminderSent[inv.id]}
                    onSend={() => handleSendReminder(inv)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Upcoming */}
          {upcomingInvoices.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <Bell size={13} color="var(--text-secondary)" />
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Upcoming ({upcomingInvoices.length})
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {upcomingInvoices.map(inv => (
                  <ReminderCard
                    key={inv.id}
                    invoice={inv}
                    isOverdue={false}
                    sent={reminderSent[inv.id]}
                    onSend={() => handleSendReminder(inv)}
                  />
                ))}
              </div>
            </div>
          )}

          {clientInvoices.length === 0 && (
            <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
              No outstanding invoices to remind clients about.
            </div>
          )}

          {/* GST info card */}
          <div className="card" style={{ marginTop: 20, padding: 20 }}>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 12 }}>
              Tax Calendar Info
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Fiscal Year End</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>
                  {data?.fiscal_year_ends ? new Date(data.fiscal_year_ends).toLocaleDateString('en-IN') : `March 31, ${new Date().getMonth() >= 3 ? new Date().getFullYear() + 1 : new Date().getFullYear()}`}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>GST Status</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{data?.is_gst_registered ? 'Registered' : 'Not Registered'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>GSTR-3B Cycle</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>Monthly / 20th</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ReminderCard({ invoice, isOverdue, sent, onSend }) {
  const days = Math.abs(daysUntil(invoice.due_date));
  return (
    <div
      className="card"
      style={{
        padding: 16,
        borderLeft: `3px solid ${isOverdue ? '#ef4444' : sent ? 'var(--accent-primary)' : 'var(--border-focus)'}`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 600 }}>{invoice.client_name}</p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{invoice.invoice_number}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: 13, fontWeight: 700 }}>{currency(invoice.total_amount)}</p>
          <p style={{ fontSize: 11, color: isOverdue ? '#ef4444' : 'var(--text-secondary)' }}>
            {isOverdue ? `${days}d overdue` : `Due in ${days}d`}
          </p>
        </div>
      </div>
      <button
        onClick={onSend}
        className={sent ? 'btn-secondary' : 'btn-primary'}
        style={{ width: '100%', justifyContent: 'center', fontSize: 12, padding: '7px 12px', marginTop: 4 }}
      >
        <Mail size={12} />
        {sent ? '✓ Reminder Sent' : 'Send Reminder'}
      </button>
    </div>
  );
}
