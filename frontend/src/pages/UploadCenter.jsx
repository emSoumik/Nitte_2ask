import React, { useEffect, useState } from 'react';
import { getDocuments, uploadDocument, verifyDocument, deleteDocument } from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, File, CheckCircle, Search, AlertCircle,
  ShieldCheck, XCircle, Trash2, FileText, Hash, ArrowRight
} from 'lucide-react';

export default function UploadCenter() {
  const [documents, setDocuments] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState('upload');

  const load = () => getDocuments().then(setDocuments).catch(err => setError(err.message));

  useEffect(() => { load(); }, []);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this document? This will remove all associated transactions.')) return;
    try { await deleteDocument(id); load(); }
    catch (err) { setError(err.message); }
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true); setError(''); setResult(null);
    try {
      const results = [];
      for (let i = 0; i < files.length; i++) {
        const res = await uploadDocument(files[i]);
        results.push(res);
      }
      setResult(results[results.length - 1]); // Show last result summary
      await load();
    }
    catch (err) { setError(err.message); }
    finally { setUploading(false); }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 80 }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 28, letterSpacing: '-0.01em' }}>Documents</h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
            Upload bank statements, invoices, and receipts for AI parsing
          </p>
        </div>
        {/* Tab toggle */}
        <div style={{ display: 'flex', gap: 4, padding: 4, backgroundColor: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-primary)' }}>
          {[['upload','Upload & Parse'],['verify','Verify Integrity']].map(([k,l]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              style={{
                padding: '6px 16px', borderRadius: 7, fontSize: 12, fontWeight: 600,
                border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                backgroundColor: tab === k ? 'var(--bg-primary)' : 'transparent',
                color: tab === k ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* ── Left Panel ────────────────────────────────── */}
        <div>
          {tab === 'upload' ? (
            <UploadPanel uploading={uploading} result={result} error={error} onUpload={handleUpload} />
          ) : (
            <VerifyPanel />
          )}
        </div>

        {/* ── Recent Documents ──────────────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Recent Documents ({documents.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {documents.slice(0, 12).map((doc, idx) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="card"
                style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                    backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <FileText size={14} color="var(--text-secondary)" />
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <p style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>
                      {doc.file_name}
                    </p>
                    <p style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 2 }}>
                      {doc.document_type.replace(/_/g,' ')} · {new Date(doc.created_at).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className={`badge ${doc.parsed_status === 'parsed' ? 'badge-green' : 'badge-gray'}`}>
                    {doc.parsed_status}
                  </span>
                  <button
                    onClick={(e) => handleDelete(e, doc.id)}
                    className="btn-ghost"
                    style={{ padding: '4px 6px', opacity: 0.4 }}
                    onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '0.4'}
                  >
                    <Trash2 size={13} color="#ef4444" />
                  </button>
                </div>
              </motion.div>
            ))}
            {documents.length === 0 && (
              <div style={{ padding: 60, textAlign: 'center', border: '2px dashed var(--border-primary)', borderRadius: 16, color: 'var(--text-secondary)', fontSize: 14 }}>
                No documents uploaded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Upload Panel ───────────────────────────────────── */
function UploadPanel({ uploading, result, error, onUpload }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <label
        className="card"
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: 48, cursor: 'pointer', border: '2px dashed var(--border-primary)',
          backgroundColor: uploading ? 'var(--bg-tertiary)' : 'transparent',
          transition: 'all 0.15s', textAlign: 'center',
        }}
        onMouseEnter={e => { if (!uploading) e.currentTarget.style.borderColor = 'var(--border-focus)'; }}
        onMouseLeave={e => { if (!uploading) e.currentTarget.style.borderColor = 'var(--border-primary)'; }}
      >
        <div style={{
          width: 48, height: 48, borderRadius: '50%',
          backgroundColor: uploading ? 'var(--bg-tertiary)' : 'var(--accent-secondary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
        }}>
          {uploading
            ? <Search size={22} color="var(--text-secondary)" style={{ animation: 'spin 1s linear infinite' }} />
            : <Upload size={22} color="var(--accent-primary)" />
          }
        </div>
        <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>
          {uploading ? 'Parsing document...' : 'Upload Document'}
        </h3>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, maxWidth: 260, lineHeight: 1.6 }}>
          Bank statements, invoices, receipts. AI extracts transactions and generates insights.
        </p>
        {!uploading && (
          <span className="btn-primary" style={{ fontSize: 13 }}>Browse files</span>
        )}
        <input type="file" multiple style={{ display: 'none' }} onChange={onUpload} accept=".csv,.pdf" />
      </label>

      {error && (
        <div style={{ display: 'flex', gap: 10, padding: '12px 16px', borderRadius: 10, backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
          <AlertCircle size={14} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontSize: 13, color: '#ef4444' }}>{error}</p>
        </div>
      )}

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="card"
            style={{ padding: 20 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <CheckCircle size={16} color="var(--accent-primary)" />
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent-primary)' }}>Parse Complete</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              {[
                ['Document Type', result.document.document_type.replace(/_/g,' ').toUpperCase()],
                ['Status', result.document.parsed_status.toUpperCase()],
                ['Transactions', result.extracted_transactions?.length ?? 0],
                ['Lines Parsed', result.extracted_transactions?.length
                  ? `${result.extracted_transactions.length} entries`
                  : 'N/A'],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '10px 12px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 8 }}>
                  <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 4 }}>{k}</p>
                  <p style={{ fontSize: 13, fontWeight: 600 }}>{v}</p>
                </div>
              ))}
            </div>

            {(result.ai_analysis || result.document.extracted_summary) && (
              <div style={{ padding: '12px 16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 8, marginBottom: 12 }}>
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 6 }}>AI Analysis</p>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, fontStyle: 'italic' }}>
                  "{result.ai_analysis || result.document.extracted_summary}"
                </p>
              </div>
            )}

            {result.proof_record && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 12px', borderRadius: 8,
                backgroundColor: 'var(--accent-secondary)', border: '1px solid var(--border-primary)',
              }}>
                <ShieldCheck size={12} color="var(--accent-primary)" />
                <code style={{ fontSize: 10, fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                  SHA-256: {result.document.hash?.slice(0, 48)}...
                </code>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Verify Panel ───────────────────────────────────── */
function VerifyPanel() {
  const [verifying, setVerifying] = useState(false);
  const [vResult, setVResult] = useState(null);
  const [vError, setVError] = useState('');

  const handleVerify = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVerifying(true); setVError(''); setVResult(null);
    try { setVResult(await verifyDocument(file)); }
    catch (err) { setVError(err.message); }
    finally { setVerifying(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>Verify Document Integrity</h3>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.6 }}>
          Re-upload any file to check if its SHA-256 fingerprint matches what was originally indexed. Detects any tampering.
        </p>
        <label className="btn-primary" style={{ width: '100%', justifyContent: 'center', cursor: 'pointer' }}>
          <Hash size={14} />
          {verifying ? 'Verifying...' : 'Select File to Verify'}
          <input type="file" style={{ display: 'none' }} onChange={handleVerify} />
        </label>
      </div>

      {vError && (
        <div style={{ display: 'flex', gap: 10, padding: '12px 16px', borderRadius: 10, backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
          <XCircle size={14} color="#ef4444" />
          <p style={{ fontSize: 13, color: '#ef4444' }}>{vError}</p>
        </div>
      )}

      <AnimatePresence>
        {vResult && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
            style={{ padding: 20, borderLeft: `3px solid ${vResult.verified ? 'var(--accent-primary)' : '#ef4444'}` }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              {vResult.verified
                ? <ShieldCheck size={18} color="var(--accent-primary)" />
                : <AlertCircle size={18} color="#ef4444" />
              }
              <div>
                <p style={{ fontSize: 15, fontWeight: 700 }}>
                  {vResult.verified ? 'Integrity Verified ✓' : 'Verification Failed ✗'}
                </p>
                <p style={{ fontSize: 12, color: vResult.verified ? 'var(--accent-primary)' : '#ef4444' }}>
                  {vResult.verified ? 'Document is unmodified' : 'Document may have been tampered with'}
                </p>
              </div>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{vResult.message}</p>
            <div style={{ padding: '8px 12px', borderRadius: 8, backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)' }}>
              <p style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>SHA-256 Fingerprint</p>
              <code style={{ fontSize: 10, fontFamily: 'monospace', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>{vResult.document_hash}</code>
            </div>
            {vResult.proof_record && (
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10 }}>
                Originally indexed: {new Date(vResult.proof_record.anchored_at).toLocaleString('en-IN')}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
