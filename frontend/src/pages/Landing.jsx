import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  ArrowRight,
  Check,
  ChevronDown,
  BrainCircuit,
  Bell,
  FileText,
  Layers,
  Code2,
  Briefcase,
  Users,
  Quote,
  Star,
} from 'lucide-react';

/* ─── Data ──────────────────────────────────────────────── */

const STEPS = [
  {
    n: '01',
    title: 'Connect your work',
    desc: 'Link invoices or paste client info. Upload bank statements or receipts. Takes 2 minutes.',
  },
  {
    n: '02',
    title: 'AI watches your finances',
    desc: 'Flags overdue invoices, GST deadlines, and cash gaps automatically. No manual tracking needed.',
  },
  {
    n: '03',
    title: 'Get paid and stay compliant',
    desc: 'Send verified invoices, track GST reserves, auto-generate quarterly summaries.',
  },
];

const PILLARS = [
  {
    icon: <BrainCircuit size={22} />,
    title: 'AI CFO Agent',
    desc: 'Ask questions in plain English. Get answers grounded in your actual documents — not guesses.',
  },
  {
    icon: <Bell size={22} />,
    title: 'Proactive Alerts',
    desc: 'Know about overdue invoices and GST deadlines before they become penalties.',
  },
  {
    icon: <FileText size={22} />,
    title: 'India-first Compliance',
    desc: 'GST reserve tracking, GSTR filing deadlines, TDS reminders — built in from day one.',
  },
];

const TESTIMONIALS = [
  {
    quote: 'I used to lose ₹8–12K every quarter in GST penalties because I forgot the filing dates. 2ASK pings me two weeks out. That alone is worth it.',
    name: 'Siddharth K.',
    role: 'Full-stack Developer, Pune',
  },
  {
    quote: 'My biggest client took 73 days to pay. With the reminder flow, I now follow up on day 15 automatically. Average collection time is down to 31 days.',
    name: 'Priya M.',
    role: 'UX Consultant, Bengaluru',
  },
];

const AUDIENCE = [
  {
    icon: <Layers size={20} />,
    title: 'Designers',
    pain: 'Chasing payments for 60+ days after delivery',
  },
  {
    icon: <Code2 size={20} />,
    title: 'Developers',
    pain: 'Missing GST deadlines every quarter',
  },
  {
    icon: <Briefcase size={20} />,
    title: 'Consultants',
    pain: 'No paper trail for retainer clients',
  },
  {
    icon: <Users size={20} />,
    title: 'Small Agencies',
    pain: "Can't split billing cleanly across projects",
  },
];

const PLANS = [
  {
    name: 'Lite',
    price: '149',
    tagline: 'Solo starter',
    features: ['30 documents / month', 'Basic AI CFO queries', 'Invoice generation', 'GST deadline tracking'],
  },
  {
    name: 'Pro',
    price: '299',
    tagline: 'Most popular',
    popular: true,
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
    features: [
      'Everything in Growth',
      'API access',
      'Dedicated account manager',
      'Custom compliance rules',
      'Priority support',
    ],
    cta: 'Contact us',
  },
];

const STATS = [
  { value: '15M+',  label: 'Indian freelancers' },
  { value: '₹30K', label: 'Avg saved per year' },
  { value: '500+', label: 'Active users' },
  { value: '100%', label: 'GST compliant by default' },
];

/* ─── Sub-components ─────────────────────────────────────── */

