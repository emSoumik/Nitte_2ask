import React, { useState } from 'react';
import { signup } from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Briefcase, ArrowRight } from 'lucide-react';

const Signup = ({ setAuth }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    profession: '',
    gst_registered: false
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await signup(formData);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setAuth(true);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-mesh relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-[var(--accent-primary)]/5 rounded-full blur-[150px]" />

      <div className="glass-card w-full max-w-xl p-10 relative z-10 animate-reveal shadow-[0_0_30px_rgba(0,255,95,0.05)] border-white/5">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-6">
             <div className="w-12 h-12 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center">
                 <User className="text-black w-6 h-6 fill-current" />
             </div>
          </div>
          <h1 className="text-3xl font-black neon-text uppercase tracking-tight mb-2">
            Join 2ASK Ledger
          </h1>
          <p className="text-[var(--text-secondary)]">Start your journey to verifiable financial freedom</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
              <input
                type="text"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-[var(--accent-primary)] transition-all"
                placeholder="Aarav Menon"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
              <input
                type="email"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-[var(--accent-primary)] transition-all"
                placeholder="identity@2ask.demo"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Profession</label>
            <div className="relative">
              <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
              <input
                type="text"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-[var(--accent-primary)] transition-all"
                placeholder="UI Designer"
                value={formData.profession}
                onChange={(e) => setFormData({...formData, profession: e.target.value})}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
              <input
                type="password"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-[var(--accent-primary)] transition-all"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
          </div>

          <div className="md:col-span-2 flex items-center gap-3 ml-1">
            <input
              type="checkbox"
              id="gst"
              className="w-5 h-5 rounded border-white/10 bg-white/5 accent-[var(--accent-primary)]"
              checked={formData.gst_registered}
              onChange={(e) => setFormData({...formData, gst_registered: e.target.checked})}
            />
            <label htmlFor="gst" className="text-sm text-[var(--text-secondary)] font-medium cursor-pointer">
              I am GST registered
            </label>
          </div>

          <button
            disabled={loading}
            className="md:col-span-2 neon-button py-4 flex items-center justify-center gap-2 group mt-2 w-full"
          >
            {loading ? 'Initializing...' : 'Register Node'}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-8 text-center text-[var(--text-secondary)] text-sm">
          Node already registered?{' '}
          <Link to="/login" className="text-[var(--accent-primary)] hover:underline font-bold transition-colors">
            Authorize Session
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
