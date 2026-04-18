import React, { useState } from 'react';
import { login } from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight } from 'lucide-react';

const Login = ({ setAuth }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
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
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-[var(--accent-primary)]/5 rounded-full blur-[150px]" />

      <div className="glass-card w-full max-w-md p-10 relative z-10 animate-reveal shadow-[0_0_30px_rgba(0,255,95,0.05)] border-white/5">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-6">
             <div className="w-12 h-12 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center">
                 <Lock className="text-black w-6 h-6 fill-current" />
             </div>
          </div>
          <h1 className="text-3xl font-black neon-text uppercase tracking-tight mb-2">
            Terminal Access
          </h1>
          <p className="text-[var(--text-secondary)]">Verify identity to access your CFO ledger</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)]" />
              <input
                type="email"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-[var(--accent-primary)] transition-all"
                placeholder="identity@2ask.demo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-[var(--accent-primary)] transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full neon-button py-4 flex items-center justify-center gap-2 group mt-8"
          >
            {loading ? 'Authenticating...' : 'Initialize Session'}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-8 text-center text-[var(--text-secondary)] text-sm">
          No active identity?{' '}
          <Link to="/signup" className="text-[var(--accent-primary)] font-bold hover:underline transition-colors">
            Register new node
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
