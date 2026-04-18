import React, { useEffect, useState } from 'react';
import {
  Activity, Plus, ArrowRight, Shield, TrendingDown, Mail
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getDashboard } from '../api';
import { motion } from 'framer-motion';

const currency = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

/* ─── Bento Widgets ─────────────────────────────────── */

const BentoCard = ({ children, className = '', label, title, subtitle, style = {}, onClick }) => (
  <motion.div
    whileHover={{ scale: 0.995 }}
    whileTap={{ scale: 0.985 }}
    className={`bento-card ${className}`}
    style={{ ...style, cursor: onClick ? 'pointer' : 'default' }}
    onClick={onClick}
  >
    <div style={{ marginBottom: children ? 16 : 0 }}>
      {label && <div className="bento-label">{label}</div>}
      {title && <div className="bento-title" style={{ color: style.color || 'var(--text-primary)' }}>{title}</div>}
      {subtitle && <div className="bento-subtitle" style={{ color: style.color ? 'rgba(255,255,255,0.7)' : 'var(--text-secondary)' }}>{subtitle}</div>}
    </div>
    {children && <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</div>}
  </motion.div>
);

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getDashboard().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ height: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <Shield size={40} color="#000" className="animate-spin" style={{ marginBottom: 20, margin: '0 auto', opacity: 0.2 }} />
        <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>Initializing secure ledger...</p>
      </div>
    </div>
  );

  const { totals, health_score, insights, recent_audit_events: events } = data;

  const score = health_score?.score ?? 0;
  const getScoreColor = (s) => s >= 75 ? 'var(--green)' : s >= 50 ? 'var(--yellow)' : 'var(--red)';

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '60px 48px 120px' }}>
      {/* ── Page Header ─────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 48 }}>
        <div>
          <h1 style={{ fontSize: 42, fontWeight: 800, letterSpacing: '-0.04em', color: '#000' }}>Dashboard</h1>
          <p style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-secondary)', marginTop: 4 }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
           <button 
             className="btn-secondary" 
             style={{ 
               backgroundColor: '#FFF', color: '#000', border: '1px solid var(--card-border)',
               borderRadius: 14, padding: '10px 20px', fontSize: 14, fontWeight: 700,
               display: 'flex', alignItems: 'center', gap: 8, opacity: 0.5, cursor: 'not-allowed'
             }}
             title="Gmail integration coming soon"
           >
             <Mail size={16} /> Fetch from Gmail
           </button>
           <button 
             onClick={() => navigate('/upload')}
             className="btn-primary" 
             style={{ 
               backgroundColor: '#000', color: '#FFF', borderRadius: 14, padding: '10px 24px', 
               fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8,
               boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
             }}
           >
             <Plus size={16} /> Ingest Data
           </button>
        </div>
      </div>

      {/* ── Main Bento Grid ────────────────────────────── */}
      <div className="bento-grid-layout">
        
        {/* Row 1: Revenue (Wide) + Health + Ops */}
        <BentoCard 
          label="Total Inflow" 
          title={currency(totals.income)} 
          subtitle="Last 30 days revenue"
          className="col-span-2"
        >
          <div style={{ marginTop: 'auto', paddingTop: 24 }}>
            <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: 60 }}>
               {[30, 45, 35, 60, 40, 75, 50, 85, 65, 95].map((h, i) => (
                 <div key={i} style={{ flex: 1, backgroundColor: '#000', height: `${h}%`, borderRadius: 4, opacity: 0.05 + (i * 0.1) }} />
               ))}
            </div>
          </div>
        </BentoCard>

        <BentoCard 
          label="Financial Health" 
          title={`${score}%`}
          subtitle="Overall score"
        >
          <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 12 }}>
             <Activity size={48} color={getScoreColor(score)} strokeWidth={3} />
          </div>
        </BentoCard>

        <BentoCard 
          label="Outflow" 
          title={currency(totals.expense)}
          subtitle="Operational spend"
        >
          <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
             <TrendingDown size={14} color="var(--red)" />
             <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--red)' }}>Safe margin</span>
          </div>
        </BentoCard>

        {/* Row 2: AI Insights + Ask CFO */}
        <BentoCard 
          label="AI Intelligence" 
          title="Generated Insights"
          className="col-span-2"
          style={{ height: 'auto' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            {(insights || []).slice(0, 2).map((insight, i) => (
              <div key={i} style={{ padding: '12px 16px', borderRadius: 16, backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-subtle)' }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#000' }}>{insight.title}</p>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{insight.explanation}</p>
              </div>
            ))}
            {(!insights || insights.length === 0) && (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', padding: '20px 0' }}>Upload data to enable signals.</p>
            )}
          </div>
        </BentoCard>

        <BentoCard 
          label="Cognitive Engine" 
          title="Ask CFO"
          subtitle="Natural language reasoning"
          className="col-span-2"
          style={{ backgroundColor: '#000', color: '#FFF' }}
          onClick={() => navigate('/ask-cfo')}
        >
          <div style={{ marginTop: 'auto', paddingBottom: 8 }}>
             <p style={{ fontSize: 14, opacity: 0.7, lineHeight: 1.5, marginBottom: 24 }}>Query your ledger with document-grounded context.</p>
             <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
               Start Conversation <ArrowRight size={16} />
             </div>
          </div>
        </BentoCard>

        {/* Row 3: Audit + Timeline + Actions */}
        <BentoCard 
          label="Audit Log" 
          title="Recent"
          subtitle="Traceable events"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            {(events || []).slice(0, 3).map((ev) => (
              <div key={ev.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#000' }} />
                <p style={{ fontSize: 12, fontWeight: 600, color: '#000', textTransform: 'capitalize' }}>{ev.action.split('_')[0]}</p>
              </div>
            ))}
          </div>
          <Link to="/audit" style={{ marginTop: 'auto', fontSize: 12, fontWeight: 800, color: '#000', textDecoration: 'none' }}>View Trail →</Link>
        </BentoCard>

        <BentoCard 
          label="Calendar" 
          title="Operations"
          className="col-span-2"
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginTop: 12 }}>
            {Array.from({ length: 21 }).map((_, i) => (
              <div key={i} style={{ 
                aspectRatio: '1/1', borderRadius: 8, 
                backgroundColor: (i + 1 === 12) ? '#000' : 'var(--bg-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700,
                color: (i + 1 === 12) ? '#FFF' : '#000',
                border: '1px solid var(--border-subtle)'
              }}>
                {i + 1}
              </div>
            ))}
          </div>
        </BentoCard>

        <BentoCard label="Quick Hub" title="Tools">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {[
              { label: 'Invoice', to: '/invoices' },
              { label: 'Verify', to: '/audit' },
              { label: 'Tax', to: '/transactions' }
            ].map(item => (
              <Link key={item.label} to={item.to} style={{ 
                padding: '10px 14px', borderRadius: 12, backgroundColor: 'var(--bg-primary)', 
                border: '1px solid var(--border-subtle)', textDecoration: 'none', color: '#000', 
                fontSize: 12, fontWeight: 700, textAlign: 'center'
              }}>
                {item.label}
              </Link>
            ))}
          </div>
        </BentoCard>

      </div>
    </div>
  );
};

export default Dashboard;
