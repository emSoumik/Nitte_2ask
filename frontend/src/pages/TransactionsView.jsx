import React, { useEffect, useState } from 'react';
import { getFinanceSummary, getTransactions } from '../api';
import { motion } from 'framer-motion';
import { ArrowDownCircle, ArrowUpCircle, Search, Filter, AlertCircle } from 'lucide-react';

const currency = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

const CATEGORIES = ['All', 'income', 'other_inflow', 'rent', 'software', 'food', 'travel', 'tax', 'transfer', 'equipment', 'marketing', 'general_expense'];

export default function TransactionsView() {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    Promise.all([getTransactions(), getFinanceSummary()])
      .then(([txns, sum]) => { setTransactions(txns); setSummary(sum); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = transactions.filter(t => {
    const matchSearch = !search || t.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || t.category === category;
    return matchSearch && matchCat;
  });

  if (loading) return (
    <div style={{ height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Loading ledger...</p>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 80 }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 28, letterSpacing: '-0.01em' }}>Tax Passport</h1>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>Traceable Ledger · {transactions.length} transactions</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={13} color="var(--text-muted)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions..."
              className="input-field"
              style={{ paddingLeft: 34, width: 220, fontSize: 13 }}
            />
          </div>
          {/* Category filter */}
          <div style={{ position: 'relative' }}>
            <Filter size={12} color="var(--text-muted)" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
              style={{ paddingLeft: 28, fontSize: 12, appearance: 'none', cursor: 'pointer', paddingRight: 28 }}
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c === 'All' ? 'All Categories' : c.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ display: 'flex', gap: 10, padding: '12px 16px', borderRadius: 10, backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', marginBottom: 20 }}>
          <AlertCircle size={14} color="#ef4444" />
          <p style={{ fontSize: 13, color: '#ef4444' }}>{error}</p>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'Net Inflow', value: summary.totals.income, color: 'var(--accent-primary)' },
            { label: 'Net Outflow', value: summary.totals.expense, color: '#ef4444' },
            { label: 'GST Reserve', value: summary.gst?.estimated_gst_liability, color: '#eab308' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card" style={{ padding: 20 }}>
              <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: 8 }}>{label}</p>
              <p style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 24, color }}>{currency(value)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Transaction Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 14, fontWeight: 600 }}>Transaction Feed</h3>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
            {filtered.length} of {transactions.length}
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-primary)' }}>
                {['ID', 'Description', 'Category', 'Date', 'Amount'].map(h => (
                  <th key={h} style={{
                    padding: '10px 20px', textAlign: h === 'Amount' ? 'right' : 'left',
                    fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
                    letterSpacing: '0.08em', color: 'var(--text-muted)',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => (
                <tr
                  key={i}
                  style={{
                    borderBottom: '1px solid var(--border-subtle)',
                    transition: 'background 0.1s',
                    backgroundColor: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)'}
                >
                  <td style={{ padding: '12px 20px' }}>
                    <span style={{ fontSize: 10, fontFamily: 'monospace', color: 'var(--text-muted)' }}>T-{String(t.id || i).padStart(3, '0')}</span>
                  </td>
                  <td style={{ padding: '12px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {t.direction === 'credit'
                        ? <ArrowDownCircle size={13} color="var(--accent-primary)" />
                        : <ArrowUpCircle size={13} color="#ef4444" />
                      }
                      <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{t.description}</span>
                    </div>
                  </td>
                  <td style={{ padding: '12px 20px' }}>
                    <span className="badge badge-gray" style={{ fontSize: 9 }}>
                      {t.category.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td style={{ padding: '12px 20px' }}>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t.date}</span>
                  </td>
                  <td style={{ padding: '12px 20px', textAlign: 'right' }}>
                    <span style={{
                      fontSize: 13, fontWeight: 700,
                      color: t.direction === 'credit' ? 'var(--accent-primary)' : '#ef4444',
                    }}>
                      {t.direction === 'debit' ? '-' : '+'}{currency(t.amount)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
              No transactions match your filters.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
