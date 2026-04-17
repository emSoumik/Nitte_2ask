import React, { useState } from 'react';
import { verifyDocument } from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Upload, 
  Hash, 
  Clock, 
  Key,
  Database,
  ExternalLink,
  Lock
} from 'lucide-react';

export default function VerificationPortal() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const handleVerify = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setVerifying(true);
    setError('');
    setResult(null);
    
    // Artificial delay to show verification steps
    try {
      const response = await verifyDocument(file);
      setResult(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="max-w-3xl">
        <div className="flex items-center gap-2 text-emerald-400 mb-2">
          <Lock className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-widest">Public Trust Infrastructure</span>
        </div>
        <h1 className="text-4xl font-bold">Verification Portal</h1>
        <p className="text-gray-500 mt-2">
          Verify the authenticity of any document generated or archived within the 2ASK Ledger ecosystem. 
          We recompute the SHA-256 fingerprint and validate it against immutable mock-chain logs.
        </p>
      </header>

      <div className="grid gap-8 xl:grid-cols-[1fr,1.2fr]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-10 flex flex-col items-center justify-center text-center border-2 border-dashed border-white/10 hover:border-emerald-500/30 transition-all"
        >
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
            <Upload className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-2xl font-bold mb-4">Input Document</h3>
          <p className="text-gray-500 text-sm mb-8 leading-relaxed max-w-sm">
            Drag and drop an invoice PDF or CSV statement to begin the auditing process.
          </p>
          
          <label className="btn-primary flex items-center gap-2 px-8 py-4 cursor-pointer">
            <span>Select Local Source</span>
            <input type="file" className="hidden" onChange={handleVerify} accept=".pdf,.csv" />
          </label>
          
          {error && (
            <div className="mt-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}
        </motion.div>

        <div className="relative">
          <AnimatePresence mode="wait">
            {verifying ? (
              <motion.div 
                key="verifying"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card p-10 h-full flex flex-col items-center justify-center"
              >
                <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mb-6" />
                <p className="font-mono text-emerald-400 animate-pulse">RECOMPUTING HASH...</p>
                <p className="text-gray-500 text-sm mt-4">Auditing Merkle branches against mock state</p>
              </motion.div>
            ) : result ? (
              <motion.div 
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`glass-card p-10 h-full border-t-4 ${result.verified ? 'border-emerald-500 bg-emerald-500/[0.02]' : 'border-red-500 bg-red-500/[0.02]'}`}
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${result.verified ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                    {result.verified ? <ShieldCheck className="w-8 h-8" /> : <ShieldAlert className="w-8 h-8" />}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">{result.verified ? 'State Verified' : 'Integrity Failure'}</h3>
                    <p className={`text-sm ${result.verified ? 'text-emerald-500/70' : 'text-red-500/70'}`}>
                      {result.verified ? 'Immutable Record Match' : 'Document Tamper Detected'}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="p-4 rounded-xl bg-black/20 border border-white/5">
                    <div className="flex items-center gap-2 mb-2">
                      <Hash className="w-4 h-4 text-gray-500" />
                      <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500">Document Fingerprint</span>
                    </div>
                    <code className="text-xs break-all text-gray-300 font-mono">{result.document_hash}</code>
                  </div>

                  <p className="text-sm text-gray-400 leading-relaxed italic">
                    “{result.message}”
                  </p>

                  {result.proof_record && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                        <div className="flex items-center gap-2 mb-1">
                          <Clock className="w-3.5 h-3.5 text-purple-400" />
                          <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500">Anchor Time</span>
                        </div>
                        <p className="text-xs text-white font-medium">
                          {new Date(result.proof_record.anchored_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                        <div className="flex items-center gap-2 mb-1">
                          <Database className="w-3.5 h-3.5 text-blue-400" />
                          <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500">Log ID</span>
                        </div>
                        <p className="text-xs text-white font-medium">TX-{result.proof_record.tx_id.slice(-8)}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-white/5 border border-white/5 col-span-2">
                        <div className="flex items-center gap-2 mb-1">
                          <Key className="w-3.5 h-3.5 text-orange-400" />
                          <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500">Signer Wallet</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-white font-mono truncate mr-4">
                            {result.proof_record.signer || 'SYSTEM_GENESIS'}
                          </p>
                          <ExternalLink className="w-3 h-3 text-gray-600" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card p-10 h-full flex flex-col items-center justify-center opacity-40 grayscale"
              >
                <ShieldCheck className="w-16 h-16 text-gray-700 mb-4" />
                <p className="text-center text-sm">Awaiting cryptographic proof ingestion...</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <footer className="p-6 rounded-2xl bg-emerald-900/10 border border-emerald-500/10 flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
        </div>
        <div>
          <h4 className="font-bold text-emerald-400">Security Note</h4>
          <p className="text-xs text-emerald-100/60 leading-relaxed">
            2ASK Ledger uses the Web Crypto API for client-side hashing when possible. 
            All verification events are logged to the immutable audit trail for governance oversight.
          </p>
        </div>
      </footer>
    </div>
  );
}
