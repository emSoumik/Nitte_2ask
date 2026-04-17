import React, { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../api';

const initialForm = {
  name: '',
  email: '',
  profession: '',
  gst_registered: true,
  preferred_currency: 'INR',
  wallet_address: '',
};

export default function Onboarding({ refreshToken, onDataChange }) {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getProfile()
      .then((profile) => {
        if (!profile) {
          setForm(initialForm);
          setError('');
          return;
        }
        setForm({
          name: profile.name || '',
          email: profile.email || '',
          profession: profile.profession || '',
          gst_registered: Boolean(profile.gst_registered),
          preferred_currency: profile.preferred_currency || 'INR',
          wallet_address: profile.wallet_address || '',
        });
        setError('');
      })
      .catch((err) => {
        setError(err.message);
      });
  }, [refreshToken]);

  const submit = async (event) => {
    event.preventDefault();
    try {
      const saved = await updateProfile(form);
      setMessage(`Saved freelancer trust profile for ${saved.name}.`);
      setError('');
      onDataChange();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
      <form onSubmit={submit} className="rounded-[28px] border border-stone-200 bg-white p-6 shadow-sm">
        <p className="text-xs uppercase tracking-[0.22em] text-teal-700">Identity + trust</p>
        <h3 className="mt-2 text-2xl font-semibold text-slate-900">Freelancer onboarding</h3>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            ['name', 'Name'],
            ['email', 'Email'],
            ['profession', 'Profession / category'],
            ['preferred_currency', 'Preferred currency'],
            ['wallet_address', 'Wallet address'],
          ].map(([key, label]) => (
            <label key={key} className={key === 'wallet_address' ? 'md:col-span-2' : ''}>
              <span className="mb-2 block text-sm text-slate-600">{label}</span>
              <input
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-none focus:border-teal-500"
              />
            </label>
          ))}
          <label className="md:col-span-2 flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.gst_registered}
              onChange={(e) => setForm({ ...form, gst_registered: e.target.checked })}
            />
            GST registered
          </label>
        </div>
        <button className="mt-6 rounded-2xl bg-[#082f2d] px-5 py-3 text-sm font-medium text-white">Save onboarding profile</button>
        {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
        {message && <p className="mt-4 text-sm text-emerald-700">{message}</p>}
      </form>

      <div className="rounded-[28px] border border-stone-200 bg-[#082f2d] p-6 text-white shadow-sm">
        <p className="text-xs uppercase tracking-[0.22em] text-emerald-100/60">Why this matters</p>
        <div className="mt-5 space-y-4 text-sm text-emerald-50/85">
          <p>Wallet address is optional, but when present it becomes the visible signer on proof records and trust receipts.</p>
          <p>GST registration changes invoice defaults, compliance insights, and how the AI CFO frames readiness warnings.</p>
          <p>This onboarding record is itself audit-tracked so demo judges can see that identity and finance actions belong to a known actor.</p>
        </div>
      </div>
    </div>
  );
}
