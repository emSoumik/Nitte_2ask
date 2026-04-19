import React, { useState } from 'react';
import { verifyDocument, verifyByHash, verifyChain } from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  ShieldAlert,
  Upload,
  Hash,
  Clock,
  Key,
  Database,
  Link2,
  Lock,
  Search,
  Activity,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Fingerprint,
  GitBranch,
} from 'lucide-react';

// ── Shared sub-components ─────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-2 text-emerald-400 mb-2">
      <Icon className="w-4 h-4" />
      <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
    </div>
  );
}

function HashBadge({ value, label }) {
  return (
    <div className="p-4 rounded-xl bg-black/20 border border-white/5">
      <div className="flex items-center gap-2 mb-2">
        <Hash className="w-4 h-4 text-gray-500" />
        <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500">{label}</span>
      </div>
      <code className="text-xs break-all text-gray-300 font-mono leading-relaxed">{value}</code>
    </div>
  );
}

function MetaCell({ icon: Icon, color, label, value }) {
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/5">
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`w-3.5 h-3.5 ${color}`} />
        <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500">{label}</span>
      </div>
      <p className="text-xs text-white font-mono truncate">{value}</p>
    </div>
  );
}

function IntegrityBadge({ ok, label }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border ${ok ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
      {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
      {label}
    </div>
  );
}

// ── Verify-by-file result panel ───────────────────────────────────────────────

function ProofResult({ result }) {
  const ok = result.verified;
  const proof = result.proof_record;
  const check = result.integrity_check;

  return (
    <motion.div
      key="result"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`glass-card p-8 h-full border-t-4 ${ok ? 'border-emerald-500 bg-emerald-500/[0.02]' : 'border-red-500 bg-red-500/[0.02]'}`}
    >
      {/* Status header */}
      <div className="flex items-center gap-4 mb-6">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${ok ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
          {ok ? <ShieldCheck className="w-8 h-8" /> : <ShieldAlert className="w-8 h-8" />}
        </div>
        <div>
          <h3 className="text-xl font-bold">{ok ? 'Signature Verified' : 'Verification Failed'}</h3>
          <p className={`text-sm ${ok ? 'text-emerald-500/70' : 'text-red-500/70'}`}>
            {ok ? 'HMAC-SHA256 · Tamper-Evident Record' : 'Signature Mismatch or Unknown Document'}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <HashBadge value={result.document_hash} label="SHA-256 Document Fingerprint" />

        {/* Integrity check badges */}
        {check && (
          <div className="flex flex-wrap gap-2">
            <IntegrityBadge ok={check.hmac_match} label="HMAC-SHA256 match" />
            <IntegrityBadge ok={check.tx_id_match} label="TX-ID consistent" />
          </div>
        )}

        <p className="text-sm text-gray-400 leading-relaxed italic">"{result.message}"</p>

        {proof && (
          <div className="grid grid-cols-2 gap-3">
            <MetaCell icon={Clock} color="text-purple-400" label="Anchored At"
              value={new Date(proof.anchored_at).toLocaleString()} />
            <MetaCell icon={Database} color="text-blue-400" label="Anchor Type"
              value={proof.anchor_type} />
            <div className="col-span-2">
              <MetaCell icon={Link2} color="text-cyan-400" label="Transaction ID"
                value={proof.tx_id || '—'} />
            </div>
            <div className="col-span-2">
              <MetaCell icon={Key} color="text-orange-400" label="Signer"
                value={proof.signer || 'SYSTEM_GENESIS'} />
            </div>
            {proof.hmac_signature && (
              <div className="col-span-2">
                <HashBadge value={proof.hmac_signature} label="Stored HMAC-SHA256 Signature" />
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ── Chain integrity panel ─────────────────────────────────────────────────────

function ChainRow({ record, index }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`rounded-xl border ${record.valid ? 'border-emerald-500/20 bg-emerald-500/[0.03]' : 'border-red-500/20 bg-red-500/[0.03]'}`}>
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-600 font-mono w-5">#{index + 1}</span>
          {record.valid
            ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            : <XCircle className="w-4 h-4 text-red-500 shrink-0" />}
          <span className="text-sm font-mono text-gray-300 truncate max-w-[160px]">{record.entity}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-600 font-mono truncate max-w-[140px]">{record.tx_id}</span>
          {open ? <ChevronUp className="w-4 h-4 text-gray-600" /> : <ChevronDown className="w-4 h-4 text-gray-600" />}
        </div>
      </button>
      {open && (
        <div className="px-4 pb-3 pt-0 grid grid-cols-2 gap-2 text-xs text-gray-400 border-t border-white/5">
          <div>
            <span className="text-gray-600 uppercase tracking-wider">Anchored</span>
            <p className="text-gray-300 mt-0.5">{new Date(record.anchored_at).toLocaleString()}</p>
          </div>
          <div>
            <span className="text-gray-600 uppercase tracking-wider">Reason</span>
            <p className="text-gray-300 mt-0.5 font-mono">{record.reason}</p>
          </div>
          <div>
            <span className="text-gray-600 uppercase tracking-wider">HMAC Match</span>
            <p className={`mt-0.5 font-bold ${record.hmac_match ? 'text-emerald-400' : 'text-red-400'}`}>
              {record.hmac_match ? 'PASS' : 'FAIL'}
            </p>
          </div>
          <div>
            <span className="text-gray-600 uppercase tracking-wider">TX-ID Match</span>
            <p className={`mt-0.5 font-bold ${record.tx_id_match ? 'text-emerald-400' : 'text-red-400'}`}>
              {record.tx_id_match ? 'PASS' : 'FAIL'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function ChainPanel({ chain }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${chain.chain_valid ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
            {chain.chain_valid ? <ShieldCheck className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
          </div>
          <div>
            <p className="font-bold">{chain.chain_valid ? 'Chain Intact' : 'Chain Compromised'}</p>
            <p className="text-xs text-gray-500">{chain.total_records} records audited</p>
          </div>
        </div>
        <div className="flex gap-3 text-xs font-mono">
          <span className="text-emerald-400">{chain.passed} passed</span>
          {chain.failed > 0 && <span className="text-red-400">{chain.failed} failed</span>}
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${chain.chain_valid ? 'bg-emerald-500' : 'bg-red-500'}`}
          style={{ width: `${chain.total_records ? (chain.passed / chain.total_records) * 100 : 0}%` }}
        />
      </div>

      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
        {chain.records.map((r, i) => <ChainRow key={r.proof_id} record={r} index={i} />)}
      </div>
    </motion.div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function VerificationPortal() {
  const [fileResult, setFileResult] = useState(null);
  const [fileError, setFileError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const [hashInput, setHashInput] = useState('');
  const [hashResult, setHashResult] = useState(null);
  const [hashError, setHashError] = useState('');
  const [hashChecking, setHashChecking] = useState(false);

  const [chain, setChain] = useState(null);
  const [chainLoading, setChainLoading] = useState(false);
  const [chainError, setChainError] = useState('');

  const handleFileVerify = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setVerifying(true);
    setFileError('');
    setFileResult(null);
    try {
      setFileResult(await verifyDocument(file));
    } catch (err) {
      setFileError(err.message);
    } finally {
      setVerifying(false);
    }
  };

  const handleHashVerify = async () => {
    const h = hashInput.trim();
    if (!h) return;
    setHashChecking(true);
    setHashError('');
    setHashResult(null);
    try {
      setHashResult(await verifyByHash(h));
    } catch (err) {
      setHashError(err.message);
    } finally {
      setHashChecking(false);
    }
  };

  const handleChainVerify = async () => {
    setChainLoading(true);
    setChainError('');
    setChain(null);
    try {
      setChain(await verifyChain());
    } catch (err) {
      setChainError(err.message);
    } finally {
      setChainLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="max-w-3xl">
        <SectionHeader icon={Lock} label="2ASK Ledger · Trust Infrastructure" />
        <h1 className="text-4xl font-bold mt-1">Verification Portal</h1>
        <p className="text-gray-500 mt-2 leading-relaxed">
          Every invoice and document issued through 2ASK Ledger is signed with <strong className="text-gray-300">HMAC-SHA256</strong> and
          assigned a deterministic transaction ID. Upload a file, paste a hash, or run a full chain audit
          to confirm nothing has been altered.
        </p>
      </header>

      {/* How it works strip */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: Fingerprint, title: 'SHA-256 Fingerprint', desc: 'Every file is hashed on creation and the fingerprint anchored to the ledger.' },
          { icon: Key, title: 'HMAC-SHA256 Signing', desc: 'Each proof record is signed with a server-side HMAC key, making it tamper-evident.' },
          { icon: GitBranch, title: 'Deterministic TX-IDs', desc: 'Transaction IDs are derived from the signature — reproducible and independently verifiable.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="glass-card p-5 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
              <Icon className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="font-semibold text-sm">{title}</p>
            <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      {/* ── Section 1: Verify by file ── */}
      <section className="space-y-4">
        <SectionHeader icon={Upload} label="Verify Document" />
        <div className="grid gap-6 xl:grid-cols-[1fr,1.3fr]">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-10 flex flex-col items-center justify-center text-center border-2 border-dashed border-white/10 hover:border-emerald-500/30 transition-all"
          >
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-5">
              <Upload className="w-7 h-7 text-gray-500" />
            </div>
            <h3 className="text-xl font-bold mb-2">Upload for Audit</h3>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed max-w-xs">
              Drop an invoice PDF or CSV statement. We recompute its SHA-256 fingerprint and check the
              HMAC signature against the ledger.
            </p>
            <label className="btn-primary flex items-center gap-2 px-6 py-3 cursor-pointer">
              <span>Select File</span>
              <input type="file" className="hidden" onChange={handleFileVerify} accept=".pdf,.csv" />
            </label>
            {fileError && (
              <p className="mt-6 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                {fileError}
              </p>
            )}
          </motion.div>

          <div className="relative">
            <AnimatePresence mode="wait">
              {verifying ? (
                <motion.div key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="glass-card p-10 h-full flex flex-col items-center justify-center">
                  <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mb-6" />
                  <p className="font-mono text-emerald-400 animate-pulse text-sm">RECOMPUTING SHA-256...</p>
                  <p className="text-gray-600 text-xs mt-2">Validating HMAC signature against anchored record</p>
                </motion.div>
              ) : fileResult ? (
                <ProofResult result={fileResult} />
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="glass-card p-10 h-full flex flex-col items-center justify-center opacity-30 grayscale">
                  <ShieldCheck className="w-14 h-14 text-gray-700 mb-3" />
                  <p className="text-center text-sm">Awaiting document input...</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ── Section 2: Verify by hash ── */}
      <section className="space-y-4">
        <SectionHeader icon={Search} label="Verify by Hash" />
        <div className="glass-card p-6 space-y-4">
          <p className="text-sm text-gray-500">
            Paste a SHA-256 fingerprint directly — no file needed. Useful for auditing a hash you
            extracted from a PDF footer or audit trail.
          </p>
          <div className="flex gap-3">
            <input
              type="text"
              value={hashInput}
              onChange={e => setHashInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleHashVerify()}
              placeholder="e.g. a3f8c2d1e4b7..."
              className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono text-gray-200 placeholder-gray-600 focus:outline-none focus:border-emerald-500/50"
            />
            <button
              onClick={handleHashVerify}
              disabled={hashChecking || !hashInput.trim()}
              className="btn-primary px-6 py-3 flex items-center gap-2 disabled:opacity-40"
            >
              {hashChecking ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>Verify</span>
            </button>
          </div>
          {hashError && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
              {hashError}
            </p>
          )}
          {hashResult && <ProofResult result={hashResult} />}
        </div>
      </section>

      {/* ── Section 3: Chain integrity ── */}
      <section className="space-y-4">
        <SectionHeader icon={Activity} label="Chain Integrity Audit" />
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold mb-1">Full Ledger Audit</p>
              <p className="text-sm text-gray-500 leading-relaxed max-w-xl">
                Walks every proof record in the ledger, recomputes its HMAC-SHA256 signature from scratch,
                and checks that the stored signature and transaction ID are consistent. Any tampered record
                is flagged individually.
              </p>
            </div>
            <button
              onClick={handleChainVerify}
              disabled={chainLoading}
              className="btn-primary px-5 py-2.5 flex items-center gap-2 shrink-0 disabled:opacity-40"
            >
              {chainLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Activity className="w-4 h-4" />
              )}
              <span>Run Audit</span>
            </button>
          </div>
          {chainError && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
              {chainError}
            </p>
          )}
          {chain && <ChainPanel chain={chain} />}
        </div>
      </section>

      {/* Footer note */}
      <footer className="p-5 rounded-2xl bg-emerald-900/10 border border-emerald-500/10 flex items-center gap-4">
        <div className="w-9 h-9 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
        </div>
        <p className="text-xs text-emerald-100/60 leading-relaxed">
          <strong className="text-emerald-400">Security model:</strong> Signatures use HMAC-SHA256 keyed with a server-side secret.
          Transaction IDs are deterministically derived from the signature — they are reproducible given the same inputs.
          All verification events are logged to the immutable audit trail.
        </p>
      </footer>
    </div>
  );
}
