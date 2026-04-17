import React, { useEffect, useState } from 'react';
import { getDocuments, uploadDocument, verifyDocument } from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  File, 
  CheckCircle, 
  Shield, 
  Search,
  AlertCircle,
  Hash,
  ArrowRight,
  ShieldCheck,
  XCircle
} from 'lucide-react';

const IngestionPanel = ({ onUpload, uploading, result, error }) => (
  <div className="space-y-6">
    <div className="apple-card p-1">
      <label className="flex flex-col items-center justify-center p-12 min-h-[300px] cursor-pointer rounded-xl hover:bg-[var(--bg-secondary)] transition-colors border-2 border-dashed border-[var(--border-primary)]">
        <div className="w-12 h-12 rounded-full bg-[var(--accent-primary)] flex items-center justify-center mb-6">
          {uploading ? <Search className="w-6 h-6 text-[var(--bg-primary)] animate-spin" /> : <Upload className="w-6 h-6 text-[var(--bg-primary)]" />}
        </div>
        <h3 className="text-lg font-bold mb-2">
          {uploading ? 'Processing Artifact...' : 'Ingest Document'}
        </h3>
        <p className="text-[var(--text-secondary)] text-sm text-center max-w-xs mb-8">
          Upload bank statements or contracts. AI will extract data and anchor it to the ledger.
        </p>
        <div className="apple-button">Browse local files</div>
        <input type="file" className="hidden" onChange={onUpload} accept=".csv,.pdf" />
      </label>
    </div>

    {error && (
      <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-500 text-[13px] flex items-center gap-3">
        <AlertCircle className="w-4 h-4" />
        {error}
      </div>
    )}

    {result && (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="apple-card p-10 space-y-8"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
            <CheckCircle className="text-green-500 w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold">Ingestion Complete</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight">Artifact Type</span>
            <p className="text-[14px] font-semibold text-[var(--text-primary)] uppercase">{result.document.document_type.replace('_', ' ')}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight">Status</span>
            <p className="text-[14px] font-semibold text-green-500 uppercase">{result.document.parsed_status}</p>
          </div>
        </div>
        
        <div className="pt-6 border-t border-[var(--border-primary)]">
          <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight block mb-2">AI Analysis</span>
          <p className="text-[14px] text-[var(--text-primary)] leading-relaxed italic">“{result.ai_analysis || result.document.extracted_summary}”</p>
        </div>

        {result.proof_record && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[11px] font-mono text-[var(--text-secondary)]">
            <ShieldCheck className="w-4 h-4 text-[var(--text-primary)]" />
            ANCHOR: {result.proof_record.tx_id.slice(0, 24)}...
          </div>
        )}
      </motion.div>
    )}
  </div>
);

const VerificationPanel = () => {
  const [verifying, setVerifying] = useState(false);
  const [vResult, setVResult] = useState(null);
  const [vError, setVError] = useState('');

  const handleVerify = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVerifying(true);
    setVError('');
    setVResult(null);
    try {
      const res = await verifyDocument(file);
      setVResult(res);
    } catch (err) {
      setVError(err.message);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="apple-card p-10">
        <h3 className="text-lg font-bold mb-2">Proof Verification</h3>
        <p className="text-[var(--text-secondary)] text-sm mb-8">
          Upload a file to check if its current hash matches an anchored proof in our ledger.
        </p>
        
        <label className="apple-button w-full cursor-pointer">
          {verifying ? 'Verifying...' : 'Select File to Verify'}
          <input type="file" className="hidden" onChange={handleVerify} />
        </label>
      </div>

      {vError && (
        <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-500 text-[13px] flex items-center gap-3">
          <XCircle className="w-4 h-4" />
          {vError}
        </div>
      )}

      {vResult && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`apple-card p-8 border-l-4 ${vResult.verified ? 'border-green-500' : 'border-red-500'}`}
        >
          <div className="flex items-center gap-3 mb-6">
            {vResult.verified ? (
                <ShieldCheck className="text-green-500 w-6 h-6" />
            ) : (
                <AlertCircle className="text-red-500 w-6 h-6" />
            )}
            <h4 className="text-lg font-bold">
              {vResult.verified ? 'Hash Validated' : 'Verification Failed'}
            </h4>
          </div>
          <p className="text-[14px] text-[var(--text-secondary)] mb-6">{vResult.message}</p>
          
          <div className="bg-[var(--bg-secondary)] p-4 rounded-lg font-mono text-[10px] break-all border border-[var(--border-primary)]">
            {vResult.document_hash}
          </div>

          {vResult.proof_record && (
            <div className="mt-6 pt-6 border-t border-[var(--border-primary)]">
                 <div className="flex justify-between items-center text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-tight">
                    <span>Anchored At</span>
                    <span className="text-[var(--text-primary)]">{new Date(vResult.proof_record.anchored_at).toLocaleString()}</span>
                 </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default function UploadCenter() {
  const [documents, setDocuments] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState('ingest');

  const load = () => getDocuments().then(setDocuments).catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const response = await uploadDocument(file);
      setResult(response);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-12 pb-20">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-[32px] font-bold tracking-tight text-[var(--text-primary)]">Operations</h1>
          <p className="text-[15px] text-[var(--text-secondary)] mt-1">Manage artifacts and verify proofs on the same plane.</p>
        </div>
        <div className="flex bg-[var(--accent-secondary)] p-1 rounded-xl">
           <button 
             onClick={() => setTab('ingest')}
             className={`px-6 py-2 rounded-lg text-[13px] font-bold transition-all ${tab === 'ingest' ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)]'}`}
            >
             Ingestion
           </button>
           <button 
             onClick={() => setTab('verify')}
             className={`px-6 py-2 rounded-lg text-[13px] font-bold transition-all ${tab === 'verify' ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)]'}`}
            >
             Verification
           </button>
        </div>
      </header>

      <div className="grid gap-12 lg:grid-cols-[1fr,1fr]">
        <div className="space-y-12">
           {tab === 'ingest' ? (
             <IngestionPanel 
               onUpload={handleUpload} 
               uploading={uploading} 
               result={result} 
               error={error} 
             />
           ) : (
             <VerificationPanel />
           )}
        </div>

        <div className="space-y-8">
          <h2 className="text-[20px] font-bold flex items-center gap-2">
            <File className="w-5 h-5" />
            Recent Artifacts
          </h2>
          
          <div className="space-y-4">
            {documents.slice(0, 10).map((doc, idx) => (
              <motion.div 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={doc.id} 
                className="apple-card p-6 flex justify-between items-center group cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-center border border-[var(--border-primary)]">
                    <Hash className="w-5 h-5 text-[var(--text-secondary)]" />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-bold group-hover:underline">{doc.file_name}</h4>
                    <p className="text-[11px] text-[var(--text-secondary)] uppercase font-bold tracking-widest">{doc.document_type} • {new Date(doc.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
              </motion.div>
            ))}
            {documents.length === 0 && (
              <div className="p-20 text-center border-2 border-dashed border-[var(--border-primary)] rounded-3xl text-[var(--text-secondary)] font-medium">
                No archived artifacts found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
