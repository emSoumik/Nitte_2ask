import React, { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../api';
import { motion } from 'framer-motion';
import { 
  User, Mail, Briefcase, IndianRupee, CheckCircle2, 
  Shield, Phone, MapPin, Landmark, Fingerprint 
} from 'lucide-react';

export default function Profile() {
  const [profile, setProfile] = useState({
    name: '', email: '', phone_number: '', address: '',
    profession: '', gst_registered: false, gst_number: '',
    bank_name: '', bank_account_number: '', bank_ifsc: '',
    preferred_currency: 'INR',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getProfile()
      .then(data => {
        if (data) setProfile({
          name: data.name || '',
          email: data.email || '',
          phone_number: data.phone_number || '',
          address: data.address || '',
          profession: data.profession || '',
          gst_registered: Boolean(data.gst_registered),
          gst_number: data.gst_number || '',
          bank_name: data.bank_name || '',
          bank_account_number: data.bank_account_number || '',
          bank_ifsc: data.bank_ifsc || '',
          preferred_currency: data.preferred_currency || 'INR',
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError(''); setMessage('');
    try {
      await updateProfile(profile);
      setMessage('Identity anchored successfully');
      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...stored, name: profile.name, profession: profile.profession }));
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to save identity');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Syncing identity record...</p>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ maxWidth: 1000, margin: '0 auto', paddingBottom: 80 }}
    >
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#000', letterSpacing: '-0.05em' }}>Identity Settings</h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginTop: 4 }}>
          This data is used to automatically generate verified, compliant invoices.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.6fr', gap: 32 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Professional Credentials */}
          <div className="card" style={{ padding: 32 }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 24, color: 'var(--text-muted)' }}>Professional ID</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div className="space-y-2">
                <label className="section-label flex items-center gap-2"><User size={12}/> Legal Name</label>
                <input type="text" value={profile.name} onChange={e => setProfile({...profile, name:e.target.value})} className="input-field" placeholder="Full legal name" required />
              </div>
              <div className="space-y-2">
                <label className="section-label flex items-center gap-2"><Mail size={12}/> Email Address</label>
                <input type="email" value={profile.email} onChange={e => setProfile({...profile, email:e.target.value})} className="input-field" placeholder="Professional email" required />
              </div>
              <div className="space-y-2">
                <label className="section-label flex items-center gap-2"><Phone size={12}/> Phone Number</label>
                <input type="text" value={profile.phone_number} onChange={e => setProfile({...profile, phone_number:e.target.value})} className="input-field" placeholder="+91 99999 99999" />
              </div>
              <div className="space-y-2">
                <label className="section-label flex items-center gap-2"><Briefcase size={12}/> Profession</label>
                <input type="text" value={profile.profession} onChange={e => setProfile({...profile, profession:e.target.value})} className="input-field" placeholder="e.g. Solo Developer" />
              </div>
            </div>
            <div style={{ marginTop: 20 }}>
              <label className="section-label flex items-center gap-2"><MapPin size={12}/> Physical Address</label>
              <textarea value={profile.address} onChange={e => setProfile({...profile, address:e.target.value})} className="input-field" style={{ minHeight: 80, marginTop: 8 }} placeholder="Full operation address for invoices" />
            </div>
          </div>

          {/* Bank & Tax Passport */}
          <div className="card" style={{ padding: 32 }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 24, color: 'var(--text-muted)' }}>Tax Passport & Banking</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
              <div className="space-y-2">
                <label className="section-label flex items-center gap-2"><Landmark size={12}/> Bank Name</label>
                <input type="text" value={profile.bank_name} onChange={e => setProfile({...profile, bank_name:e.target.value})} className="input-field" placeholder="e.g. HDFC Bank" />
              </div>
              <div className="space-y-2">
                <label className="section-label flex items-center gap-2"><Fingerprint size={12}/> Account No</label>
                <input type="text" value={profile.bank_account_number} onChange={e => setProfile({...profile, bank_account_number:e.target.value})} className="input-field" placeholder="Account Number" />
              </div>
              <div className="space-y-2">
                <label className="section-label flex items-center gap-2"><Shield size={12}/> IFSC / SWIFT</label>
                <input type="text" value={profile.bank_ifsc} onChange={e => setProfile({...profile, bank_ifsc:e.target.value})} className="input-field" placeholder="IFSC Code" />
              </div>
              <div className="space-y-2">
                <label className="section-label flex items-center gap-2"><IndianRupee size={12}/> GST Number</label>
                <input type="text" value={profile.gst_number} onChange={e => setProfile({...profile, gst_number:e.target.value})} className="input-field" placeholder="15-digit GSTIN" disabled={!profile.gst_registered} style={{ opacity: profile.gst_registered ? 1 : 0.4 }} />
              </div>
            </div>

            <label style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '16px 20px', borderRadius: 14, cursor: 'pointer',
              backgroundColor: profile.gst_registered ? 'rgba(0,122,255,0.05)' : 'var(--bg-primary)',
              border: profile.gst_registered ? '1.5px solid var(--accent-secondary)' : '1px solid var(--border-primary)',
              transition: 'all 0.2s'
            }} onClick={() => setProfile({...profile, gst_registered: !profile.gst_registered})}>
              <div style={{
                width: 44, height: 24, borderRadius: 12, position: 'relative',
                backgroundColor: profile.gst_registered ? 'var(--accent-primary)' : 'var(--bg-hover)',
                transition: 'background 0.2s'
              }}>
                <div style={{
                  position: 'absolute', top: 3, width: 18, height: 18, borderRadius: '50%', backgroundColor: '#FFF',
                  transition: 'left 0.2s', left: profile.gst_registered ? 22 : 3
                }} />
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#000' }}>Enable GST Billing</p>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Enables calculated CGST/SGST on all generated invoices.</p>
              </div>
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px' }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: error ? 'var(--red)' : 'var(--accent-secondary)' }}>{message || error}</p>
            <button type="submit" disabled={saving} className="btn-primary" style={{ height: 50, padding: '0 32px' }}>
              {saving ? 'Anchoring...' : 'Update Identity Account'}
            </button>
          </div>

        </form>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
           <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                 <Shield size={16} color="var(--accent-secondary)" />
                 <h4 style={{ fontSize: 14, fontWeight: 800, textTransform: 'uppercase' }}>Why Identity Matters</h4>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                 This data is hashed and anchored into your financial audit trail. Every invoice you generate is dynamically attributed to this identity, ensuring legal consistency and automated ledger accounting.
              </p>
           </div>
        </div>
      </div>
    </motion.div>
  );
}
