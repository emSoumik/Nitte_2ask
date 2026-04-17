import React, { useEffect, useState } from 'react';
import { getAuditEvents, getProofs } from '../api';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  Clock, 
  Terminal,
  Activity,
  ArrowRight,
  Database
} from 'lucide-react';

export default function AuditTrail() {
  const [events, setEvents] = useState([]);
  const [proofs, setProofs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAuditEvents(), getProofs()])
      .then(([auditEvents, proofRecords]) => {
        setEvents(auditEvents);
        setProofs(proofRecords);
      })
      .catch((err) => console.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="h-[80vh] flex items-center justify-center">
      <div className="text-[14px] font-medium text-[var(--text-secondary)] animate-pulse">Retrieving vault history...</div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1200px] mx-auto space-y-12 pb-20"
    >
      <header>
        <h1 className="text-[32px] font-bold tracking-tight text-[var(--text-primary)]">Audit Trail</h1>
        <p className="text-[15px] text-[var(--text-secondary)] mt-1">Immutable cryptographic history of all financial state transitions.</p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[1.2fr,0.8fr]">
        {/* Event Timeline */}
        <div className="space-y-8">
          <h2 className="text-[18px] font-bold flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Governance Timeline
          </h2>

          <div className="space-y-6">
            {events.map((event, idx) => (
              <motion.div 
                key={event.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="apple-card p-8 group"
              >
                <div className="flex justify-between items-start mb-6">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-center border border-[var(--border-primary)]">
                         <Clock className="w-5 h-5 text-[var(--text-secondary)]" />
                      </div>
                      <div>
                         <h4 className="text-[16px] font-bold capitalize group-hover:underline">{event.action.replace('_', ' ')}</h4>
                         <p className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight">
                            {event.entity_type} • ID {event.entity_id}
                         </p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-[13px] font-semibold text-[var(--text-primary)]">{new Date(event.timestamp).toLocaleDateString()}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] uppercase font-bold">{new Date(event.timestamp).toLocaleTimeString()}</p>
                   </div>
                </div>

                <div className="bg-[var(--bg-secondary)] p-5 rounded-xl border border-[var(--border-primary)] overflow-x-auto">
                   <div className="flex items-center gap-2 mb-4 text-[var(--text-secondary)] opacity-50">
                      <Terminal className="w-3 h-3" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Metadata Packet</span>
                   </div>
                   <div className="grid grid-cols-2 gap-y-2 gap-x-8">
                      {Object.entries(event.metadata_json).map(([k, v]) => (
                        <div key={k} className="flex justify-between border-b border-[var(--border-primary)] pb-1">
                          <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase truncate mr-2">{k}</span>
                          <span className="text-[11px] font-mono text-[var(--text-primary)] truncate max-w-[150px]">{JSON.stringify(v)}</span>
                        </div>
                      ))}
                   </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Anchored Proofs */}
        <div className="space-y-8">
           <h2 className="text-[18px] font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            Ledger Proofs
          </h2>

          <div className="space-y-4">
            {proofs.map((proof, idx) => (
              <motion.div 
                key={proof.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="apple-card p-6"
              >
                <div className="flex justify-between items-center mb-6">
                   <span className="text-[10px] font-bold text-[var(--text-primary)] bg-[var(--accent-secondary)] px-2 py-0.5 rounded uppercase">PR-{proof.id}</span>
                   <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      <span className="text-[10px] font-bold text-green-500 uppercase">{proof.verification_status}</span>
                   </div>
                </div>

                <div className="space-y-4">
                   <div className="bg-[var(--bg-secondary)] p-4 rounded-lg border border-[var(--border-primary)]">
                       <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase block mb-1">SHA-256 Digest</span>
                       <code className="text-[10px] text-[var(--text-secondary)] break-all font-mono leading-relaxed">{proof.document_hash}</code>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 border border-[var(--border-primary)] rounded-lg">
                          <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase block mb-1">Path</span>
                          <p className="text-[11px] font-bold">{proof.anchor_type}</p>
                      </div>
                      <div className="p-3 border border-[var(--border-primary)] rounded-lg">
                          <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase block mb-1">Node</span>
                          <p className="text-[11px] font-bold font-mono">#{proof.tx_id.slice(-6)}</p>
                      </div>
                   </div>
                </div>

                <div className="mt-6 pt-6 border-t border-[var(--border-primary)]">
                    <button className="w-full flex justify-between items-center group text-[12px] font-bold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                       <span>Inspect Proof Record</span>
                       <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="p-8 rounded-2xl bg-[var(--text-primary)] text-[var(--bg-primary)]">
              <Database className="w-6 h-6 mb-4" />
              <h4 className="text-[14px] font-bold mb-2">Immutable Protocol</h4>
              <p className="text-[12px] leading-relaxed opacity-80">
                All records are hashed and anchored to our governance ledger. Any secondary modification will create a hash-mismatch, making the system inherently tamper-evident.
              </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
