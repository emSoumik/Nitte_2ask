import React, { useEffect, useState } from 'react';
import { getFinanceSummary, getTransactions } from '../api';
import { motion } from 'framer-motion';
import { 
  Database, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Search, 
  Filter, 
  AlertCircle,
  RefreshCw,
  ArrowRight
} from 'lucide-react';

const currency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

export default function TransactionsView() {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([getTransactions(), getFinanceSummary()])
      .then(([transactionRows, financeSummary]) => {
        setTransactions(transactionRows);
        setSummary(financeSummary);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="h-[80vh] flex items-center justify-center">
      <div className="text-[14px] font-medium text-[var(--text-secondary)] animate-pulse">Syncing ledger records...</div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1200px] mx-auto space-y-12 pb-20"
    >
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-[32px] font-bold tracking-tight text-[var(--text-primary)]">Treasury</h1>
          <p className="text-[15px] text-[var(--text-secondary)] mt-1">Immutable transaction ledger and categorization.</p>
        </div>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
            <input 
              type="text" 
              placeholder="Search ledger..." 
              className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg py-2 pl-10 pr-4 text-[14px] focus:outline-none w-64"
            />
          </div>
          <button className="apple-button apple-button-secondary !p-2">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </header>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-500 text-[13px] flex items-center gap-3">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="apple-card p-8">
            <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight block mb-2">Net Inflow</span>
            <h3 className="text-[24px] font-bold">{currency(summary.totals.income)}</h3>
          </div>
          <div className="apple-card p-8">
            <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight block mb-2">Net Outflow</span>
            <h3 className="text-[24px] font-bold">{currency(summary.totals.expense)}</h3>
          </div>
          <div className="apple-card p-8">
            <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight block mb-2">GST Reserve</span>
            <h3 className="text-[24px] font-bold">{currency(summary.gst.estimated_gst_liability)}</h3>
          </div>
        </div>
      )}

      <div className="apple-card overflow-hidden">
        <div className="p-8 border-b border-[var(--border-primary)] flex justify-between items-center">
            <h3 className="text-[16px] font-bold">Transaction Feed</h3>
            <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-widest">{transactions.length} Verified Entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-tight border-b border-[var(--border-primary)]">
                <th className="px-8 py-5">Timeline</th>
                <th className="px-8 py-5">Description</th>
                <th className="px-8 py-5">Category</th>
                <th className="px-8 py-5 text-right">Magnitude</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-primary)]">
              {transactions.map((t, i) => (
                <tr key={i} className="hover:bg-[var(--bg-secondary)] transition-colors group">
                  <td className="px-8 py-6">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">{t.date}</p>
                    <p className="text-[10px] text-[var(--text-secondary)] font-mono">T-{i}</p>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      {t.direction === 'credit' ? (
                        <ArrowDownCircle className="w-4 h-4 text-[var(--text-primary)]" />
                      ) : (
                        <ArrowUpCircle className="w-4 h-4 text-[var(--text-secondary)]" />
                      )}
                      <p className="text-[14px] font-medium text-[var(--text-primary)] group-hover:underline cursor-default">
                        {t.description}
                      </p>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="px-2 py-0.5 rounded bg-[var(--accent-secondary)] text-[10px] font-bold text-[var(--text-secondary)] uppercase">
                      {t.category.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <p className={`text-[15px] font-bold ${t.direction === 'credit' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                      {t.direction === 'debit' ? '-' : '+'}{currency(t.amount)}
                    </p>
                    <p className="text-[10px] text-[var(--text-secondary)] font-mono">Confidence {Math.round(t.confidence * 100)}%</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
