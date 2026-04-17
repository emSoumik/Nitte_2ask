import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Upload,
  Receipt,
  FileText,
  Shield,
  MessageSquare,
  LogOut,
  Database,
  Search
} from 'lucide-react';

const Sidebar = ({ setAuth }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth(false);
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/ask-cfo', label: 'Ask CFO', icon: MessageSquare },
    { to: '/invoices', label: 'Invoices', icon: Receipt },
    { to: '/transactions', label: 'Treasury', icon: Database },
    { to: '/uploads', label: 'Operations', icon: Upload },
    { to: '/audit', label: 'Audit', icon: FileText },
    { to: '/profile', label: 'Identity', icon: User },
  ];

  return (
    <aside className="w-64 h-screen sticky top-0 bg-[var(--bg-secondary)] border-r border-[var(--border-primary)] flex flex-col p-8 z-20">
      <div className="flex items-center gap-2 mb-10 px-1">
        <div className="w-8 h-8 rounded-lg bg-[var(--text-primary)] flex items-center justify-center">
            <Shield className="text-[var(--bg-primary)] w-4 h-4 fill-current" />
        </div>
        <h1 className="font-bold text-lg tracking-tight text-[var(--text-primary)]">2ASK</h1>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2 rounded-lg transition-all
              ${isActive 
                ? 'bg-[var(--accent-primary)] text-[var(--bg-primary)] font-semibold' 
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--accent-secondary)]'}
            `}
          >
            <item.icon className="w-4 h-4" />
            <span className="text-[14px]">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-[var(--border-primary)]">
        <div className="flex items-center gap-3 mb-6 px-1">
          <div className="w-8 h-8 rounded-full bg-[var(--accent-secondary)] flex items-center justify-center text-[10px] font-bold">
            {user.name?.[0] || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-[13px] font-semibold text-[var(--text-primary)] truncate">{user.name || 'User'}</p>
            <p className="text-[11px] text-[var(--text-secondary)]">{user.profession || 'Freelancer'}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-500/80 hover:text-red-500 hover:bg-red-500/5 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-[14px] font-medium">Log out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