const NavBar = ({ navigate }) => (
  <nav className="landing-nav">
    <div
      style={{
        maxWidth: 1200, margin: '0 auto',
        padding: '0 40px', height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}
    >
      {/* Logo */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
        onClick={() => navigate('/')}
      >
        <div
          style={{
            width: 32, height: 32, borderRadius: 8,
            backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Shield size={16} color="var(--accent-primary)" />
        </div>
        <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 17, letterSpacing: '-0.01em' }}>
          2ASK
        </span>
      </div>

      {/* Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
        <a href="#how"     style={navLink}>How it works</a>
        <a href="#who"     style={navLink}>Who we help</a>
        <a href="#pricing" style={navLink}>Pricing</a>
        <button
          onClick={() => navigate('/dashboard')}
          className="btn-primary"
          style={{ fontSize: 13, padding: '8px 18px', borderRadius: 8 }}
        >
          Try free →
        </button>
      </div>
    </div>
  </nav>
);

const navLink = {
  color: 'var(--text-secondary)',
  fontSize: 13,
  fontWeight: 500,
  textDecoration: 'none',
  cursor: 'pointer',
  transition: 'color 0.15s',
};

/* ─── Main ───────────────────────────────────────────────── */

const Landing = () => {
  const navigate = useNavigate();
  const [hoveredAudience, setHoveredAudience] = useState(null);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <NavBar navigate={navigate} />

      {/* ── 1. HERO ──────────────────────────────────────── */}
      <section
        style={{
          paddingTop: 140, paddingBottom: 100,
          paddingLeft: 40, paddingRight: 40,
          maxWidth: 900, margin: '0 auto',
          textAlign: 'center',
        }}
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '4px 14px', borderRadius: 100,
            border: '1px solid var(--border-focus)',
            marginBottom: 32, fontSize: 12, fontWeight: 600,
            color: 'var(--accent-primary)',
          }}
        >
          <span
            style={{
              width: 6, height: 6, borderRadius: '50%',
              backgroundColor: 'var(--accent-primary)',
              display: 'inline-block',
            }}
            className="pulse-dot"
          />
          V2.0 — built for India
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.07 }}
          style={{
            fontFamily: 'Outfit', fontWeight: 800,
            fontSize: 'clamp(36px, 5vw, 60px)',
            lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 20,
          }}
        >
          Stop paying GST penalties.{' '}
          <span style={{ color: 'var(--accent-primary)' }}>
            Start getting paid on time.
          </span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          style={{
            fontSize: 17, color: 'var(--text-secondary)',
            lineHeight: 1.6, maxWidth: 560, margin: '0 auto 36px',
          }}
        >
          AI-powered finance co-pilot for Indian freelancers.
          Automated invoicing, GST tracking, cash flow alerts.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.21 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}
        >
          <button
            className="btn-primary"
            onClick={() => navigate('/dashboard')}
            style={{ fontSize: 15, padding: '12px 28px', borderRadius: 12 }}
          >
            Start free — 30 days
          </button>
          <a
            href="#how"
            className="btn-secondary"
            style={{ fontSize: 15, padding: '12px 28px', borderRadius: 12, textDecoration: 'none', color: 'var(--text-primary)' }}
          >
            See how it works ↓
          </a>
        </motion.div>
      </section>

      {/* ── 2. TRUST STRIP ───────────────────────────────── */}
      <div style={{ borderTop: '1px solid var(--border-primary)', borderBottom: '1px solid var(--border-primary)' }}>
        <div
          style={{
            maxWidth: 1000, margin: '0 auto',
            padding: '28px 40px',
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8,
            textAlign: 'center',
          }}
        >
          {STATS.map((s) => (
            <div key={s.label} style={{ padding: '0 16px' }}>
              <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 22, marginBottom: 4 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 3. HOW IT WORKS ──────────────────────────────── */}
      <section id="how" style={{ maxWidth: 680, margin: '0 auto', padding: '100px 40px' }}>
        <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 12 }}>
          HOW IT WORKS
        </p>
        <h2
          style={{
            fontFamily: 'Outfit', fontWeight: 800, fontSize: 36,
            letterSpacing: '-0.02em', marginBottom: 64,
          }}
        >
          Three steps to financial clarity
        </h2>

        <div style={{ position: 'relative', paddingLeft: 40 }}>
          {/* Vertical line */}
          <div
            style={{
              position: 'absolute', left: 12, top: 16, bottom: 16,
              width: 1, backgroundColor: 'var(--border-primary)',
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 52 }}>
            {STEPS.map((step) => (
              <div key={step.n} style={{ position: 'relative' }}>
                {/* Dot */}
                <div
                  style={{
                    position: 'absolute', left: -40 + 7, top: 3,
                    width: 10, height: 10, borderRadius: '50%',
                    backgroundColor: 'var(--accent-primary)',
                    border: '2px solid var(--bg-primary)',
                    zIndex: 1,
                  }}
                />
                <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '0.06em' }}>
                  STEP {step.n}
                </p>
                <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 20, marginBottom: 8 }}>
                  {step.title}
                </h3>
                <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. PROBLEM STATEMENT ─────────────────────────── */}
      <div style={{ borderTop: '1px solid var(--border-primary)', backgroundColor: 'var(--bg-secondary)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 40px' }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 12 }}>
            THE PROBLEM
          </p>
          <h2 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 34, letterSpacing: '-0.02em', marginBottom: 48 }}>
            Solving cash flow blindness
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
            <div className="card" style={{ padding: '32px', borderLeft: '3px solid var(--accent-primary)' }}>
              <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 36, marginBottom: 8 }}>47 days</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.5 }}>
                Average time Indian freelancers wait to get paid on invoices
              </div>
            </div>
            <div className="card" style={{ padding: '32px', borderLeft: '3px solid var(--red)' }}>
              <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 36, marginBottom: 8 }}>₹5K–20K</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.5 }}>
                GST penalties per quarter for late or missed filings
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 5. INNOVATION PILLARS ────────────────────────── */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '100px 40px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 12 }}>
            WHAT WE DO
          </p>
          <h2 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 34, letterSpacing: '-0.02em' }}>
            Three pillars no tool combines
          </h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {PILLARS.map((p) => (
            <div key={p.title} className="card" style={{ padding: 32 }}>
              <div
                style={{
                  width: 44, height: 44, borderRadius: 10,
                  backgroundColor: 'var(--accent-secondary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--accent-primary)', marginBottom: 20,
                }}
              >
                {p.icon}
              </div>
              <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 18, marginBottom: 10 }}>
                {p.title}
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 6. TESTIMONIALS ──────────────────────────────── */}
      <div style={{ borderTop: '1px solid var(--border-primary)', backgroundColor: 'var(--bg-secondary)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 40px' }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 40 }}>
            WHAT USERS SAY
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card" style={{ padding: 32 }}>
                <Quote size={20} color="var(--text-muted)" style={{ marginBottom: 16 }} />
                <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--text-primary)', marginBottom: 24 }}>
                  "{t.quote}"
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: 32, height: 32, borderRadius: '50%',
                      backgroundColor: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-focus)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700,
                    }}
                  >
                    {t.name[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 7. WHO WE EMPOWER ────────────────────────────── */}
      <section id="who" style={{ maxWidth: 1100, margin: '0 auto', padding: '100px 40px', textAlign: 'center' }}>
        <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 12 }}>
          WHO WE HELP
        </p>
        <h2 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 34, letterSpacing: '-0.02em', marginBottom: 48 }}>
          Who we empower
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          {AUDIENCE.map((a, idx) => (
            <div
              key={a.title}
              className="card"
              onMouseEnter={() => setHoveredAudience(idx)}
              onMouseLeave={() => setHoveredAudience(null)}
              style={{
                padding: 28, cursor: 'default', textAlign: 'left',
                transition: 'border-color 0.2s',
                borderColor: hoveredAudience === idx ? 'var(--border-focus)' : 'var(--border-primary)',
              }}
            >
              <div style={{ color: hoveredAudience === idx ? 'var(--accent-primary)' : 'var(--text-secondary)', marginBottom: 14, transition: 'color 0.2s' }}>
                {a.icon}
              </div>
              <h4 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: 16, marginBottom: hoveredAudience === idx ? 10 : 0, transition: 'margin 0.2s' }}>
                {a.title}
              </h4>
              {hoveredAudience === idx && (
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {a.pain}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── 8. PRICING ───────────────────────────────────── */}
      <div
        id="pricing"
        style={{ borderTop: '1px solid var(--border-primary)', backgroundColor: 'var(--bg-secondary)' }}
      >
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '100px 40px' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 12 }}>
              PRICING
            </p>
            <h2 style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 34, letterSpacing: '-0.02em', marginBottom: 12 }}>
              Simple, transparent pricing
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              30-day free trial on all plans. No credit card required.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className="card"
                style={{
                  padding: 28, display: 'flex', flexDirection: 'column',
                  borderColor: plan.popular ? 'var(--accent-primary)' : 'var(--border-primary)',
                  position: 'relative',
                }}
              >
                {plan.popular && (
                  <div
                    style={{
                      position: 'absolute', top: -12, left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: 'var(--accent-primary)',
                      color: '#000', fontSize: 10, fontWeight: 800,
                      padding: '3px 12px', borderRadius: 100,
                      letterSpacing: '0.06em', textTransform: 'uppercase', whiteSpace: 'nowrap',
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

                <div style={{ marginBottom: 4 }}>
                  <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 13, color: 'var(--text-secondary)' }}>
                    {plan.tagline}
                  </span>
                </div>
                <div style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 13, marginBottom: 2 }}>{plan.name}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 2, marginBottom: 20, marginTop: 8 }}>
                  <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 34 }}>₹{plan.price}</span>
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
                  {plan.cta || (plan.name === 'Enterprise' ? 'Contact us' : 'Start free trial')}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── 9. FINAL CTA ─────────────────────────────────── */}
      <section style={{ maxWidth: 700, margin: '0 auto', padding: '100px 40px', textAlign: 'center' }}>
        <h2
          style={{
            fontFamily: 'Outfit', fontWeight: 800,
            fontSize: 'clamp(28px, 4vw, 44px)',
            letterSpacing: '-0.02em', marginBottom: 16,
          }}
        >
          Ready to stop flying blind?
        </h2>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 36, lineHeight: 1.6 }}>
          Join 500+ Indian freelancers who never miss a payment or GST deadline.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button
            className="btn-primary"
            onClick={() => navigate('/dashboard')}
            style={{ fontSize: 15, padding: '12px 28px', borderRadius: 12 }}
          >
            Start free trial
          </button>
          <button
            className="btn-secondary"
            style={{ fontSize: 15, padding: '12px 28px', borderRadius: 12 }}
            onClick={() => navigate('/dashboard')}
          >
            Book a demo
          </button>
        </div>
      </section>

      {/* ── 10. FOOTER ───────────────────────────────────── */}
      <footer style={{ borderTop: '1px solid var(--border-primary)', padding: '40px', backgroundColor: 'var(--bg-secondary)' }}>
        <div
          style={{
            maxWidth: 1100, margin: '0 auto',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 28, height: 28, borderRadius: 7,
                backgroundColor: '#000', border: '1px solid var(--border-focus)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <Shield size={13} color="var(--accent-primary)" />
            </div>
            <div>
              <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: 15 }}>2ASK</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>
                AI finance co-pilot for Indian freelancers
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            {['Privacy', 'Terms', 'Contact', 'Blog'].map((link) => (
              <a key={link} href="#" style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 500 }}>
                {link}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
