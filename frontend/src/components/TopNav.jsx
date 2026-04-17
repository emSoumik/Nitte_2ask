import React from 'react';
import { ArrowRight, BadgeCheck, BellRing } from 'lucide-react';

const pageMeta = {
  dashboard: { title: 'Financial Trust Dashboard', subtitle: 'Income, runway, GST readiness, proofs, and AI CFO signals in one view.' },
  onboarding: { title: 'Freelancer Onboarding', subtitle: 'Set up identity, profession, GST status, and wallet-backed trust details.' },
  upload: { title: 'Upload Center', subtitle: 'Ingest CSV or PDF statements, classify documents, and create audit-backed parsing events.' },
  transactions: { title: 'Transactions Intelligence', subtitle: 'Trace categorized cash flows, recurring spend, and unusual debits.' },
  invoices: { title: 'Invoice Studio', subtitle: 'Generate GST-ready invoices with proof receipts and payment tracking.' },
  audit: { title: 'Audit Trail', subtitle: 'Review tamper-evident timeline events and decentralized proof references.' },
  verification: { title: 'Verification Portal', subtitle: 'Recompute hashes and confirm whether a document matches an anchored proof record.' },
  cfo: { title: 'Ask CFO', subtitle: 'Get explainable answers grounded in your current freelancer ledger state.' },
};

export default function TopNav({ currentPage, onNavigate }) {
  const meta = pageMeta[currentPage] || pageMeta.dashboard;

  return (
    <header className="sticky top-0 z-30 backdrop-blur-sm bg-[#f4efe7]/90 border-b border-stone-200 px-6 py-4 md:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-teal-700">Secure + Traceable + Decentralized</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{meta.title}</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">{meta.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl bg-white border border-stone-200 px-4 py-2 text-sm text-slate-600">
            <BadgeCheck className="h-4 w-4 text-emerald-600" />
            Demo ledger seeded
          </div>
          <button
            onClick={() => onNavigate('invoices')}
            className="flex items-center gap-2 rounded-2xl bg-[#082f2d] px-4 py-2.5 text-sm font-medium text-white shadow-md shadow-emerald-950/20"
          >
            Create trust invoice
            <ArrowRight className="h-4 w-4" />
          </button>
          <button className="rounded-2xl border border-stone-200 bg-white p-2.5 text-slate-600">
            <BellRing className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
