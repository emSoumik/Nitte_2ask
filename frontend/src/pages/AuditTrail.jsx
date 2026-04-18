import React, { useEffect, useState } from 'react';
import { getAuditEvents, getProofs } from '../api';
import { motion } from 'framer-motion';
import { ShieldCheck, Clock, Activity, Database, Copy, Check } from 'lucide-react';

function CopyHash({ hash }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <code style={{ fontSize: 10, fontFamily: 'monospace', color: 'var(--text-muted)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {hash}
      </code>
      <button
        onClick={() => { navigator.clipboard.writeText(hash); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
        className="btn-ghost"
        style={{ padding: '2px 6px', flexShrink: 0 }}
      >
        {copied ? <Check size={10} color="var(--accent-primary)" /> : <Copy size={10} />}
      </button>
    </div>
  );
}

const ACTION_ICON = {
  document_uploaded: '📄',
  invoice_created: '🧾',
  cfo_question_answered: '🤖',
  status_updated: '✏️',
  proof_anchored: '🔒',
};

export default function AuditTrail() {
  const [events, setEvents] = useState([]);
  const [proofs, setProofs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAuditEvents(), getProofs()])
      .then(([e, p]) => { setEvents(e); setProofs(p); })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Loading audit trail...</p>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 80 }}
    >
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 28, letterSpacing: '-0.01em' }}>Audit Trail</h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
          Complete traceability of every financial action · {events.length} events logged
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 24 }}>
        {/* ── Activity Log ──────────────────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Activity Log
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {events.map((event, idx) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="card"
                style={{ padding: 18 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                      backgroundColor: 'var(--bg-tertiary)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 16,
                    }}>
                      {ACTION_ICON[event.action] || '•'}
                    </div>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, textTransform: 'capitalize', marginBottom: 2 }}>
                        {event.action.replace(/_/g, ' ')}
                      </p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        {event.entity_type.toUpperCase()} · ID {event.entity_id}
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 16 }}>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {new Date(event.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>

                {/* Metadata */}
                {event.metadata_json && Object.keys(event.metadata_json).length > 0 && (
                  <div style={{
                    marginTop: 12, padding: '10px 14px',
                    backgroundColor: 'var(--bg-tertiary)',
                    borderRadius: 8, border: '1px solid var(--border-subtle)',
                  }}>
                    <p style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 8 }}>
                      Details
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {Object.entries(event.metadata_json).slice(0, 4).map(([k, v]) => (
                        <div key={k} style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{k.replace(/_/g, ' ')}</span>
                          <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {JSON.stringify(v).replace(/"/g, '')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
            {events.length === 0 && (
              <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
                No events logged yet. Start by uploading a document or creating an invoice.
              </div>
            )}
          </div>
        </div>

        {/* ── Proof Records ─────────────────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Trust Records
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {proofs.map((proof, idx) => (
              <motion.div
                key={proof.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="card"
                style={{ padding: 16 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                    PR-{proof.id}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'var(--accent-primary)' }} />
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase' }}>
                      {proof.verification_status}
                    </span>
                  </div>
                </div>

                <div style={{ marginBottom: 10, padding: '8px 10px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 8 }}>
                  <p style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>SHA-256</p>
                  <CopyHash hash={proof.document_hash} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {[
                    ['Type', proof.anchor_type],
                    ['Node', `#${proof.tx_id?.slice(-6) || 'N/A'}`],
                  ].map(([k, v]) => (
                    <div key={k} style={{ padding: '6px 10px', border: '1px solid var(--border-primary)', borderRadius: 6 }}>
                      <p style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 2 }}>{k}</p>
                      <p style={{ fontSize: 11, fontWeight: 600 }}>{v}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Trust Layer info */}
          <div className="card" style={{ marginTop: 16, padding: 20 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <ShieldCheck size={15} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Trust Layer</p>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  Every document and invoice is SHA-256 hashed at creation. Re-uploading any file detects if it has been modified since indexing.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
