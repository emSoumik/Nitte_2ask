import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Shield, Check } from 'lucide-react';

const PLANS = [
  {
    name: 'Lite',
    price: '149',
    tagline: 'Solo starter',
    desc: 'For freelancers just getting started with financial visibility.',
    features: [
      '30 documents / month',
      'Basic AI CFO queries',
      'Invoice generation with GST',
      'GST deadline tracking',
    ],
  },
  {
    name: 'Pro',
    price: '299',
    tagline: 'Most popular',
    popular: true,
    desc: 'The standard for serious independent professionals.',
    features: [
      'Unlimited documents',
      'Advanced AI CFO — RAG grounded',
      'SHA-256 tamper detection',
      'Cash flow forecasting',
      'Proactive GST & tax alerts',
    ],
  },
  {
    name: 'Growth',
    price: '599',
    tagline: 'Teams of 2–5',
    badge: 'NEW',
    desc: 'For small teams and growing studios who need shared visibility.',
    features: [
      'Everything in Pro',
      'Multi-user workspace',
      'Client payment portal',
      'Shared audit trail',
      'Role-based access',
    ],
  },
  {
    name: 'Enterprise',
    price: '899',
    tagline: 'Agencies & studios',
    desc: 'For established agencies needing custom compliance and API access.',
    features: [
      'Everything in Growth',
      'API access',
      'Dedicated account manager',
      'Custom compliance rules',
      'Priority support SLA',
    ],
    cta: 'Contact us',
  },
];

const Pricing = () => {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Nav */}
      <nav className="landing-nav">
        <div
          style={{
            maxWidth: 1200, margin: '0 auto', padding: '0 40px', height: 64,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
            onClick={() => navigate('/')}
          >
            <div
              style={{
                width: 32, height: 32, borderRadius: 8, backgroundColor: '#000',
                border: '1px solid rgba(255,255,255,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Shield size={16} color="var(--accent-primary)" />
            </div>
            <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 17, letterSpacing: '-0.01em' }}>
              2ASK
            </span>
          </div>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
            <span
              onClick={() => navigate('/')}
              style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: 500 }}
            >
              Home
            </span>
            <button
              className="btn-primary"
              onClick={() => navigate('/dashboard')}
              style={{ fontSize: 13, padding: '8px 18px', borderRadius: 8 }}
            >
              Try free →
            </button>
          </div>
        </div>
      </nav>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '120px 40px 80px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 72 }}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              display: 'inline-block',
              fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
              letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 16,
            }}
          >
            Transparent pricing
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.07 }}
            style={{
              fontFamily: 'Outfit', fontWeight: 800,
              fontSize: 'clamp(32px, 4vw, 52px)',
              letterSpacing: '-0.02em', marginBottom: 16,
            }}
          >
            Simple pricing. No surprises.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 }}
            style={{ fontSize: 16, color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}
          >
            30-day free trial on all plans. No credit card required.
          </motion.p>
        </div>

        {/* Plans Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              className="card"
              style={{
                padding: 28, display: 'flex', flexDirection: 'column',
                position: 'relative',
                borderColor: plan.popular ? 'var(--accent-primary)' : 'var(--border-primary)',
              }}
            >
              {plan.popular && (
                <div
                  style={{
                    position: 'absolute', top: -12, left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: 'var(--accent-primary)', color: '#000',
                    fontSize: 10, fontWeight: 800, padding: '3px 12px',
                    borderRadius: 100, letterSpacing: '0.06em',
                    textTransform: 'uppercase', whiteSpace: 'nowrap',
                  }}
                >
                  Most popular
                </div>
              )}

              {plan.badge && (
                <span
                  className="badge badge-accent"
                  style={{ marginBottom: 12, alignSelf: 'flex-start' }}
                >
                  {plan.badge}
                </span>
              )}

              <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                {plan.tagline}
              </p>
              <h2 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 18, marginBottom: 12 }}>
                {plan.name}
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 20, minHeight: 40 }}>
                {plan.desc}
              </p>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 2, marginBottom: 24 }}>
                <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 38 }}>₹{plan.price}</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>/mo</span>
              </div>

              <ul style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                {plan.features.map((f) => (
                  <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                    <Check size={13} color="var(--accent-primary)" style={{ marginTop: 2, flexShrink: 0 }} />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => plan.cta === 'Contact us' ? null : navigate('/dashboard')}
                className={plan.popular ? 'btn-primary' : 'btn-secondary'}
                style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}
              >
                {plan.cta ?? 'Start free trial'}
              </button>
            </motion.div>
          ))}
        </div>

        {/* Bottom note */}
        <p style={{ textAlign: 'center', marginTop: 40, fontSize: 13, color: 'var(--text-muted)' }}>
          All plans include 30-day free trial · No credit card · Cancel anytime
        </p>
      </main>
    </div>
  );
};

export default Pricing;
